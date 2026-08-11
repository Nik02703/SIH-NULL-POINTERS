import os

try:
    from pydantic_settings import BaseSettings
except ImportError:
    try:
        from pydantic import BaseSettings
    except ImportError:
        BaseSettings = object

class Settings(BaseSettings if isinstance(BaseSettings, type) and BaseSettings is not object else object):
    PROJECT_NAME: str = "Null Pointers"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    
    # Environment & Modes
    DEMO_MODE: bool = os.getenv("DEMO_MODE", "true").lower() in ("true", "1", "yes")
    MODEL_PATH: str = os.getenv("MODEL_PATH", "backend/models/segformer_satellite.pth")
    UPLOAD_DIR: str = os.getenv("UPLOAD_DIR", "backend/uploads")
    
    # Satellite Imagery Defaults
    DEFAULT_SATELLITE: str = "Sentinel-2"
    DEFAULT_SENSOR: str = "MSI Level-2A"
    DEFAULT_RESOLUTION_M: float = 10.0
    
    # Processing Tiling
    TILE_SIZE: int = 512

settings = Settings()

# Ensure uploads directory exists
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
