from beanie import Document
from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import Field
import uuid

class Bot(Document):
    id: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4()), alias="_id")
    user_id: str
    name: str
    system_prompt: Optional[str] = None
    languages: Optional[List[str]] = []
    widget_theme: Optional[Dict[str, Any]] = Field(default_factory=lambda: {
        "position": "bottom-right",
        "primaryColor": "#667eea",
        "secondaryColor": "#764ba2",
        "headerTitle": "Chat Assistant",
        "headerSubtitle": "Online",
        "placeholder": "Type your message...",
        "buttonText": "Send",
        "widgetSize": "medium"  # small, medium, large
    })
    # Bot branding / customization (used across dashboard + embeds)
    avatar_url: Optional[str] = None  # public image URL
    brand: Optional[Dict[str, Any]] = Field(default_factory=lambda: {
        "primaryColor": "#667eea",
        "secondaryColor": "#764ba2",
        "accentColor": "#22c55e",
    })
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "bots"
