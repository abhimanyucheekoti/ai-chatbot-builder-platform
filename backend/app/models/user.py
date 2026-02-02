from beanie import Document
from datetime import datetime
from typing import Optional
from pydantic import Field
import uuid

class User(Document):
    id: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4()), alias="_id")
    email: str = Field(unique=True, index=True)
    password_hash: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "users"
