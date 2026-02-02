from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from app.core.config import settings
from app.models.user import User
from app.models.bot import Bot
from app.models.message import Message
from app.models.integration import Integration
from app.models.knowledge import Knowledge

client: AsyncIOMotorClient = None

async def init_db():
    """Initialize database connection"""
    global client
    client = AsyncIOMotorClient(settings.DATABASE_URL)
    database = client.get_database("ai_chatbot_builder")
    
    await init_beanie(
        database=database,
        document_models=[User, Bot, Message, Integration, Knowledge]
    )

async def close_db():
    """Close database connection"""
    global client
    if client:
        client.close()

async def get_db():
    """Get database instance"""
    return client.get_database("ai_chatbot_builder")
