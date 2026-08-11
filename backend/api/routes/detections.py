from fastapi import APIRouter, Query, HTTPException
from typing import List, Optional
from backend.services.detection_service import detection_service

router = APIRouter()

@router.get("/detections")
def get_detections(
    aoi: Optional[str] = None,
    classes: Optional[str] = Query(None, description="Comma-separated class names e.g. building,road"),
    min_confidence: float = Query(0.0, ge=0.0, le=1.0)
):
    parsed_classes = classes.split(",") if classes else None
    res = detection_service.get_detections(aoi=aoi, classes=parsed_classes, min_confidence=min_confidence)
    return res

@router.get("/detections/{det_id}")
def get_detection_details(det_id: str):
    feat = detection_service.get_detection_by_id(det_id)
    if not feat:
        raise HTTPException(status_code=404, detail=f"Detection feature '{det_id}' not found")
    return feat
