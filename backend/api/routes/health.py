from fastapi import APIRouter
from backend.config import settings
from backend.ml.model_loader import model_loader

router = APIRouter()

@router.get("/health")
def health_check():
    return {
        "status": "online",
        "system": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "demo_mode": settings.DEMO_MODE,
        "model_status": model_loader.get_status()
    }
