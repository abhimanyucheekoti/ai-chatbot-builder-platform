from fastapi import APIRouter
from app.models.message import Message

router = APIRouter(tags=["Chat Logs"])

@router.get("/{bot_id}/{session_id}")
async def get_chat_logs(
    bot_id: str,
    session_id: str
):
    messages = await Message.find(
        Message.bot_id == bot_id,
        Message.session_id == session_id
    ).sort(Message.created_at).to_list()

    return messages
