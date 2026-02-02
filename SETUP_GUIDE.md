# 🚀 AI Chatbot Builder - Setup Guide

A complete guide to set up and run the AI Chatbot Builder platform.

---

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Python 3.8+** (recommended: Python 3.12)
- **Node.js 18+** and npm
- **MongoDB** (running locally or MongoDB Atlas account)
- **OpenAI API Key** (for chatbot functionality)
- **Git** (for version control)

---

## 🔧 Installation Steps

### 1. Clone the Repository

If you haven't already, clone or navigate to your project directory:

```bash
cd "/home/naresh-kumar-thodupunoori/Desktop/AI CHATBOT BUILDER PLATFORM"
```

---

## 🐍 Backend Setup

### 2. Set Up Python Virtual Environment

```bash
cd backend

# Create virtual environment
python3 -m venv venv

# Activate virtual environment
source venv/bin/activate  # On Linux/Mac
# OR
venv\Scripts\activate  # On Windows
```

### 3. Install Python Dependencies

```bash
pip install -r requirements.txt

# Additional dependencies for knowledge management
pip install pypdf beautifulsoup4 python-multipart
```

### 4. Configure Environment Variables

Create a `.env` file in the `backend` directory:

```bash
touch .env
```

Add the following configuration:

```env
# MongoDB Configuration
MONGODB_URL=mongodb://localhost:27017/chatbot_db
# OR use MongoDB Atlas:
# MONGODB_URL=mongodb+srv://username:password@cluster.mongodb.net/chatbot_db

# JWT Authentication
SECRET_KEY=your-super-secret-key-change-this-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# OpenAI Configuration
OPENAI_API_KEY=sk-your-openai-api-key-here

# Optional: HubSpot Integration (if using)
# HUBSPOT_API_KEY=your-hubspot-api-key
```

**Important**: Replace the placeholder values with your actual credentials!

### 5. Start the Backend Server

```bash
# Make sure you're in the backend directory and venv is activated
./venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

The backend API will be available at: **http://localhost:8000**

API Documentation (Swagger): **http://localhost:8000/docs**

---

## ⚛️ Frontend Setup

### 6. Install Node.js Dependencies

Open a new terminal window and navigate to the frontend directory:

```bash
cd "/home/naresh-kumar-thodupunoori/Desktop/AI CHATBOT BUILDER PLATFORM/frontend"

# Install dependencies
npm install
```

### 7. Configure Frontend Environment

Create a `.env.local` file in the `frontend` directory:

```bash
touch .env.local
```

Add the following:

```env
# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:8000

# Optional: Add any other environment variables
```

### 8. Start the Frontend Development Server

```bash
npm run dev
```

The frontend application will be available at: **http://localhost:3000**

---

## 🎯 Quick Start (After Initial Setup)

Once you've completed the setup, you can start the project with these commands:

### Terminal 1 - Backend
```bash
cd backend
source venv/bin/activate
./venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### Terminal 2 - Frontend
```bash
cd frontend
npm run dev
```

---

## 📱 Using the Application

### First Time User

1. **Access the Application**
   - Open your browser and go to **http://localhost:3000**

2. **Create an Account**
   - Click on "Sign Up"
   - Enter your email and password
   - Click "Sign Up" to create your account

3. **Login**
   - Use your credentials to log in
   - You'll be redirected to the dashboard

4. **Create Your First Bot**
   - Click "Create Your First Bot"
   - Choose a template (Customer Support, Sales, etc.)
   - Enter bot details:
     - Name
     - Description
     - System prompt (instructions for the AI)
   - Click "Create Bot"

5. **Add Knowledge Base**
   - Click on the "Knowledge" button for your bot
   - Add content via:
     - **PDF Upload**: Upload documentation
     - **Website URL**: Ingest content from URLs
     - **Paste Text**: Add custom knowledge

6. **Test Your Bot**
   - Click "Chat" to test your bot
   - Ask questions based on your knowledge base
   - The bot will respond using the knowledge you provided

7. **Integrate with CRM (Optional)**
   - Click "Integrations" button
   - Connect to HubSpot, Salesforce, or Zoho CRM
   - Follow the connection prompts

---

## 🔑 Features Overview

### ✅ User Authentication
- Secure signup and login
- JWT token-based authentication

### 🤖 Bot Management
- Create multiple chatbots
- Customize bot behavior with system prompts
- Edit and delete bots

### 📚 Knowledge Base
- Upload PDFs
- Ingest website content
- Add plain text knowledge
- View and manage knowledge entries

### 💬 Chat Interface
- Real-time chat with AI bots
- Context-aware responses
- Chat history

### 📊 Analytics Dashboard
- Conversation metrics
- Message statistics
- Time-series charts
- Lead tracking

### 🔗 CRM Integrations
- **HubSpot**: Sync contacts and deals
- **Salesforce**: Create leads and contacts
- **Zoho CRM**: Integrate with Zoho platform

### 🎨 Theme Support
- Light and dark mode
- Smooth theme transitions

---

## 🐛 Troubleshooting

### Backend Issues

**"ModuleNotFoundError: No module named 'X'"**
```bash
# Reinstall dependencies
pip install -r requirements.txt
pip install pypdf beautifulsoup4 python-multipart
```

**"Connection refused" or MongoDB errors**
- Ensure MongoDB is running
- Check your `MONGODB_URL` in `.env`
- Verify network connectivity

**"Unauthorized" or authentication errors**
- Check your `SECRET_KEY` in `.env`
- Clear browser cookies and try logging in again

### Frontend Issues

**"Cannot connect to backend"**
- Ensure backend is running on port 8000
- Check `NEXT_PUBLIC_API_URL` in `.env.local`
- Verify CORS settings in backend

**"npm install" fails**
```bash
# Clear npm cache
npm cache clean --force
# Remove node_modules
rm -rf node_modules package-lock.json
# Reinstall
npm install
```

**Build errors**
```bash
# Try building the production version
npm run build
```

---

## 📝 Default Ports

- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:8000
- **MongoDB**: localhost:27017 (default)

---

## 🔒 Security Notes

**For Production Deployment:**

1. **Change all default secrets**
   - Generate a strong `SECRET_KEY`
   - Use environment-specific API keys

2. **Enable HTTPS**
   - Use SSL certificates
   - Update CORS settings

3. **Secure MongoDB**
   - Use authentication
   - Enable SSL/TLS
   - Use MongoDB Atlas for managed hosting

4. **Environment Variables**
   - Never commit `.env` files to Git
   - Use `.env.example` as a template

---

## 📦 Project Structure

```
AI CHATBOT BUILDER PLATFORM/
├── backend/
│   ├── app/
│   │   ├── routes/          # API endpoints
│   │   ├── models/          # Database models
│   │   ├── services/        # Business logic
│   │   └── core/            # Auth & utilities
│   ├── venv/                # Python virtual environment
│   └── requirements.txt     # Python dependencies
│
├── frontend/
│   ├── app/                 # Next.js app directory
│   │   ├── dashboard/       # Dashboard pages
│   │   └── login/           # Auth pages
│   ├── services/            # API services
│   └── package.json         # Node dependencies
│
└── SETUP_GUIDE.md          # This file
```

---

## 🆘 Getting Help

If you encounter any issues:

1. Check the terminal logs for error messages
2. Review the API documentation at http://localhost:8000/docs
3. Verify all environment variables are set correctly
4. Ensure all dependencies are installed

---

## 🎉 You're All Set!

Your AI Chatbot Builder platform is now running! Start creating intelligent chatbots and managing conversations.

**Quick Links:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

Happy building! 🚀
