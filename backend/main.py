import sys
import os

# Add parent directory to sys.path so 'from backend...' imports resolve from any directory
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.config import settings
from backend.api.routes import health, analyze, analyze_area, upload, detections, aoi, satellite

# Logging configuration
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger("terrascan")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Anthropogenic Activity & Human-Made Structure Detection System from Satellite Imagery (SIH Prototype)"
)

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API routes under /api
app.include_router(health.router, prefix=settings.API_V1_STR, tags=["Health & Status"])
app.include_router(analyze_area.router, prefix=settings.API_V1_STR, tags=["Real BBox AI Analysis"])
app.include_router(analyze.router, prefix=settings.API_V1_STR, tags=["Legacy AI Analysis"])
app.include_router(upload.router, prefix=settings.API_V1_STR, tags=["GeoTIFF Upload"])
app.include_router(detections.router, prefix=settings.API_V1_STR, tags=["Detections"])
app.include_router(aoi.router, prefix=settings.API_V1_STR, tags=["Areas of Interest"])
app.include_router(satellite.router, prefix=settings.API_V1_STR, tags=["Satellite Feed"])

@app.get("/")
def root():
    return {
        "title": settings.PROJECT_NAME,
        "status": "online",
        "docs_url": "/docs",
        "api_v1": "/api"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
