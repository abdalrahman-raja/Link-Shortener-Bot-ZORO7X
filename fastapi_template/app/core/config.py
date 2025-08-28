from pydantic import BaseModel
from typing import Optional
import os

class Settings(BaseModel):
    API_V1_STR: str = "/api/v1"
    PROJECT_NAME: str = "URL Shortener"
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./url_shortener.db")
    TELEGRAM_BOT_TOKEN: Optional[str] = os.getenv("TELEGRAM_BOT_TOKEN")
    API_BASE_URL: str = os.getenv("API_BASE_URL", "http://localhost:8000")

settings = Settings() 