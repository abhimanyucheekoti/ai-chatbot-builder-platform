from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional, Dict, Any
from app.models.integration import Integration
from app.models.bot import Bot
from app.core.deps import get_current_user
from app.models.user import User
from app.services.crm_service import test_crm_connection
from app.services.crm_dispatcher import test_integration_connection

router = APIRouter(tags=["Integrations"])

class HubSpotIntegration(BaseModel):
    access_token: str
    company_website: Optional[str] = None

class SalesforceIntegration(BaseModel):
    access_token: str
    instance_url: str

class ZohoIntegration(BaseModel):
    access_token: str
    api_domain: Optional[str] = "www.zohoapis.com"

class IntegrationResponse(BaseModel):
    id: str
    bot_id: str
    type: str
    status: str
    created_at: str

@router.get("/bot/{bot_id}")
async def get_bot_integrations(
    bot_id: str,
    user: User = Depends(get_current_user)
):
    """Get all integrations for a bot"""
    # Verify bot ownership
    bot = await Bot.find_one(Bot.id == bot_id, Bot.user_id == str(user.id))
    if not bot:
        raise HTTPException(status_code=404, detail="Bot not found")
    
    integrations = await Integration.find(Integration.bot_id == bot_id).to_list()
    
    result = []
    for integration in integrations:
        # Test connection status
        is_connected = await test_integration_connection(integration)
        result.append({
            "id": str(integration.id),
            "bot_id": integration.bot_id,
            "type": integration.type,
            "status": "connected" if is_connected else "disconnected",
            "created_at": integration.created_at.isoformat()
        })
    
    return result

@router.post("/hubspot/{bot_id}")
async def connect_hubspot(
    bot_id: str,
    integration: HubSpotIntegration,
    user: User = Depends(get_current_user)
):
    """Connect HubSpot CRM to a bot"""
    # Verify bot ownership
    bot = await Bot.find_one(Bot.id == bot_id, Bot.user_id == str(user.id))
    if not bot:
        raise HTTPException(status_code=404, detail="Bot not found")
    
    # Test connection
    credentials = {"access_token": integration.access_token}
    if integration.company_website:
        credentials["company_website"] = integration.company_website
    is_valid = await test_crm_connection("hubspot", credentials)
    if not is_valid:
        raise HTTPException(status_code=400, detail="Invalid HubSpot access token")
    
    # Check if integration already exists
    existing = await Integration.find_one(
        Integration.bot_id == bot_id,
        Integration.type == "hubspot"
    )
    
    if existing:
        existing.credentials = credentials
        await existing.save()
        return {"status": "HubSpot reconnected", "id": str(existing.id)}
    
    # Create new integration
    new_integration = Integration(
        bot_id=bot_id,
        type="hubspot",
        credentials=credentials
    )
    await new_integration.insert()
    
    return {"status": "HubSpot connected", "id": str(new_integration.id)}

@router.post("/salesforce/{bot_id}")
async def connect_salesforce(
    bot_id: str,
    integration: SalesforceIntegration,
    user: User = Depends(get_current_user)
):
    """Connect Salesforce CRM to a bot"""
    # Verify bot ownership
    bot = await Bot.find_one(Bot.id == bot_id, Bot.user_id == str(user.id))
    if not bot:
        raise HTTPException(status_code=404, detail="Bot not found")
    
    # Test connection
    credentials = {
        "access_token": integration.access_token,
        "instance_url": integration.instance_url
    }
    is_valid = await test_crm_connection("salesforce", credentials)
    if not is_valid:
        raise HTTPException(status_code=400, detail="Invalid Salesforce credentials")
    
    # Check if integration already exists
    existing = await Integration.find_one(
        Integration.bot_id == bot_id,
        Integration.type == "salesforce"
    )
    
    if existing:
        existing.credentials = credentials
        await existing.save()
        return {"status": "Salesforce reconnected", "id": str(existing.id)}
    
    # Create new integration
    new_integration = Integration(
        bot_id=bot_id,
        type="salesforce",
        credentials=credentials
    )
    await new_integration.insert()
    
    return {"status": "Salesforce connected", "id": str(new_integration.id)}

@router.post("/zoho/{bot_id}")
async def connect_zoho(
    bot_id: str,
    integration: ZohoIntegration,
    user: User = Depends(get_current_user)
):
    """Connect Zoho CRM to a bot"""
    # Verify bot ownership
    bot = await Bot.find_one(Bot.id == bot_id, Bot.user_id == str(user.id))
    if not bot:
        raise HTTPException(status_code=404, detail="Bot not found")
    
    # Test connection
    credentials = {
        "access_token": integration.access_token,
        "api_domain": integration.api_domain
    }
    is_valid = await test_crm_connection("zoho", credentials)
    if not is_valid:
        raise HTTPException(status_code=400, detail="Invalid Zoho credentials")
    
    # Check if integration already exists
    existing = await Integration.find_one(
        Integration.bot_id == bot_id,
        Integration.type == "zoho"
    )
    
    if existing:
        existing.credentials = credentials
        await existing.save()
        return {"status": "Zoho reconnected", "id": str(existing.id)}
    
    # Create new integration
    new_integration = Integration(
        bot_id=bot_id,
        type="zoho",
        credentials=credentials
    )
    await new_integration.insert()
    
    return {"status": "Zoho connected", "id": str(new_integration.id)}

@router.delete("/{integration_id}")
async def disconnect_integration(
    integration_id: str,
    user: User = Depends(get_current_user)
):
    """Disconnect a CRM integration"""
    integration = await Integration.find_one(Integration.id == integration_id)
    if not integration:
        raise HTTPException(status_code=404, detail="Integration not found")
    
    # Verify bot ownership
    bot = await Bot.find_one(Bot.id == integration.bot_id, Bot.user_id == str(user.id))
    if not bot:
        raise HTTPException(status_code=403, detail="Access denied")
    
    await integration.delete()
    return {"status": "Integration disconnected"}

@router.post("/{integration_id}/test")
async def test_integration(
    integration_id: str,
    user: User = Depends(get_current_user)
):
    """Test a CRM integration connection"""
    integration = await Integration.find_one(Integration.id == integration_id)
    if not integration:
        raise HTTPException(status_code=404, detail="Integration not found")
    
    # Verify bot ownership
    bot = await Bot.find_one(Bot.id == integration.bot_id, Bot.user_id == str(user.id))
    if not bot:
        raise HTTPException(status_code=403, detail="Access denied")
    
    is_connected = await test_integration_connection(integration)
    return {"status": "connected" if is_connected else "disconnected"}
