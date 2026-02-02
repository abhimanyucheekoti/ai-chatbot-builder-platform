"""
RAG (Retrieval Augmented Generation) Service
Retrieves relevant context from knowledge base for chatbot responses
"""
from app.models.knowledge import Knowledge
import asyncio

async def get_context(bot_id: str, user_message: str) -> str:
    """
    Retrieve relevant context from knowledge base for the given bot and message.
    Always includes all knowledge to train the bot on uploaded content.
    
    Args:
        bot_id: The ID of the bot
        user_message: The user's message
    
    Returns:
        Relevant context string from the knowledge base
    """
    try:
        # Get all knowledge entries for this bot
        # Try both exact match and string conversion to handle any ID format issues
        knowledge_entries = await Knowledge.find(Knowledge.bot_id == str(bot_id)).to_list()
        
        print(f"🔍 Searching for knowledge with bot_id: {bot_id} (type: {type(bot_id)})")
        print(f"🔍 Found {len(knowledge_entries)} knowledge entries for bot {bot_id}")
        
        if not knowledge_entries:
            # Try alternative query in case of ID format mismatch
            all_knowledge = await Knowledge.find_all().to_list()
            print(f"🔍 Total knowledge entries in DB: {len(all_knowledge)}")
            if all_knowledge:
                print(f"🔍 Sample bot_id from DB: {all_knowledge[0].bot_id} (type: {type(all_knowledge[0].bot_id)})")
            return ""
        
        # Combine all knowledge content - the bot should be trained on ALL uploaded knowledge
        # We'll include as much as possible (up to 4000 chars to ensure it fits in the prompt)
        all_content_parts = []
        
        for entry in knowledge_entries:
            # Include source information for context
            source_info = f"[From {entry.source_type}: {entry.source_name}]"
            content = f"{source_info}\n{entry.content}"
            all_content_parts.append(content)
        
        # Combine all knowledge
        combined_knowledge = "\n\n---\n\n".join(all_content_parts)
        
        # Limit to 6000 characters to ensure it fits in the prompt
        # But prioritize including all knowledge if possible
        if len(combined_knowledge) > 6000:
            # If too long, try to include more relevant parts first
            user_lower = user_message.lower()
            user_words = set(user_lower.split())
            
            # Score each entry by relevance
            scored_entries = []
            for entry in knowledge_entries:
                content_lower = entry.content.lower()
                content_words = set(content_lower.split())
                # Count matching words
                score = len(user_words.intersection(content_words))
                scored_entries.append((score, entry))
            
            # Sort by relevance (highest first)
            scored_entries.sort(reverse=True, key=lambda x: x[0])
            
            # Build knowledge string prioritizing relevant content
            prioritized_parts = []
            total_length = 0
            for score, entry in scored_entries:
                source_info = f"[From {entry.source_type}: {entry.source_name}]"
                content = f"{source_info}\n{entry.content}"
                if total_length + len(content) < 6000:
                    prioritized_parts.append(content)
                    total_length += len(content)
                else:
                    # Add partial content if there's space
                    remaining = 6000 - total_length - len(source_info) - 10
                    if remaining > 100:
                        prioritized_parts.append(f"{source_info}\n{entry.content[:remaining]}...")
                    break
            
            combined_knowledge = "\n\n---\n\n".join(prioritized_parts)
        
        return combined_knowledge
        
    except Exception as e:
        print(f"Error retrieving context: {e}")
        import traceback
        traceback.print_exc()
        return ""
