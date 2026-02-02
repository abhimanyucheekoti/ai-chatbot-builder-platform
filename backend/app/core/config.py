from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "AI Chatbot Builder"
    DATABASE_URL: str = "mongodb://localhost:27017"
    REDIS_URL: str = "redis://localhost:6379/0"
    JWT_SECRET: str
    QWEN_API_KEY: str
    QDRANT_URL: str

    class Config:
        env_file = ".env"

settings = Settings()
