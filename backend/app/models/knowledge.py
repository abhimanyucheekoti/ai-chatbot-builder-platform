from beanie import Document
from datetime import datetime
from typing import Optional
from pydantic import Field
import uuid

class Knowledge(Document):
    """Knowledge base document for storing bot training data"""
    id: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4()), alias="_id")
    bot_id: str = Field(index=True)
    content: str  # The actual text content
    source_type: str  # "pdf", "url", "text"
    source_name: Optional[str] = None  # Original filename, URL, or "Manual Text"
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Settings:
        name = "knowledge"
