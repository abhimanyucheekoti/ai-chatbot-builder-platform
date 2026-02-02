import httpx
from app.services.rag_service import get_context
from app.services.memory_service import get_conversation_memory
from app.services.message_service import save_message
from app.services.lead_detection import detect_lead
from app.services.crm_dispatcher import send_lead_to_crm
from app.models.integration import Integration
from app.models.bot import Bot
from app.core.config import settings
import asyncio

# Use Hugging Face Inference Providers OpenAI-compatible endpoint
HF_CHAT_API = "https://router.huggingface.co/v1/chat/completions"

# List of models to try - prioritized by availability and performance
# Using models that are confirmed to work with Inference Providers
MODELS_TO_TRY = [
    "Qwen/Qwen2.5-7B-Instruct",  # Qwen model that's available
    "Qwen/Qwen3-4B-Instruct-2507",  # Alternative Qwen model
    "meta-llama/Llama-3.2-3B-Instruct",  # Confirmed working
    "meta-llama/Llama-3.1-8B-Instruct",  # Alternative Llama
]

async def call_ai_api(client: httpx.AsyncClient, messages: list, model: str) -> tuple[str, bool, str]:
    """Call AI API using OpenAI-compatible format. Returns (reply, success, error_message)"""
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
                "max_tokens": 2000,  # Increased to allow longer responses with knowledge
                "temperature": 0.3,  # Lower temperature for more focused, deterministic responses
                "top_p": 0.9  # Nucleus sampling for more focused responses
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
                    "max_tokens": 2000,  # Increased to allow longer responses with knowledge
                    "temperature": 0.3,  # Lower temperature for more focused, deterministic responses
                    "top_p": 0.9  # Nucleus sampling for more focused responses
                },
                timeout=60.0
            )
        
        if response.status_code == 401:
            error_data = response.json() if response.headers.get("content-type", "").startswith("application/json") else {}
            error_msg = error_data.get("error", {}).get("message", "Authentication failed")
            return "", False, error_msg
        
        if response.status_code in [410, 404]:
            return "", False, f"Model {model} not available"
            
        response.raise_for_status()
        result = response.json()
        
        # Extract reply from OpenAI-compatible response
        if isinstance(result, dict) and "choices" in result:
            if len(result["choices"]) > 0:
                reply = result["choices"][0].get("message", {}).get("content", "")
                return reply.strip(), True, ""
        
        return "", False, "Invalid response format"
        
    except httpx.HTTPStatusError as e:
        error_msg = ""
        try:
            error_data = e.response.json()
            if isinstance(error_data, dict) and "error" in error_data:
                error_msg = error_data["error"].get("message", str(e))
            else:
                error_msg = str(error_data)
        except:
            error_msg = f"HTTP {e.response.status_code}"
        return "", False, error_msg
    except Exception as e:
        return "", False, str(e)

