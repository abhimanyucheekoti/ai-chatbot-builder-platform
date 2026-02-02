import re

EMAIL_REGEX = r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}"

def detect_lead(message: str):
    email = re.search(EMAIL_REGEX, message)
    
    if email:
        return {
            "email": email.group(),
            "intent": "lead"
        }

    keywords = ["contact me", "demo", "pricing", "talk to sales"]
    if any(k in message.lower() for k in keywords):
        return {
            "intent": "sales_interest"
        }

    return None
