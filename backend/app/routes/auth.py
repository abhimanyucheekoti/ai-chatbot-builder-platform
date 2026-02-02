from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.models.user import User
from app.core.security import hash_password, create_access_token, verify_password

router = APIRouter()

class RegisterRequest(BaseModel):
    email: str
    password: str

class LoginRequest(BaseModel):
    email: str
    password: str

@router.post("/register")
async def register(request: RegisterRequest):
    # Normalize email to lowercase for case-insensitive storage
    email_lower = request.email.lower().strip()
    
    # Check if user already exists
    existing_user = await User.find_one(User.email == email_lower)
    if existing_user:
        raise HTTPException(status_code=400, detail="User already exists")
    
    user = User(email=email_lower, password_hash=hash_password(request.password))
    await user.insert()
    return {"token": create_access_token({"sub": user.email})}

@router.post("/login")
async def login(request: LoginRequest):
    # Normalize email to lowercase for case-insensitive lookup
    email_lower = request.email.lower().strip()
    user = await User.find_one(User.email == email_lower)
    
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    try:
        is_valid = verify_password(request.password, user.password_hash)
        if not is_valid:
            raise HTTPException(status_code=401, detail="Invalid email or password")
    except HTTPException:
        raise
    except Exception as e:
        print(f"Password verification error: {e}")
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    return {"token": create_access_token({"sub": user.email})}
