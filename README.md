# 🤖 AI Chatbot Builder Platform

<p align="center">
  <strong>Enterprise-grade SaaS platform for creating intelligent AI chatbots without code</strong>
</p>

<p align="center">
  <a href="#features">Features</a> •
  <a href="#tech-stack">Tech Stack</a> •
  <a href="#getting-started">Getting Started</a> •
  <a href="#documentation">Documentation</a> •
  <a href="#screenshots">Screenshots</a>
</p>

---

## 🌟 Overview

The **AI Chatbot Builder Platform** enables businesses to create, customize, and deploy AI-powered chatbots in minutes. Build bots that learn from your documents, automatically capture leads to your CRM, and provide 24/7 customer support - all managed from an intuitive dashboard.

### Why This Platform?

- **No Code Required** - Create intelligent chatbots with a simple, intuitive interface
- **Knowledge-Powered** - Bots learn from PDFs, websites, and custom content using RAG
- **CRM Integration** - Automatically sync leads to HubSpot, Salesforce, and Zoho
- **Real-Time Analytics** - Track conversations, leads, and bot performance
- **Enterprise Ready** - Production-grade security, scalability, and documentation

---

## ✨ Features

### 🤖 Intelligent Chatbot Creation
- **AI-Powered Prompt Generation** - Describe your bot, AI generates the perfect system prompt
- **Bot Templates** - Pre-built templates for customer support, sales, FAQ, and more
- **One-Click Cloning** - Duplicate bots with their entire knowledge base
- **Multi-Bot Management** - Manage unlimited chatbots from a single dashboard

### 📚 Smart Knowledge Base
- **Multi-Source Ingestion** - Upload PDFs, scrape websites, paste text
- **RAG Technology** - Retrieval-Augmented Generation for accurate, contextual responses
- **Real-Time Updates** - Add or remove knowledge without retraining
- **Automatic Processing** - Intelligent text chunking and vectorization

### 🔗 Enterprise CRM Integrations
- **HubSpot Integration** - Native contact and deal sync
- **Salesforce Integration** - Automatic lead and contact creation
- **Zoho CRM Integration** - Seamless data synchronization
- **Smart Lead Detection** - AI identifies and qualifies leads from conversations
- **Multi-CRM Support** - Sync leads to multiple CRMs simultaneously

### 📊 Advanced Analytics
- **Real-Time Metrics** - Track conversations, messages, and engagement
- **Lead Tracking** - Monitor lead generation and conversion rates
- **Time-Series Analysis** - Visualize trends over days, weeks, months
- **Bot Comparison** - Compare performance across multiple bots
- **Export Capabilities** - Download reports for deeper analysis

### 🔐 Security & Scalability
- **JWT Authentication** - Industry-standard secure authentication
- **Encrypted Credentials** - CRM API keys stored with encryption
- **User Data Isolation** - Complete separation of user data
- **Async Processing** - Non-blocking operations for high performance
- **Docker Ready** - Containerized deployment support

---

## 🛠️ Tech Stack

### Backend
- **Framework:** FastAPI (Python 3.12+)
- **Database:** MongoDB with Beanie ODM
- **Authentication:** JWT + bcrypt
- **AI:** OpenAI API with RAG
- **Task Queue:** Celery + Redis
- **Server:** Uvicorn (ASGI)

### Frontend
- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **HTTP Client:** Axios
- **Rendering:** Server-Side Rendering (SSR)

### DevOps
- **Containerization:** Docker
- **Version Control:** Git
- **API Documentation:** Swagger/OpenAI

---

## 🚀 Getting Started

### Prerequisites

- Python 3.8+ (recommended: 3.12)
- Node.js 18+ and npm
- MongoDB (local or MongoDB Atlas)
- OpenAI API Key

