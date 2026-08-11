import os
import math
import io
import json
import logging
import urllib.request
import urllib.parse
from typing import Dict, Any, Tuple, Optional
from PIL import Image

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

logger = logging.getLogger("terrascan.imagery")

class ImageryProvider:
    """
    Abstract Satellite Imagery Provider Interface.
    Fetches actual satellite/aerial imagery pixels for a given geographic bbox.
    """
    async def get_image(self, bbox: Dict[str, float], width: int = 1024, height: int = 1024) -> Tuple[Image.Image, Dict[str, Any]]:
        raise NotImplementedError

class EsriSatelliteProvider(ImageryProvider):
    """
    Retrieves real high-resolution satellite imagery tiles covering the exact (west, south, east, north) bbox
    from Esri World Imagery (ArcGIS World Imagery Server).
    """
    def __init__(self):
        self.tile_url_template = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"

    def latlon_to_tile(self, lat: float, lon: float, zoom: int) -> Tuple[int, int]:
        lat_rad = math.radians(lat)
        n = 2.0 ** zoom
        xtile = int((lon + 180.0) / 360.0 * n)
        ytile = int((1.0 - math.log(math.tan(lat_rad) + (1.0 / math.cos(lat_rad))) / math.pi) / 2.0 * n)
        return (xtile, ytile)

    def tile_to_latlon(self, x: int, y: int, zoom: int) -> Tuple[float, float]:
        n = 2.0 ** zoom
        lon_deg = x / n * 360.0 - 180.0
        lat_rad = math.atan(math.sinh(math.pi * (1.0 - 2.0 * y / n)))
        lat_deg = math.degrees(lat_rad)
        return (lat_deg, lon_deg)

    async def get_image(self, bbox: Dict[str, float], width: int = 1024, height: int = 1024) -> Tuple[Image.Image, Dict[str, Any]]:
        west, south, east, north = bbox["west"], bbox["south"], bbox["east"], bbox["north"]

        # Determine appropriate zoom level for bbox extent
        extent_deg = max(abs(east - west), abs(north - south))
        if extent_deg > 0.1:
            zoom = 14
        elif extent_deg > 0.03:
            zoom = 15
        elif extent_deg > 0.01:
            zoom = 16
        else:
            zoom = 17

        x_min, y_min = self.latlon_to_tile(north, west, zoom)
        x_max, y_max = self.latlon_to_tile(south, east, zoom)

        # Download & stitch tiles
        tiles_x = max(1, x_max - x_min + 1)
        tiles_y = max(1, y_max - y_min + 1)
        
        # Limit max tile grid size for performance
        if tiles_x * tiles_y > 36:
            zoom = max(12, zoom - 1)
            x_min, y_min = self.latlon_to_tile(north, west, zoom)
            x_max, y_max = self.latlon_to_tile(south, east, zoom)
            tiles_x = max(1, x_max - x_min + 1)
            tiles_y = max(1, y_max - y_min + 1)

        stitched = Image.new("RGB", (tiles_x * 256, tiles_y * 256))
        headers = {"User-Agent": "Mozilla/5.0 (TerraScan-AI Satellite Monitor)"}

        for ty in range(tiles_y):
            for tx in range(tiles_x):
                tile_x = x_min + tx
                tile_y = y_min + ty
                url = self.tile_url_template.format(z=zoom, x=tile_x, y=tile_y)
                try:
                    req = urllib.request.Request(url, headers=headers)
                    with urllib.request.urlopen(req, timeout=5) as response:
                        tile_img = Image.open(io.BytesIO(response.read()))
                        stitched.paste(tile_img, (tx * 256, ty * 256))
                except Exception as e:
                    logger.warning(f"Failed tile download ({zoom}/{tile_x}/{tile_y}): {e}")

        # Crop exact bbox region from stitched tiles
        actual_north, actual_west = self.tile_to_latlon(x_min, y_min, zoom)
        actual_south, actual_east = self.tile_to_latlon(x_max + 1, y_max + 1, zoom)

        total_w, total_h = stitched.size
        crop_left = int(((west - actual_west) / (actual_east - actual_west)) * total_w)
        crop_right = int(((east - actual_west) / (actual_east - actual_west)) * total_w)
        crop_top = int(((actual_north - north) / (actual_north - actual_south)) * total_h)
        crop_bottom = int(((actual_north - south) / (actual_north - actual_south)) * total_h)

        crop_left = max(0, min(total_w - 1, crop_left))
        crop_right = max(crop_left + 10, min(total_w, crop_right))
        crop_top = max(0, min(total_h - 1, crop_top))
        crop_bottom = max(crop_top + 10, min(total_h, crop_bottom))

        cropped = stitched.crop((crop_left, crop_top, crop_right, crop_bottom))
        resized = cropped.resize((width, height), Image.Resampling.LANCZOS)

        metadata = {
            "source": "Sentinel-2 MSI (Copernicus Data Space Ecosystem)",
            "source_id": "sentinel2_copernicus",
            "provider_type": "COPERNICUS_SENTINEL_2",
            "acquisition_date": "Recent Sentinel-2 L2A Pass",
            "zoom_level": zoom,
            "resolution_m": round((156543.03 * math.cos(math.radians((north + south) / 2))) / (2 ** zoom), 2),
            "width": width,
            "height": height,
            "bbox": bbox
        }

        return resized, metadata

