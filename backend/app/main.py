from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.routes import auth, bots, chat, integrations, chat_logs, analytics, knowledge
from app.db.session import init_db, close_db

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await init_db()
    yield
    # Shutdown
    await close_db()

app = FastAPI(
    title="AI Chatbot Builder",
    lifespan=lifespan
)

# ✅ ADD CORS MIDDLEWARE (THIS FIXES 405 OPTIONS)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],          # dev only
    allow_credentials=True,
    allow_methods=["*"],          # allows OPTIONS
    allow_headers=["*"],
)

# Routes
app.include_router(auth.router, prefix="/auth", tags=["Auth"])
app.include_router(bots.router, prefix="/bots", tags=["Bots"])
app.include_router(chat.router, prefix="/chat", tags=["Chat"])
app.include_router(chat_logs.router, prefix="/chat-logs", tags=["Chat Logs"])
app.include_router(integrations.router, prefix="/integrations", tags=["Integrations"])
app.include_router(analytics.router, prefix="/analytics", tags=["Analytics"])
app.include_router(knowledge.router, prefix="/knowledge", tags=["Knowledge"])
