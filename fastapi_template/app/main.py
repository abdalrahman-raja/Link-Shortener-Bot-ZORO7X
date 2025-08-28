from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import threading
import os

from app.core.config import settings
from app.api.api_v1.api import api_router
from app.database import engine, get_db
from app.models.url import Base

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="URL Shortener with Telegram Bot",
    description="A URL shortener service with Telegram bot integration",
    version="1.0.0",
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/")
async def root():
    return {
        "message": "URL Shortener API with Telegram Bot",
        "docs": "/docs",
        "telegram": "Contact @YourBotUsername"
    }

@app.get("/health")
async def health_check(db: Session = Depends(get_db)):
    return {"status": "healthy", "database": "connected"}

# Start Telegram bot in a separate thread
def start_bot():
    if os.getenv("TELEGRAM_BOT_TOKEN"):
        from app.telegram_bot import run_bot
        run_bot()

if __name__ == "__main__":
    # Start the bot in production
    if os.getenv("TELEGRAM_BOT_TOKEN"):
        bot_thread = threading.Thread(target=start_bot, daemon=True)
        bot_thread.start() 