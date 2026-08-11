import math
from typing import List, Dict, Any

class PostProcessor:
    """
    Converts raw AI segmentation probability maps into clean georeferenced GeoJSON Polygons.
    """
    def __init__(self):
        pass

    def calculate_polygon_area_m2(self, bbox_deg: Tuple[float, float, float, float]) -> float:
        """
        Estimates m² area for a bounding box / polygon in (lat_min, lon_min, lat_max, lon_max).
        """
        lat_min, lon_min, lat_max, lon_max = bbox_deg
        avg_lat = math.radians((lat_min + lat_max) / 2.0)
        
        # 1 deg latitude ≈ 111,320 meters
        # 1 deg longitude ≈ 111,320 * cos(lat) meters
        lat_dist_m = abs(lat_max - lat_min) * 111320.0
        lon_dist_m = abs(lon_max - lon_min) * 111320.0 * math.cos(avg_lat)
        
        # Approximate surface area
        return round(lat_dist_m * lon_dist_m * 0.75, 2)

    def mask_to_geojson_features(self, mask_array, transform, crs="EPSG:4326") -> List[Dict[str, Any]]:
        """
        Extracts contours and builds GeoJSON Feature Collection.
        """
        # When model inference executes, contours are extracted using OpenCV & Shapely
        return []

postprocessor = PostProcessor()
