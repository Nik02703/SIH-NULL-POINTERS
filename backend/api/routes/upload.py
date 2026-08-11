import os
import shutil
from fastapi import APIRouter, UploadFile, File, HTTPException
from backend.config import settings
from backend.geospatial.raster import raster_handler

router = APIRouter()

@router.post("/upload")
async def upload_satellite_image(file: UploadFile = File(...)):
    """
    Ingests GeoTIFF / Satellite imagery file (.tif, .tiff, .png, .jpg, .jp2),
    parses spatial metadata (CRS, bounds, resolution, width, height, bands) using rasterio.
    """
    valid_exts = (".tif", ".tiff", ".png", ".jpg", ".jpeg", ".jp2")
    ext = os.path.splitext(file.filename)[1].lower()
    
    if ext not in valid_exts:
        raise HTTPException(
            status_code=400, 
            detail=f"Unsupported file format '{ext}'. Supported satellite rasters: .tif, .tiff, .jp2, .png, .jpg"
        )

    file_path = os.path.join(settings.UPLOAD_DIR, file.filename)
    
    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        metadata = raster_handler.inspect_geotiff(file_path)
        
        return {
            "status": "success",
            "message": "Satellite imagery uploaded and georeferenced successfully",
            "file_id": file.filename,
            "file_path": file_path,
            "metadata": metadata
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to ingest satellite raster: {str(e)}")
