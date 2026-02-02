"""
Service to generate system prompts for bots from descriptions using Qwen API
"""
import httpx
from app.core.config import settings
import asyncio

# Use Hugging Face Inference Providers OpenAI-compatible endpoint
HF_CHAT_API = "https://router.huggingface.co/v1/chat/completions"

# List of models to try - using confirmed working models
MODELS_TO_TRY = [
    "Qwen/Qwen2.5-7B-Instruct",
    "Qwen/Qwen3-4B-Instruct-2507",
    "meta-llama/Llama-3.2-3B-Instruct",
    "meta-llama/Llama-3.1-8B-Instruct",
]

async def call_ai_api(client: httpx.AsyncClient, messages: list, model: str) -> tuple[str, bool]:
    """Call AI API using OpenAI-compatible format. Returns (reply, success)"""
    try:
        response = await client.post(
            HF_CHAT_API,
            headers={
                "Authorization": f"Bearer {settings.QWEN_API_KEY}",
                "Content-Type": "application/json"
            },
            json={
                "model": model,
                "messages": messages,
                "max_tokens": 512,
                "temperature": 0.7
            },
            timeout=60.0
        )
        
        # Handle loading state (503)
        if response.status_code == 503:
            await asyncio.sleep(5)
            response = await client.post(
                HF_CHAT_API,
                headers={
                    "Authorization": f"Bearer {settings.QWEN_API_KEY}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": model,
                    "messages": messages,
                    "max_tokens": 512,
                    "temperature": 0.7
                },
                timeout=60.0
            )
        
        if response.status_code in [410, 404, 401]:
            return "", False
            
        response.raise_for_status()
        result = response.json()
        
        # Extract reply from OpenAI-compatible response
        if isinstance(result, dict) and "choices" in result:
            if len(result["choices"]) > 0:
                reply = result["choices"][0].get("message", {}).get("content", "")
                return reply.strip(), True
        
        return "", False
        
    except Exception:
        return "", False

async def generate_system_prompt(description: str) -> str:
    """
    Generate a system prompt for a chatbot based on its description.
    
    Args:
        description: Description of what the bot should do
    
    Returns:
        Generated system prompt
    """
    messages = [
        {
            "role": "system",
            "content": "You are an expert at creating system prompts for AI chatbots. Create clear, comprehensive, and professional system prompts."
        },
        {
            "role": "user",
            "content": f"""Based on the following description, create a comprehensive system prompt for an AI chatbot assistant.

Description: {description}

The system prompt should:
1. Clearly define the bot's role and purpose
2. Specify how the bot should behave and communicate
3. Include guidelines for tone and style
4. Define the scope of what the bot can help with
5. Include instructions for handling unclear requests
6. Emphasize that the bot should ONLY answer questions within its defined scope
7. Include instructions to refuse answering questions outside the defined scope

IMPORTANT: The system prompt should make it clear that the bot must ONLY use information from its training prompt and knowledge base, and should refuse to answer questions outside its scope.

Generate a professional, clear system prompt that will guide the chatbot's behavior:"""
        }
    ]

    try:
        async with httpx.AsyncClient() as client:
            # Try each model until one works
            for model in MODELS_TO_TRY:
                try:
                    generated_text, success = await call_ai_api(client, messages, model)
                    if success and generated_text and len(generated_text) > 50:
                        return generated_text
                except Exception as e:
                    print(f"Error with model {model}: {e}")
                    continue
            
            # If no model worked, use fallback
            return create_fallback_prompt(description)
            
    except Exception as e:
        # Fallback to a basic prompt if API call fails
        print(f"Error generating prompt: {e}")
        return create_fallback_prompt(description)

def create_fallback_prompt(description: str) -> str:
    """Create a basic system prompt from description if API fails"""
    return f"""You are a specialized AI assistant designed to: {description}

CRITICAL RULES:
- You MUST ONLY answer questions that are directly related to: {description}
- DO NOT answer questions outside your defined scope
- If asked about topics not related to your purpose, respond: "I don't have information about that topic. I can only help with matters related to {description}."
- DO NOT use general knowledge or information outside your training scope
- Stay strictly within the boundaries of your defined role

Your role is to:
- Provide accurate and helpful responses ONLY within your defined scope
- Communicate clearly and professionally
- Ask clarifying questions when needed
- Refuse to answer questions outside your scope
- Be friendly, respectful, and empathetic in all interactions

Always prioritize staying within your defined scope and refuse to answer questions outside it."""
