import string
import random
from sqlalchemy.orm import Session
from app.models.url import ShortenedURL
from app.schemas.url import URLCreate

def generate_short_code(length: int = 6) -> str:
    """Generate a random short code for URL"""
    characters = string.ascii_letters + string.digits
    return ''.join(random.choice(characters) for _ in range(length))

def create_short_url(db: Session, url_data: URLCreate, base_url: str = "https://your-app.onrender.com") -> ShortenedURL:
    """Create a shortened URL"""
    # Generate unique short code
    while True:
        short_code = generate_short_code()
        existing = db.query(ShortenedURL).filter(ShortenedURL.short_code == short_code).first()
        if not existing:
            break
    
    # Create new shortened URL
    db_url = ShortenedURL(
        short_code=short_code,
        original_url=str(url_data.original_url),
        description=url_data.description,
        thumbnail_url=str(url_data.thumbnail_url) if url_data.thumbnail_url else None
    )
    
    db.add(db_url)
    db.commit()
    db.refresh(db_url)
    
    return db_url

def get_url_by_short_code(db: Session, short_code: str) -> ShortenedURL:
    """Get URL by short code"""
    return db.query(ShortenedURL).filter(ShortenedURL.short_code == short_code).first()

def increment_click_count(db: Session, url: ShortenedURL):
    """Increment click count for a URL"""
    url.click_count += 1
    db.commit()