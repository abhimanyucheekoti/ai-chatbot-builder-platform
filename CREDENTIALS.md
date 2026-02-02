# Login Credentials Guide

## How to Login

### Option 1: Create a New Account (Recommended)

1. **Go to the login page**: `http://localhost:3000/login`
2. **Click "Don't have an account? Sign up"** at the bottom
3. **Enter your details**:
   - Email: `your-email@example.com`
   - Password: `your-password` (minimum 6 characters recommended)
4. **Click "Sign up"**
5. You'll be automatically logged in and redirected to the dashboard

### Option 2: Use Test Account

If you want to use a test account, you need to create it first (see below).

---

## Creating a Test Account

### Method 1: Via Web Interface (Easiest)

1. Go to `http://localhost:3000/login`
2. Click "Don't have an account? Sign up"
3. Use these credentials:
   - **Email**: `test@example.com`
   - **Password**: `test123`
4. Click "Sign up"

### Method 2: Via API (Using curl)

```bash
curl -X POST http://localhost:8000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "test123"
  }'
```

### Method 3: Using Python Script

Run this script to create a test user:

```bash
cd backend
python3 create_test_user.py
```

---

## Default Test Credentials

**Email**: `test@example.com`  
**Password**: `test123`

> **Note**: This account needs to be created first. It doesn't exist by default.

---

## Login Process

1. **Open**: `http://localhost:3000/login`
2. **Enter credentials**:
   - Email: Your email address
   - Password: Your password
3. **Click "Sign in"**
4. You'll be redirected to `/dashboard/bots`

---

## Password Requirements

- **Minimum length**: No strict requirement, but 6+ characters recommended
- **Case sensitive**: Yes
- **Special characters**: Not required, but allowed

---

## Troubleshooting

### "Invalid email or password"
- Make sure you've created an account first (use Sign up)
- Check that email and password are correct
- Email is case-insensitive (converted to lowercase)
- Try registering a new account if login fails

### "User already exists"
- The email is already registered
- Try logging in instead
- Or use a different email address

### Can't access dashboard
- Make sure you're logged in (check localStorage for token)
- Try logging out and logging back in
- Clear browser cache if issues persist

---

## API Endpoints

### Register
```bash
POST /auth/register
Body: {
  "email": "user@example.com",
  "password": "password123"
}
```

### Login
```bash
POST /auth/login
Body: {
  "email": "user@example.com",
  "password": "password123"
}
Response: {
  "token": "jwt_token_here"
}
```

---

## Security Notes

- Passwords are hashed using bcrypt
- Tokens are JWT-based and stored in localStorage
- Email addresses are stored in lowercase (case-insensitive)
- No password reset functionality yet (create new account if needed)

---

## Quick Start

1. **Start backend**: `cd backend && source venv/bin/activate && uvicorn app.main:app --reload`
2. **Start frontend**: `cd frontend && npm run dev`
3. **Open**: `http://localhost:3000/login`
4. **Sign up** with your email and password
5. **Start creating bots!**
