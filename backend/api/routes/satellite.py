from fastapi import APIRouter
from backend.services.satellite_service import satellite_service

router = APIRouter()

@router.get("/satellite/status")
def get_satellite_status():
    return satellite_service.get_feed_status()

@router.get("/satellite/search")
def search_satellite_granules(lat: float = 22.3072, lon: float = 73.1812):
    return {"granules": satellite_service.search_images(lat, lon)}