### Quick Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd "AI CHATBOT BUILDER PLATFORM"
   ```

2. **Backend Setup**
   ```bash
   cd backend
   python3 -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   
   # Create .env file with your credentials
   cp .env.example .env
   # Edit .env and add your MONGODB_URL, SECRET_KEY, OPENAI_API_KEY
   
   # Start backend
   ./venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
   ```

3. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   
   # Create .env.local
   echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local
   
   # Start frontend
   npm run dev
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Docs: http://localhost:8000/docs

### Detailed Setup

For detailed installation instructions, see [SETUP_GUIDE.md](./SETUP_GUIDE.md)

For CRM integration setup, see [CRM_INTEGRATION_GUIDE.md](./CRM_INTEGRATION_GUIDE.md)

---

## 📖 Documentation

- **[SETUP_GUIDE.md](./SETUP_GUIDE.md)** - Complete installation and setup instructions
- **[QUICK_START.md](./QUICK_START.md)** - Get started in 5 minutes
- **[CRM_INTEGRATION_GUIDE.md](./CRM_INTEGRATION_GUIDE.md)** - Detailed CRM setup for HubSpot, Salesforce, Zoho
- **[FEATURE_ROADMAP.md](./FEATURE_ROADMAP.md)** - Upcoming features and development priorities
- **[PROJECT_STORY.md](./PROJECT_STORY.md)** - Complete project story and technical highlights

---

## 📸 Screenshots

### Dashboard
<img src="https://via.placeholder.com/800x450/4F46E5/FFFFFF?text=Dashboard+View" alt="Dashboard" width="800">

### Bot Creation
<img src="https://via.placeholder.com/800x450/7C3AED/FFFFFF?text=Create+Bot+Interface" alt="Bot Creation" width="800">

### Knowledge Base
<img src="https://via.placeholder.com/800x450/2563EB/FFFFFF?text=Knowledge+Management" alt="Knowledge Base" width="800">

### Analytics
<img src="https://via.placeholder.com/800x450/059669/FFFFFF?text=Analytics+Dashboard" alt="Analytics" width="800">

*Note: Replace with actual screenshots*

---

## 📁 Project Structure

```
AI CHATBOT BUILDER PLATFORM/
├── backend/
│   ├── app/
│   │   ├── routes/          # API endpoints
│   │   ├── models/          # Database models
│   │   ├── services/        # Business logic
│   │   ├── schemas/         # Pydantic validation
│   │   ├── core/            # Auth & config
│   │   ├── tasks/           # Async tasks
│   │   └── vectors/         # Vector storage
│   ├── requirements.txt
│   └── Dockerfile
│
├── frontend/
│   ├── app/                 # Next.js pages
│   │   ├── dashboard/       # Dashboard UI
│   │   └── login/           # Auth pages
│   ├── components/          # React components
│   ├── services/            # API client
│   ├── package.json
│   └── Dockerfile
│
├── SETUP_GUIDE.md
├── CRM_INTEGRATION_GUIDE.md
├── FEATURE_ROADMAP.md
└── README.md
```

---

## 🔑 Key Features in Detail

### 1. AI-Powered Prompt Generation
Instead of struggling with prompt engineering, users simply describe their bot's purpose in plain English. The AI generates optimized system prompts tailored for customer support, sales, FAQ, or custom use cases.

### 2. RAG-Based Knowledge System
Uses Retrieval-Augmented Generation to provide accurate answers from your business documentation. Upload PDFs, ingest website content, or paste text - the bot understands and responds contextually.

### 3. Native CRM Integrations
Deep integrations with three major CRM platforms:
- **HubSpot** - Private Apps with contact/deal sync
- **Salesforce** - Connected Apps with lead management
- **Zoho CRM** - OAuth integration with automatic sync

AI automatically detects leads from conversation patterns and extracts names, emails, phone numbers, and company information.

### 4. Bot Cloning
Perfect for agencies or businesses managing multiple departments. Clone a successful bot with its entire knowledge base, then customize for specific needs.

### 5. Comprehensive Analytics
Track everything that matters:
- Total conversations and messages
- Lead conversion rates
- Time-series trends
- Bot performance comparison
- Exportable reports

---

## 🗺️ Roadmap

### High Priority
- [ ] Chat logs with search and export
- [ ] Enhanced analytics with custom date ranges
- [ ] Bot customization (avatars, themes, branding)
- [ ] Multi-language support
- [ ] Team collaboration with role-based access

### Medium Priority
- [ ] A/B testing for bot configurations
- [ ] Sentiment analysis
- [ ] Voice support (text-to-speech, voice input)
- [ ] File upload in chat
- [ ] More CRM integrations (Pipedrive, Zendesk)

See [FEATURE_ROADMAP.md](./FEATURE_ROADMAP.md) for the complete roadmap.

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 🙏 Acknowledgments

- OpenAI for their powerful GPT API
- FastAPI for the excellent Python framework
- Next.js team for the amazing React framework
- MongoDB for the flexible database solution

---

## 📧 Contact

**Naresh Kumar Thodupunoori**

- GitHub: [@naresh-kumar-thodupunoori](https://github.com/naresh-kumar-thodupunoori)
- Project Link: [https://github.com/naresh-kumar-thodupunoori/ai-chatbot-builder](https://github.com/naresh-kumar-thodupunoori/ai-chatbot-builder)

---

<p align="center">Made with ❤️ and ☕</p>
<p align="center">⭐ Star this repo if you find it helpful!</p>
