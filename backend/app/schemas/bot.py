from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime

class BotCreate(BaseModel):
    name: str
    description: Optional[str] = None
    system_prompt: Optional[str] = None
    languages: Optional[List[str]] = []

class BotUpdate(BaseModel):
    name: Optional[str] = None
    system_prompt: Optional[str] = None
    languages: Optional[List[str]] = None
    widget_theme: Optional[Dict[str, Any]] = None
    avatar_url: Optional[str] = None
    brand: Optional[Dict[str, Any]] = None

class BotOut(BaseModel):
    id: str = Field(alias="_id")
    name: str
    system_prompt: Optional[str] = None
    languages: Optional[List[str]] = []
    widget_theme: Optional[Dict[str, Any]] = None
    avatar_url: Optional[str] = None
    brand: Optional[Dict[str, Any]] = None
    created_at: datetime
    user_id: str

    class Config:
        from_attributes = True
        populate_by_name = True