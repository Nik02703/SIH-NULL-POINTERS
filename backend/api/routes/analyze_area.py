import os
import time
import datetime
import logging
from typing import Dict, Any, List, Optional
from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import FileResponse
from pydantic import BaseModel
from PIL import Image, ImageDraw

from backend.config import settings
from backend.services.imagery_provider import get_imagery_provider
from backend.detection.baseline_detector import BaselineDetector
from backend.detection.segmentation_detector import SegmentationDetector
from backend.geospatial.georeferencing import convert_pixel_features_to_geojson

logger = logging.getLogger("terrascan.analyze")
router = APIRouter()

# Debug storage directory
DEBUG_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "debug")
os.makedirs(DEBUG_DIR, exist_ok=True)

class BBox(BaseModel):
    west: float
    south: float
    east: float
    north: float

class AnalyzeAreaRequest(BaseModel):
    bbox: BBox
    classes: Optional[List[str]] = ["building", "road", "infrastructure", "construction"]

def get_active_detector():
    mode = os.getenv("DETECTOR", "baseline").lower()
    if mode == "segformer":
        return SegmentationDetector()
    return BaselineDetector()

@router.post("/analyze-area")
async def analyze_area(req: AnalyzeAreaRequest):
    bbox_dict = req.bbox.model_dump()
    west, south, east, north = bbox_dict["west"], bbox_dict["south"], bbox_dict["east"], bbox_dict["north"]

    # 1. BBox Extent Validation
    extent_x = abs(east - west)
    extent_y = abs(north - south)
    if extent_x > 0.5 or extent_y > 0.5:
        raise HTTPException(
            status_code=400,
            detail="Selected area is too large for high-resolution analysis. Please zoom in on the map before scanning."
        )

    # Generate unique Scan ID
    timestamp_str = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
    scan_id = f"SCAN-{timestamp_str}"
    
    logger.info(f"SCAN START [{scan_id}] | BBox: [{west:.4f}, {south:.4f}, {east:.4f}, {north:.4f}]")

    # 2. Retrieve Imagery for BBox via Sentinel Hub Copernicus API
    provider = get_imagery_provider()
    try:
        image, meta = await provider.get_image(bbox_dict, width=1024, height=1024)
        logger.info(f"IMAGE RETRIEVED [{scan_id}] | Source: {meta['source']} | Size: {meta['width']}x{meta['height']}")
    except Exception as e:
        logger.error(f"Imagery retrieval failed for bbox [{bbox_dict}]: {e}")
        raise HTTPException(status_code=502, detail=f"Unable to obtain satellite imagery for this region: {str(e)}")

    # 3. Run Image-Dependent Detector
    detector = get_active_detector()
    pixel_features = detector.predict(image, meta)
    logger.info(f"DETECTION COMPLETE [{scan_id}] | Found {len(pixel_features)} candidate anthropogenic structure polygons")

    # 4. Georeference Pixel Contours -> GeoJSON
    geojson_result = convert_pixel_features_to_geojson(
        pixel_features=pixel_features,
        bbox=bbox_dict,
        width=meta["width"],
        height=meta["height"],
        scan_id=scan_id,
        source=meta["source"],
        acquisition_date=meta["acquisition_date"]
    )

    # Filter features by requested classes
    if req.classes:
        filtered_features = [f for f in geojson_result["features"] if f["properties"]["class"] in req.classes]
        geojson_result["features"] = filtered_features
        geojson_result["statistics"]["total"] = len(filtered_features)

    # 5. Save Development Debug Artifacts under backend/debug/<scan_id>/
    try:
        scan_debug_dir = os.path.join(DEBUG_DIR, scan_id)
        os.makedirs(scan_debug_dir, exist_ok=True)
        
        # Save source.png
        source_path = os.path.join(scan_debug_dir, "source.png")
        image.save(source_path)

        # Save overlay.png
        overlay_img = image.copy()
        draw = ImageDraw.Draw(overlay_img)
        for item in pixel_features:
            pts = [(p[0], p[1]) for p in item["pixel_polygon"]]
            if len(pts) > 2:
                draw.polygon(pts, outline="#ef4444", width=3)
        overlay_path = os.path.join(scan_debug_dir, "overlay.png")
        overlay_img.save(overlay_path)
    except Exception as err:
        logger.warning(f"Failed to save debug artifacts: {err}")

    logger.info(f"SCAN COMPLETE [{scan_id}]")

    return {
        "scan_id": scan_id,
        "status": "complete",
        "demo_mode": settings.DEMO_MODE,
        "detector_type": detector.detector_type,
        "source": meta["source"],
        "source_id": meta.get("source_id", "sentinel2_copernicus"),
        "provider_type": meta.get("provider_type", "COPERNICUS_SENTINEL_2"),
        "satellite": "Sentinel-2 MSI Level-2A",
        "bands_analyzed": ["B04 (Red)", "B03 (Green)", "B02 (Blue)", "B08 (NIR)"],
        "acquisition_date": meta["acquisition_date"],
        "bbox": bbox_dict,
        "statistics": geojson_result["statistics"],
        "detections": geojson_result
    }

@router.get("/scans/{scan_id}/image")
def get_scan_debug_image(scan_id: str, type: str = "source"):
    """
    Development Endpoint: Returns the exact satellite image analyzed by the detector.
    """
    valid_types = ["source", "overlay"]
    image_type = type if type in valid_types else "source"
    
    file_path = os.path.join(DEBUG_DIR, scan_id, f"{image_type}.png")
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail=f"Debug image '{image_type}.png' not found for scan '{scan_id}'")
        
    return FileResponse(file_path, media_type="image/png")
