from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional

router = APIRouter()

# In-memory storage for monitored Areas of Interest (AOIs)
SAMPLE_AOIS = [
    {
        "id": "AOI-101",
        "name": "Vadodara Urban Zone",
        "region": "Gujarat, India",
        "coordinates": [22.3072, 73.1812],
        "area_km2": 38.4,
        "satellite": "Sentinel-2 MSI",
        "monitoring": True,
        "last_scan": "08 Aug 2026",
        "total_detections": 153,
        "created_at": "2026-01-15"
    },
    {
        "id": "AOI-102",
        "name": "GIFT City Special Economic Zone",
        "region": "Gandhinagar, Gujarat",
        "coordinates": [23.1610, 72.6820],
        "area_km2": 24.8,
        "satellite": "Sentinel-2 MSI",
        "monitoring": True,
        "last_scan": "06 Aug 2026",
        "total_detections": 210,
        "created_at": "2026-02-10"
    },
    {
        "id": "AOI-103",
        "name": "Mundra Port Industrial Complex",
        "region": "Kutch, Gujarat",
        "coordinates": [22.8400, 69.7000],
        "area_km2": 52.1,
        "satellite": "Sentinel-2 MSI",
        "monitoring": False,
        "last_scan": "01 Aug 2026",
        "total_detections": 340,
        "created_at": "2026-03-22"
    }
]

class AOICreateRequest(BaseModel):
    name: str
    region: str
    lat: float
    lon: float
    area_km2: float
    satellite: Optional[str] = "Sentinel-2 MSI"
    monitoring: Optional[bool] = True

@router.get("/aoi")
def list_aois():
    return {"aois": SAMPLE_AOIS}

@router.post("/aoi")
def create_aoi(req: AOICreateRequest):
    new_id = f"AOI-{len(SAMPLE_AOIS) + 101}"
    new_aoi = {
        "id": new_id,
        "name": req.name,
        "region": req.region,
        "coordinates": [req.lat, req.lon],
        "area_km2": req.area_km2,
        "satellite": req.satellite,
        "monitoring": req.monitoring,
        "last_scan": "Just now",
        "total_detections": 0,
        "created_at": "2026-08-10"
    }
    SAMPLE_AOIS.append(new_aoi)
    return {"status": "success", "aoi": new_aoi}

@router.delete("/aoi/{aoi_id}")
def delete_aoi(aoi_id: str):
    global SAMPLE_AOIS
    SAMPLE_AOIS = [a for a in SAMPLE_AOIS if a["id"] != aoi_id]
    return {"status": "success", "message": f"AOI {aoi_id} deleted"}
