from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from app.models.bot import Bot
from app.models.knowledge import Knowledge
from app.schemas.bot import BotCreate, BotUpdate, BotOut
from app.core.deps import get_current_user
from app.models.user import User
from app.services.prompt_generator import generate_system_prompt

router = APIRouter(tags=["Bots"])

class PromptGenerationRequest(BaseModel):
    description: str

@router.post("/generate-prompt")
async def generate_prompt_endpoint(
    request: PromptGenerationRequest,
    user: User = Depends(get_current_user)
):
    """Generate a system prompt from a description"""
    if not request.description or not request.description.strip():
        raise HTTPException(status_code=400, detail="Description is required")
    
    prompt = await generate_system_prompt(request.description)
    return {"prompt": prompt}

@router.post("/", response_model=BotOut)
async def create_bot(
    payload: BotCreate,
    user: User = Depends(get_current_user)
):
    # Generate system prompt from description if provided and no prompt exists
    system_prompt = payload.system_prompt
    if not system_prompt and payload.description:
        system_prompt = await generate_system_prompt(payload.description)
    elif not system_prompt:
        # Default prompt if neither is provided
        system_prompt = "You are a helpful AI assistant."

    bot = Bot(
        user_id=str(user.id),
        name=payload.name,
        system_prompt=system_prompt,
        languages=payload.languages or ["en"]
    )

    await bot.insert()
    # Convert to dict and ensure id is properly set
    bot_dict = bot.dict(by_alias=True)
    bot_dict["id"] = bot_dict.get("_id", str(bot.id))
    return BotOut(**bot_dict)

@router.get("/", response_model=list[BotOut])
async def list_bots(
    user: User = Depends(get_current_user)
):
    bots = await Bot.find(Bot.user_id == str(user.id)).to_list()
    # Convert each bot to BotOut schema
    return [
        BotOut(
            id=str(bot.id),
            name=bot.name,
            system_prompt=bot.system_prompt,
            languages=bot.languages or [],
            widget_theme=bot.widget_theme,
            avatar_url=getattr(bot, "avatar_url", None),
            brand=getattr(bot, "brand", None),
            created_at=bot.created_at,
            user_id=bot.user_id
        )
        for bot in bots
    ]

@router.get("/{bot_id}", response_model=BotOut)
async def get_bot(
    bot_id: str,
    user: User = Depends(get_current_user)
):
    bot = await Bot.find_one(Bot.id == bot_id, Bot.user_id == str(user.id))

    if not bot:
        raise HTTPException(status_code=404, detail="Bot not found")

    return BotOut(
        id=str(bot.id),
        name=bot.name,
        system_prompt=bot.system_prompt,
        languages=bot.languages or [],
        widget_theme=bot.widget_theme,
        avatar_url=getattr(bot, "avatar_url", None),
        brand=getattr(bot, "brand", None),
        created_at=bot.created_at,
        user_id=bot.user_id
    )

@router.put("/{bot_id}", response_model=BotOut)
async def update_bot(
    bot_id: str,
    payload: BotUpdate,
    user: User = Depends(get_current_user)
):
    bot = await Bot.find_one(Bot.id == bot_id, Bot.user_id == str(user.id))

    if not bot:
        raise HTTPException(status_code=404, detail="Bot not found")

    update_data = payload.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(bot, field, value)

    await bot.save()

    return BotOut(
        id=str(bot.id),
        name=bot.name,
        system_prompt=bot.system_prompt,
        languages=bot.languages or [],
        widget_theme=bot.widget_theme,
        avatar_url=getattr(bot, "avatar_url", None),
        brand=getattr(bot, "brand", None),
        created_at=bot.created_at,
        user_id=bot.user_id
    )

@router.delete("/{bot_id}")
async def delete_bot(
    bot_id: str,
    user: User = Depends(get_current_user)
):
    """Delete a bot and all its associated data (knowledge entries, integrations, etc.)"""
    bot = await Bot.find_one(Bot.id == bot_id, Bot.user_id == str(user.id))

    if not bot:
        raise HTTPException(status_code=404, detail="Bot not found")

    # Delete all knowledge entries associated with this bot
    knowledge_entries = await Knowledge.find(Knowledge.bot_id == str(bot_id)).to_list()
    for knowledge in knowledge_entries:
        await knowledge.delete()
    
    # Delete all integrations associated with this bot
    from app.models.integration import Integration
    integrations = await Integration.find(Integration.bot_id == str(bot_id)).to_list()
    for integration in integrations:
        await integration.delete()
    
    # Delete the bot itself
    await bot.delete()

    return {"status": "deleted", "message": "Bot and all associated data deleted successfully"}

@router.post("/{bot_id}/clone", response_model=BotOut)
async def clone_bot(
    bot_id: str,
    user: User = Depends(get_current_user)
):
    """Clone a bot with all its knowledge base entries"""
    # Find the original bot
    original_bot = await Bot.find_one(Bot.id == bot_id, Bot.user_id == str(user.id))
    
    if not original_bot:
        raise HTTPException(status_code=404, detail="Bot not found")
    
    # Create new bot with "(Copy)" suffix
    new_bot = Bot(
        user_id=str(user.id),
        name=f"{original_bot.name} (Copy)",
        system_prompt=original_bot.system_prompt,
        languages=original_bot.languages or ["en"],
        widget_theme=original_bot.widget_theme,
        avatar_url=getattr(original_bot, "avatar_url", None),
        brand=getattr(original_bot, "brand", None),
    )
    
    await new_bot.insert()
    
    # Clone all knowledge entries
    knowledge_entries = await Knowledge.find(Knowledge.bot_id == str(original_bot.id)).to_list()
    
    for knowledge in knowledge_entries:
        new_knowledge = Knowledge(
            bot_id=str(new_bot.id),
            content=knowledge.content,
            source_type=knowledge.source_type,
            source_name=knowledge.source_name
        )
        await new_knowledge.insert()
    
    # Return the new bot
    return BotOut(
        id=str(new_bot.id),
        name=new_bot.name,
        system_prompt=new_bot.system_prompt,
        languages=new_bot.languages or [],
        widget_theme=new_bot.widget_theme,
        avatar_url=getattr(new_bot, "avatar_url", None),
        brand=getattr(new_bot, "brand", None),
        created_at=new_bot.created_at,
        user_id=new_bot.user_id
    )
