from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from pydantic import BaseModel
from app.core.deps import get_current_user
from app.models.bot import Bot
from app.models.user import User
from app.models.knowledge import Knowledge
from app.services.pdf_service import extract_text_from_pdf
from app.services.url_service import extract_text_from_url

router = APIRouter(tags=["Knowledge"])

class URLRequest(BaseModel):
    url: str

class TextRequest(BaseModel):
    text: str

@router.post("/pdf/{bot_id}")
async def upload_pdf(
    bot_id: str,
    file: UploadFile = File(...),
    user: User = Depends(get_current_user)
):
    """Upload and ingest a PDF file for a bot"""
    # Verify bot ownership
    bot = await Bot.find_one(Bot.id == bot_id, Bot.user_id == str(user.id))
    if not bot:
        raise HTTPException(status_code=404, detail="Bot not found")
    
    try:
        # Read file content
        contents = await file.read()
        
        # Extract text from PDF (pass bytes, not file object)
        text = extract_text_from_pdf(contents)
        
        if not text or not text.strip():
            raise HTTPException(status_code=400, detail="No text could be extracted from the PDF")
        
        # Store knowledge in MongoDB
        knowledge = Knowledge(
            bot_id=bot_id,
            content=text,
            source_type="pdf",
            source_name=file.filename or "uploaded.pdf"
        )
        await knowledge.insert()
        
        return {
            "status": "PDF ingestion completed",
            "bot_id": bot_id,
            "text_length": len(text),
            "knowledge_id": str(knowledge.id),
            "message": "PDF processed successfully and added to knowledge base."
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing PDF: {str(e)}")

@router.post("/url/{bot_id}")
async def ingest_url(
    bot_id: str,
    request: URLRequest,
    user: User = Depends(get_current_user)
):
    """Ingest content from a URL for a bot"""
    # Verify bot ownership
    bot = await Bot.find_one(Bot.id == bot_id, Bot.user_id == str(user.id))
    if not bot:
        raise HTTPException(status_code=404, detail="Bot not found")
    
    try:
        # Extract text from URL
        text = await extract_text_from_url(request.url)
        
        if not text or not text.strip():
            raise HTTPException(status_code=400, detail="No text could be extracted from the URL")
        
        # Store knowledge in MongoDB
        knowledge = Knowledge(
            bot_id=bot_id,
            content=text,
            source_type="url",
            source_name=request.url
        )
        await knowledge.insert()
        
        return {
            "status": "URL ingestion completed",
            "bot_id": bot_id,
            "url": request.url,
            "text_length": len(text),
            "knowledge_id": str(knowledge.id),
            "message": "URL processed successfully and added to knowledge base."
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing URL: {str(e)}")

@router.post("/text/{bot_id}")
async def ingest_text(
    bot_id: str,
    request: TextRequest,
    user: User = Depends(get_current_user)
):
    """Ingest plain text for a bot"""
    # Verify bot ownership
    bot = await Bot.find_one(Bot.id == bot_id, Bot.user_id == str(user.id))
    if not bot:
        raise HTTPException(status_code=404, detail="Bot not found")
    
    if not request.text or not request.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty")
    
    try:
        # Store knowledge in MongoDB
        knowledge = Knowledge(
            bot_id=bot_id,
            content=request.text,
            source_type="text",
            source_name="Manual Text"
        )
        await knowledge.insert()
        
        return {
            "status": "Text ingestion completed",
            "bot_id": bot_id,
            "text_length": len(request.text),
            "knowledge_id": str(knowledge.id),
            "message": "Text processed successfully and added to knowledge base."
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing text: {str(e)}")

@router.get("/bot/{bot_id}")
async def get_bot_knowledge(
    bot_id: str,
    user: User = Depends(get_current_user)
):
    """Get all knowledge entries for a bot"""
    # Verify bot ownership
    bot = await Bot.find_one(Bot.id == bot_id, Bot.user_id == str(user.id))
    if not bot:
        raise HTTPException(status_code=404, detail="Bot not found")
    
    knowledge_entries = await Knowledge.find(Knowledge.bot_id == bot_id).to_list()
    
    return {
        "bot_id": bot_id,
        "total_entries": len(knowledge_entries),
        "total_content_length": sum(len(entry.content) for entry in knowledge_entries),
        "entries": [
            {
                "id": str(entry.id),
                "source_type": entry.source_type,
                "source_name": entry.source_name,
                "content_preview": entry.content[:300] + "..." if len(entry.content) > 300 else entry.content,
                "content_length": len(entry.content),
                "created_at": entry.created_at.isoformat()
            }
            for entry in knowledge_entries
        ]
    }

@router.delete("/{knowledge_id}")
async def delete_knowledge(
    knowledge_id: str,
    user: User = Depends(get_current_user)
):
    """Delete a knowledge entry"""
    knowledge = await Knowledge.find_one(Knowledge.id == knowledge_id)
    if not knowledge:
        raise HTTPException(status_code=404, detail="Knowledge entry not found")
    
    # Verify bot ownership
    bot = await Bot.find_one(Bot.id == knowledge.bot_id, Bot.user_id == str(user.id))
    if not bot:
        raise HTTPException(status_code=403, detail="Access denied")
    
    await knowledge.delete()
    return {"status": "Knowledge entry deleted"}