async def generate_reply(
    db,
    bot_id: str,
    session_id: str,
    user_message: str
):
    # Load bot to get system prompt and languages
    bot = await Bot.find_one(Bot.id == bot_id)
    if not bot:
        return "Bot not found"
    
    system_prompt = bot.system_prompt or "You are a helpful AI assistant."
    supported_languages = bot.languages or ["en"]
    
    # Load memory
    memory = await get_conversation_memory(db, bot_id, session_id)

    # Retrieve knowledge (now async)
    context = await get_context(bot_id, user_message)
    
    # Debug: Log if knowledge was retrieved
    if context:
        print(f"✅ Retrieved {len(context)} characters of knowledge for bot {bot_id}")
    else:
        print(f"⚠️ No knowledge found for bot {bot_id}")

    # Format messages for OpenAI-compatible API
    messages = []
    
    # Build strict system instructions
    strict_base_instruction = """You are a specialized chatbot that MUST strictly adhere to the following rules:

CRITICAL RULES:
1. You MUST ONLY answer questions using information from the system prompt and knowledge base provided below.
2. DO NOT use any general knowledge, training data, or information outside the provided system prompt and knowledge base.
3. If a question is NOT covered in the system prompt or knowledge base, you MUST respond: "I don't have information about that topic in my training. Please refer to the provided documentation or contact support."
4. DO NOT make assumptions, infer information, or provide answers based on general knowledge.
5. DO NOT answer questions about topics outside your defined scope.
6. If you're uncertain, always default to saying you don't have that information.
7. Stay strictly within the boundaries defined in your system prompt.

Your responses must be based EXCLUSIVELY on the system prompt and knowledge base provided. Nothing else."""
    
    messages.append({"role": "system", "content": strict_base_instruction})
    
    # Add the actual system prompt with strict boundaries
    enhanced_system_prompt = f"""YOUR DEFINED ROLE AND SCOPE (ONLY USE THIS INFORMATION):
{system_prompt}

BOUNDARY RULE: You can ONLY answer questions that are directly related to the role and scope defined above. For any question outside this scope, respond that you don't have information about that topic."""
    
    messages.append({"role": "system", "content": enhanced_system_prompt})
    
    # Add language support instruction
    if len(supported_languages) > 1:
        lang_list = ", ".join(supported_languages)
        messages.append({
            "role": "system", 
            "content": f"You can communicate in the following languages: {lang_list}. Respond in the same language as the user's message. However, language support does not extend your knowledge boundaries - you still can only answer based on the system prompt above."
        })
    
    # Add knowledge base with strict usage rules
    if context and context.strip():
        # Include knowledge base prominently - this is the training data
        messages.append({
            "role": "system", 
            "content": f"""TRAINING DATA / KNOWLEDGE BASE (PRIMARY SOURCE OF INFORMATION):

The following content has been uploaded and provided to train you. You MUST use this information to answer user questions:

{context}

CRITICAL INSTRUCTIONS:
1. The knowledge base above is your PRIMARY source of information
2. Answer questions using information from the knowledge base
3. If the knowledge base contains relevant information, use it to provide detailed, accurate answers
4. If a question cannot be answered using the knowledge base, say: "I don't have that information in my training data. Please refer to the provided documentation."
5. DO NOT use general knowledge - only use what's in the knowledge base above
6. Be thorough and detailed when the knowledge base contains relevant information"""
        })
    else:
        messages.append({
            "role": "system",
            "content": "You have no additional knowledge base. You can ONLY use information from the system prompt provided above. Do not use any other knowledge."
        })
    
    # Add conversation memory
    for msg in memory:
        messages.append({
            "role": msg.get("role", "user"), 
            "content": msg.get("content", "")
        })
    
    messages.append({"role": "user", "content": user_message})
    
    reply = ""
    last_error = ""
    
    try:
        async with httpx.AsyncClient() as client:
            # Try each model until one works
            for model in MODELS_TO_TRY:
                try:
                    reply, success, error_msg = await call_ai_api(client, messages, model)
                    if success and reply:
                        break
                    else:
                        last_error = error_msg
                except Exception as e:
                    print(f"Exception with model {model}: {e}")
                    last_error = str(e)
                    continue
            
            # If no model worked, provide helpful fallback
            if not reply:
                # Check if it's a permission issue
                if "permission" in last_error.lower() or "authentication" in last_error.lower():
                    reply = f"""I apologize, but there's a configuration issue with the AI service. 

The API key needs to have "Inference Providers" permissions enabled. Please:
1. Go to https://huggingface.co/settings/tokens
2. Create a new fine-grained token with "Make calls to Inference Providers" permission
3. Update the QWEN_API_KEY in your .env file

Your message was: "{user_message}"

Once the API key is configured correctly, I'll be able to respond properly."""
                elif "not supported" in last_error.lower():
                    reply = f"""I'm having trouble finding an available AI model right now. 

Your message was: "{user_message}"

Please try again in a moment, or check your Inference Provider settings at https://huggingface.co/settings/inference-providers to ensure you have providers enabled."""
                else:
                    reply = f"""Hello! I'm your AI assistant. I'm currently experiencing some technical difficulties with the AI service.

Based on your message: "{user_message}"

I understand you're trying to communicate with me. The AI service may be temporarily unavailable. Please try again in a few moments."""
                
    except Exception as e:
        # Final fallback
        print(f"Error calling AI API: {e}")
        reply = f"""I apologize, but I'm having trouble connecting to the AI service right now. 

Your message was: "{user_message}"

Error: {str(e)}

Please try again in a few moments."""

    # Save messages
    await save_message(db, bot_id, session_id, "user", user_message)
    await save_message(db, bot_id, session_id, "assistant", reply)
    
    # Detect lead and sync to CRM
    lead = detect_lead(user_message)
    if lead:
        integration = await Integration.find_one(Integration.bot_id == bot_id)
        if integration:
            # Add user message to lead data for context
            lead_data = {
                **lead,
                "message": user_message,
                "bot_id": bot_id,
                "session_id": session_id
            }
            # Send to CRM asynchronously (don't block response)
            try:
                await send_lead_to_crm(integration, lead_data)
            except Exception as e:
                # Log error but don't fail the chat response
                print(f"Error syncing lead to CRM: {e}")
    
    return reply
