from fastapi import APIRouter
from app.api.api_v1.endpoints import urls

api_router = APIRouter()
api_router.include_router(urls.router, tags=["urls"])