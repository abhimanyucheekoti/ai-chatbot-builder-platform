import httpx
from bs4 import BeautifulSoup

async def extract_text_from_url(url: str) -> str:
    """Extract text content from a URL"""
    try:
        async with httpx.AsyncClient(timeout=30.0, follow_redirects=True) as client:
            response = await client.get(url)
            response.raise_for_status()
            html = response.text
        
        soup = BeautifulSoup(html, "html.parser")
        
        # Remove script, style, and other non-content tags
        for tag in soup(["script", "style", "noscript", "meta", "link"]):
            tag.decompose()
        
        # Get text content
        text = soup.get_text(separator=" ", strip=True)
        
        # Clean up multiple spaces
        import re
        text = re.sub(r'\s+', ' ', text)
        
        return text.strip()
    except httpx.HTTPError as e:
        raise ValueError(f"Error fetching URL: {str(e)}")
    except Exception as e:
        raise ValueError(f"Error extracting text from URL: {str(e)}")
