from app.models.message import Message

MEMORY_LIMIT = 10

async def get_conversation_memory(
    db,
    bot_id: str,
    session_id: str
):
    messages = await Message.find(
        Message.bot_id == bot_id,
        Message.session_id == session_id
    ).sort(-Message.created_at).limit(MEMORY_LIMIT).to_list()

    messages.reverse()

    return [
        {"role": m.role, "content": m.content}
        for m in messages
    ]
