from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from backend.services.detection_service import detection_service

router = APIRouter()

class AnalyzeRequest(BaseModel):
    image_id: Optional[str] = "SENTINEL-2A-VADODARA-2026"
    aoi: Optional[Dict[str, Any]] = None
    classes: Optional[List[str]] = ["building", "road", "infrastructure", "construction"]

@router.post("/analyze")
def analyze_satellite_image(req: AnalyzeRequest):
    try:
        results = detection_service.run_analysis(
            image_id=req.image_id,
            aoi_bounds=req.aoi,
            active_classes=req.classes
        )
        return {
            "status": "complete",
            "image_id": req.image_id,
            "classes_analyzed": req.classes,
            "statistics": results.get("statistics", {}),
            "detections": results.get("features", []),
            "geojson": results
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
