from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import RedirectResponse, HTMLResponse
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.schemas.url import URLCreate, URLResponse, URLStats
from app.services.url_service import create_short_url, get_url_by_short_code, increment_click_count
from app.models.url import ShortenedURL

router = APIRouter()

@router.post("/shorten", response_model=URLResponse)
async def shorten_url(url_data: URLCreate, request: Request, db: Session = Depends(get_db)):
    """Create a shortened URL"""
    base_url = f"{request.url.scheme}://{request.url.netloc}"
    db_url = create_short_url(db, url_data, base_url)
    
    return URLResponse(
        id=db_url.id,
        short_code=db_url.short_code,
        original_url=db_url.original_url,
        description=db_url.description,
        thumbnail_url=db_url.thumbnail_url,
        created_at=db_url.created_at,
        click_count=db_url.click_count,
        short_url=f"{base_url}/{db_url.short_code}"
    )

@router.get("/{short_code}")
async def redirect_url(short_code: str, db: Session = Depends(get_db)):
    """Redirect to original URL and increment click count"""
    db_url = get_url_by_short_code(db, short_code)
    if not db_url:
        raise HTTPException(status_code=404, detail="URL not found")
    
    increment_click_count(db, db_url)
    return RedirectResponse(url=db_url.original_url, status_code=302)

@router.get("/{short_code}/preview", response_class=HTMLResponse)
async def preview_url(short_code: str, request: Request, db: Session = Depends(get_db)):
    """Preview URL with description and thumbnail"""
    db_url = get_url_by_short_code(db, short_code)
    if not db_url:
        raise HTTPException(status_code=404, detail="URL not found")
    
    base_url = f"{request.url.scheme}://{request.url.netloc}"
    
    html_content = f"""
    <!DOCTYPE html>
    <html lang="ar" dir="rtl">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <meta property="og:title" content="{db_url.description or 'رابط مختصر'}" />
        <meta property="og:description" content="{db_url.description or 'انقر للانتقال إلى الرابط'}" />
        <meta property="og:image" content="{db_url.thumbnail_url or ''}" />
        <meta property="og:url" content="{base_url}/{short_code}" />
        <title>{db_url.description or 'رابط مختصر'}</title>
        <style>
            body {{
                font-family: 'Arial', sans-serif;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                margin: 0;
                padding: 20px;
                min-height: 100vh;
                display: flex;
                align-items: center;
                justify-content: center;
            }}
            .container {{
                background: white;
                border-radius: 15px;
                padding: 30px;
                box-shadow: 0 10px 30px rgba(0,0,0,0.2);
                max-width: 500px;
                width: 100%;
                text-align: center;
            }}
            .thumbnail {{
                width: 100%;
                max-width: 300px;
                height: 200px;
                object-fit: cover;
                border-radius: 10px;
                margin-bottom: 20px;
            }}
            .description {{
                font-size: 18px;
                color: #333;
                margin-bottom: 20px;
                line-height: 1.6;
            }}
            .redirect-btn {{
                background: linear-gradient(45deg, #4CAF50, #45a049);
                color: white;
                padding: 15px 30px;
                border: none;
                border-radius: 25px;
                font-size: 16px;
                cursor: pointer;
                text-decoration: none;
                display: inline-block;
                transition: transform 0.2s;
            }}
            .redirect-btn:hover {{
                transform: translateY(-2px);
            }}
            .stats {{
                margin-top: 20px;
                color: #666;
                font-size: 14px;
            }}
        </style>
    </head>
    <body>
        <div class="container">
            {f'<img src="{db_url.thumbnail_url}" alt="صورة مصغرة" class="thumbnail">' if db_url.thumbnail_url else ''}
            {f'<div class="description">{db_url.description}</div>' if db_url.description else ''}
            <a href="{base_url}/{short_code}" class="redirect-btn">انتقال إلى الرابط</a>
            <div class="stats">تم النقر {db_url.click_count} مرة</div>
        </div>
    </body>
    </html>
    """
    
    return HTMLResponse(content=html_content)

@router.get("/{short_code}/stats", response_model=URLStats)
async def get_url_stats(short_code: str, db: Session = Depends(get_db)):
    """Get URL statistics"""
    db_url = get_url_by_short_code(db, short_code)
    if not db_url:
        raise HTTPException(status_code=404, detail="URL not found")
    
    return URLStats(
        short_code=db_url.short_code,
        original_url=db_url.original_url,
        description=db_url.description,
        thumbnail_url=db_url.thumbnail_url,
        click_count=db_url.click_count,
        created_at=db_url.created_at
    )