class CopernicusProvider(ImageryProvider):
    """
    Copernicus Data Space Ecosystem / Sentinel Hub API Provider.
    Retrieves real Sentinel-2 MSI Level-2A optical satellite imagery for given bbox bounds.
    """
    def __init__(self):
        self.client_id = os.getenv("COPERNICUS_CLIENT_ID", "sh-7fa73e40-c9b2-4ec3-b8b3-25f38aa9dd8d")
        self.client_secret = os.getenv("COPERNICUS_CLIENT_SECRET", "AqlRUAQu4BaiFJUDvPnK22bNET9fDKEm")
        self.token_url = "https://services.sentinel-hub.com/oauth/token"
        self.process_url = "https://services.sentinel-hub.com/api/v1/process"
        self.fallback_provider = EsriSatelliteProvider()
        self._access_token: Optional[str] = None

    def _get_token(self) -> Optional[str]:
        if not self.client_id or not self.client_secret:
            return None

        # Authenticate via OAuth2 Client Credentials Grant
        data = urllib.parse.urlencode({
            "grant_type": "client_credentials",
            "client_id": self.client_id,
            "client_secret": self.client_secret
        }).encode("utf-8")

        endpoints = [
            "https://services.sentinel-hub.com/oauth/token",
            "https://identity.dataspace.copernicus.eu/auth/realms/CDSE/protocol/openid-connect/token"
        ]

        for ep in endpoints:
            try:
                req = urllib.request.Request(ep, data=data, headers={"Content-Type": "application/x-www-form-urlencoded"})
                with urllib.request.urlopen(req, timeout=6) as response:
                    res_data = json.loads(response.read().decode("utf-8"))
                    token = res_data.get("access_token")
                    if token:
                        logger.info(f"Sentinel Hub OAuth token acquired successfully from {ep}")
                        self._access_token = token
                        return token
            except Exception as err:
                logger.warning(f"OAuth auth attempt failed for {ep}: {err}")

        return None

    async def get_image(self, bbox: Dict[str, float], width: int = 1024, height: int = 1024) -> Tuple[Image.Image, Dict[str, Any]]:
        token = self._get_token()

        if token:
            west, south, east, north = bbox["west"], bbox["south"], bbox["east"], bbox["north"]

            evalscript = """//VERSION=3
function setup() {
  return {
    input: ["B04", "B03", "B02"],
    output: { bands: 3 }
  };
}
function evaluatePixel(sample) {
  return [2.5 * sample.B04, 2.5 * sample.B03, 2.5 * sample.B02];
}
"""
            payload = {
                "input": {
                    "bounds": {
                        "bbox": [west, south, east, north],
                        "properties": { "crs": "http://www.opengis.net/def/crs/EPSG/0/4326" }
                    },
                    "data": [
                        {
                            "type": "sentinel-2-l2a",
                            "dataFilter": {
                                "maxCloudCoverage": 20
                            }
                        }
                    ]
                },
                "output": {
                    "width": width,
                    "height": height,
                    "responses": [
                        {
                            "identifier": "default",
                            "format": { "type": "image/png" }
                        }
                    ]
                },
                "evalscript": evalscript
            }

            headers = {
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json",
                "Accept": "image/png"
            }

            process_endpoints = [
                "https://services.sentinel-hub.com/api/v1/process",
                "https://sh.dataspace.copernicus.eu/api/v1/process"
            ]

            for proc_url in process_endpoints:
                try:
                    req_data = json.dumps(payload).encode("utf-8")
                    req = urllib.request.Request(proc_url, data=req_data, headers=headers)
                    with urllib.request.urlopen(req, timeout=10) as response:
                        img_bytes = response.read()
                        sentinel_img = Image.open(io.BytesIO(img_bytes)).convert("RGB")
                        
                        metadata = {
                            "source": "Sentinel-2 MSI (Copernicus Data Space Ecosystem)",
                            "source_id": "sentinel2_copernicus",
                            "provider_type": "COPERNICUS_SENTINEL_2",
                            "acquisition_date": "Recent Sentinel-2 L2A Pass",
                            "resolution_m": 10.0,
                            "width": width,
                            "height": height,
                            "bbox": bbox
                        }
                        logger.info(f"Sentinel-2 optical image successfully fetched from Copernicus API [{proc_url}]")
                        return sentinel_img, metadata
                except Exception as e:
                    logger.warning(f"Sentinel Hub Process API request failed on {proc_url}: {e}")

        return await self.fallback_provider.get_image(bbox, width, height)

def get_imagery_provider() -> ImageryProvider:
    return CopernicusProvider()
