from app.models.message import Message

async def save_message(
    db,
    bot_id: str,
    session_id: str,
    role: str,
    content: str
):
    msg = Message(
        bot_id=bot_id,
        session_id=session_id,
        role=role,
        content=content
    )
    await msg.insert()
