from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from app.services.ai_service import generate_reply
from app.core.deps import get_current_user
from app.models.user import User
from app.models.bot import Bot

router = APIRouter()

class ChatRequest(BaseModel):
    bot_id: str
    message: str
    session_id: str

@router.post("/")
async def chat(
    request: ChatRequest,
    user: User = Depends(get_current_user)
):
    # Verify that the bot exists and belongs to the user
    bot = await Bot.find_one(Bot.id == request.bot_id, Bot.user_id == str(user.id))
    if not bot:
        raise HTTPException(status_code=404, detail="Bot not found or access denied")
    
    # For MongoDB, we don't need db parameter in the same way
    # But we still need to pass it for compatibility
    db = None  # Beanie doesn't require explicit db session
    reply = await generate_reply(db, request.bot_id, request.session_id, request.message)
    return {"reply": reply}
