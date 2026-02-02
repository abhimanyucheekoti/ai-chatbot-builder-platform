from beanie import Document
from datetime import datetime
from typing import Optional, Dict, Any
from pydantic import Field
import uuid

class Integration(Document):
    id: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4()), alias="_id")
    bot_id: str
    type: str  # hubspot, salesforce, zoho
    credentials: Dict[str, Any]
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "integrations"
