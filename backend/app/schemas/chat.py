from pydantic import BaseModel
from uuid import UUID
from datetime import datetime

class ChatRequest(BaseModel):
    bot_id: UUID
    session_id: str
    message: str

class MessageOut(BaseModel):
    role: str
    content: str
    created_at: datetime

    class Config:
        from_attributes = True
