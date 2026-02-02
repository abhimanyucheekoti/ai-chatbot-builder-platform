#!/usr/bin/env python3
"""
Script to create a test user account
Usage: python3 create_test_user.py
"""

import asyncio
import sys
from app.models.user import User
from app.core.security import hash_password
from app.db.session import init_db

async def create_test_user():
    """Create a test user account"""
    try:
        # Initialize database connection
        await init_db()
        
        # Test user credentials
        email = "test@example.com"
        password = "test123"
        
        # Check if user already exists
        existing_user = await User.find_one(User.email == email.lower())
        if existing_user:
            print(f"❌ User '{email}' already exists!")
            print(f"   You can login with:")
            print(f"   Email: {email}")
            print(f"   Password: {password}")
            return
        
        # Create new user
        user = User(
            email=email.lower(),
            password_hash=hash_password(password)
        )
        await user.insert()
        
        print("✅ Test user created successfully!")
        print(f"\n📧 Login Credentials:")
        print(f"   Email: {email}")
        print(f"   Password: {password}")
        print(f"\n🌐 Login at: http://localhost:3000/login")
        
    except Exception as e:
        print(f"❌ Error creating test user: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)

if __name__ == "__main__":
    asyncio.run(create_test_user())
