from pydantic import BaseModel, HttpUrl
from typing import Optional
from datetime import datetime

class URLCreate(BaseModel):
    original_url: HttpUrl
    description: Optional[str] = None
    thumbnail_url: Optional[HttpUrl] = None

class URLResponse(BaseModel):
    id: int
    short_code: str
    original_url: str
    description: Optional[str] = None
    thumbnail_url: Optional[str] = None
    created_at: datetime
    click_count: int
    short_url: str

    class Config:
        from_attributes = True

class URLStats(BaseModel):
    short_code: str
    original_url: str
    description: Optional[str] = None
    thumbnail_url: Optional[str] = None
    click_count: int
    created_at: datetime