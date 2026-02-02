import httpx
from typing import Dict, Any, Optional, List
import json

# HubSpot CRM Operations
async def create_hubspot_contact(email: str, token: str, properties: Optional[Dict[str, Any]] = None):
    """Create a contact in HubSpot"""
    url = "https://api.hubapi.com/crm/v3/objects/contacts"
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }
    
    payload = {
        "properties": {
            "email": email,
            **(properties or {})
        }
    }
    
    async with httpx.AsyncClient() as client:
        response = await client.post(url, headers=headers, json=payload)
        response.raise_for_status()
        return response.json()

async def update_hubspot_contact(contact_id: str, token: str, properties: Dict[str, Any]):
    """Update a contact in HubSpot"""
    url = f"https://api.hubapi.com/crm/v3/objects/contacts/{contact_id}"
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }
    
    payload = {"properties": properties}
    
    async with httpx.AsyncClient() as client:
        response = await client.patch(url, headers=headers, json=payload)
        response.raise_for_status()
        return response.json()

async def create_hubspot_deal(token: str, properties: Dict[str, Any]):
    """Create a deal in HubSpot"""
    url = "https://api.hubapi.com/crm/v3/objects/deals"
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }
    
    payload = {"properties": properties}
    
    async with httpx.AsyncClient() as client:
        response = await client.post(url, headers=headers, json=payload)
        response.raise_for_status()
        return response.json()

async def test_hubspot_connection(token: str) -> bool:
    """Test HubSpot API connection"""
    url = "https://api.hubapi.com/crm/v3/objects/contacts?limit=1"
    headers = {"Authorization": f"Bearer {token}"}
    
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(url, headers=headers)
            response.raise_for_status()
            return True
    except:
        return False

# Salesforce CRM Operations
async def create_salesforce_lead(email: str, token: str, instance_url: str, properties: Optional[Dict[str, Any]] = None):
    """Create a lead in Salesforce"""
    url = f"{instance_url}/services/data/v57.0/sobjects/Lead"
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }
    
    payload = {
        "Email": email,
        "LeadSource": "Chatbot",
        **(properties or {})
    }
    
    async with httpx.AsyncClient() as client:
        response = await client.post(url, headers=headers, json=payload)
        response.raise_for_status()
        return response.json()

async def create_salesforce_contact(email: str, token: str, instance_url: str, properties: Optional[Dict[str, Any]] = None):
    """Create a contact in Salesforce"""
    url = f"{instance_url}/services/data/v57.0/sobjects/Contact"
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }
    
    payload = {
        "Email": email,
        **(properties or {})
    }
    
    async with httpx.AsyncClient() as client:
        response = await client.post(url, headers=headers, json=payload)
        response.raise_for_status()
        return response.json()

async def test_salesforce_connection(token: str, instance_url: str) -> bool:
    """Test Salesforce API connection"""
    url = f"{instance_url}/services/data/v57.0/sobjects/Lead/describe"
    headers = {"Authorization": f"Bearer {token}"}
    
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(url, headers=headers)
            response.raise_for_status()
            return True
    except:
        return False

# Zoho CRM Operations
async def create_zoho_contact(email: str, token: str, api_domain: str, properties: Optional[Dict[str, Any]] = None):
    """Create a contact in Zoho CRM"""
    url = f"https://{api_domain}/crm/v3/Contacts"
    headers = {
        "Authorization": f"Zoho-oauthtoken {token}",
        "Content-Type": "application/json"
    }
    
    payload = {
        "data": [{
            "Email": email,
            **(properties or {})
        }]
    }
    
    async with httpx.AsyncClient() as client:
        response = await client.post(url, headers=headers, json=payload)
        response.raise_for_status()
        return response.json()

async def create_zoho_lead(email: str, token: str, api_domain: str, properties: Optional[Dict[str, Any]] = None):
    """Create a lead in Zoho CRM"""
    url = f"https://{api_domain}/crm/v3/Leads"
    headers = {
        "Authorization": f"Zoho-oauthtoken {token}",
        "Content-Type": "application/json"
    }
    
    payload = {
        "data": [{
            "Email": email,
            "Lead_Source": "Chatbot",
            **(properties or {})
        }]
    }
    
    async with httpx.AsyncClient() as client:
        response = await client.post(url, headers=headers, json=payload)
        response.raise_for_status()
        return response.json()

async def test_zoho_connection(token: str, api_domain: str) -> bool:
    """Test Zoho CRM API connection"""
    url = f"https://{api_domain}/crm/v3/Contacts?per_page=1"
    headers = {"Authorization": f"Zoho-oauthtoken {token}"}
    
    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(url, headers=headers)
            response.raise_for_status()
            return True
    except:
        return False

# Generic CRM dispatcher
async def create_crm_contact(integration_type: str, email: str, credentials: Dict[str, Any], properties: Optional[Dict[str, Any]] = None):
    """Generic function to create a contact in any CRM"""
    if integration_type == "hubspot":
        token = credentials.get("access_token")
        return await create_hubspot_contact(email, token, properties)
    
    elif integration_type == "salesforce":
        token = credentials.get("access_token")
        instance_url = credentials.get("instance_url")
        return await create_salesforce_contact(email, token, instance_url, properties)
    
    elif integration_type == "zoho":
        token = credentials.get("access_token")
        api_domain = credentials.get("api_domain", "www.zohoapis.com")
        return await create_zoho_contact(email, token, api_domain, properties)
    
    else:
        raise ValueError(f"Unsupported CRM type: {integration_type}")

async def test_crm_connection(integration_type: str, credentials: Dict[str, Any]) -> bool:
    """Generic function to test CRM connection"""
    if integration_type == "hubspot":
        token = credentials.get("access_token")
        return await test_hubspot_connection(token)
    
    elif integration_type == "salesforce":
        token = credentials.get("access_token")
        instance_url = credentials.get("instance_url")
        return await test_salesforce_connection(token, instance_url)
    
    elif integration_type == "zoho":
        token = credentials.get("access_token")
        api_domain = credentials.get("api_domain", "www.zohoapis.com")
        return await test_zoho_connection(token, api_domain)
    
    else:
        return False
