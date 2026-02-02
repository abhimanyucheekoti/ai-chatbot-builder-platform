from beanie import Document
from datetime import datetime
from typing import Optional
from pydantic import Field
import uuid

class Message(Document):
    id: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4()), alias="_id")
    bot_id: str
    session_id: str = Field(index=True)
    role: str  # user | assistant | system
    content: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "messages"
        indexes = ["session_id", "bot_id"]
