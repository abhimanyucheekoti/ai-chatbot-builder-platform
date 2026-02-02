from app.services.crm_service import create_crm_contact, test_crm_connection
from app.models.integration import Integration
from typing import Dict, Any, Optional

async def send_lead_to_crm(integration: Integration, lead_data: Dict[str, Any]):
    """Send lead data to the configured CRM"""
    if not integration:
        return None
    
    try:
        email = lead_data.get("email")
        if not email:
            return None
        
        # Extract additional properties from lead data
        properties = {}
        if "name" in lead_data:
            properties["firstname"] = lead_data.get("name", "").split()[0] if lead_data.get("name") else ""
            if len(lead_data.get("name", "").split()) > 1:
                properties["lastname"] = " ".join(lead_data.get("name", "").split()[1:])
        
        if "phone" in lead_data:
            properties["phone"] = lead_data.get("phone")
        
        if "company" in lead_data:
            properties["company"] = lead_data.get("company")
        
        if "message" in lead_data:
            properties["message"] = lead_data.get("message")
        
        # Add company website from integration credentials if available (for HubSpot)
        if integration.type == "hubspot" and integration.credentials.get("company_website"):
            properties["website"] = integration.credentials.get("company_website")
        
        result = await create_crm_contact(
            integration_type=integration.type,
            email=email,
            credentials=integration.credentials,
            properties=properties
        )
        
        return result
    except Exception as e:
        print(f"Error sending lead to CRM: {e}")
        return None

async def test_integration_connection(integration: Integration) -> bool:
    """Test if an integration connection is valid"""
    if not integration:
        return False
    
    try:
        return await test_crm_connection(integration.type, integration.credentials)
    except Exception as e:
        print(f"Error testing CRM connection: {e}")
        return False
