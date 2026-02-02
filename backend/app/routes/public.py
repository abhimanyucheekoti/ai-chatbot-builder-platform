from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.services.ai_service import generate_reply
from app.models.bot import Bot

router = APIRouter(prefix="/public", tags=["Public"])

class PublicChatRequest(BaseModel):
    bot_id: str
    message: str
    session_id: str

@router.post("/chat")
async def public_chat(request: PublicChatRequest):
    """
    Public chat endpoint for embedding chatbots on websites.
    No authentication required - bots are public by default.
    """
    # Verify that the bot exists
    bot = await Bot.find_one(Bot.id == request.bot_id)
    if not bot:
        raise HTTPException(status_code=404, detail="Bot not found")
    
    # Generate reply (no auth required for public endpoint)
    db = None
    reply = await generate_reply(db, request.bot_id, request.session_id, request.message)
    return {"reply": reply}

@router.get("/bot/{bot_id}")
async def get_public_bot_info(bot_id: str):
    """Get public bot information for embedding"""
    bot = await Bot.find_one(Bot.id == bot_id)
    if not bot:
        raise HTTPException(status_code=404, detail="Bot not found")
    
    return {
        "id": str(bot.id),
        "name": bot.name,
        "languages": bot.languages or [],
        "widget_theme": bot.widget_theme,
        "avatar_url": getattr(bot, "avatar_url", None),
        "brand": getattr(bot, "brand", None),
    }
