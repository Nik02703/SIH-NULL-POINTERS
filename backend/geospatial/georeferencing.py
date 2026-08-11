import math
from typing import List, Tuple, Dict, Any

def pixel_to_geo(x: float, y: float, bbox: Dict[str, float], width: int, height: int) -> Tuple[float, float]:
    """
    Converts raster pixel coordinates (x, y) into WGS84 geographic [longitude, latitude].
    
    west: Minimum Longitude (Left)
    south: Minimum Latitude (Bottom)
    east: Maximum Longitude (Right)
    north: Maximum Latitude (Top)
    """
    west = bbox["west"]
    south = bbox["south"]
    east = bbox["east"]
    north = bbox["north"]

    lon = west + (x / float(width)) * (east - west)
    lat = north - (y / float(height)) * (north - south)

    return (round(lon, 6), round(lat, 6))

def convert_pixel_features_to_geojson(
    pixel_features: List[Dict[str, Any]], 
    bbox: Dict[str, float], 
    width: int, 
    height: int,
    scan_id: str,
    source: str,
    acquisition_date: str
) -> Dict[str, Any]:
    """
    Translates pixel-space detection contours into RFC 7946 GeoJSON FeatureCollection.
    """
    geojson_features = []

    for item in pixel_features:
        pixel_poly = item["pixel_polygon"]
        
        geo_poly = []
        for pt in pixel_poly:
            lon, lat = pixel_to_geo(pt[0], pt[1], bbox, width, height)
            geo_poly.append([lon, lat])

        # Ensure ring is closed
        if geo_poly[0] != geo_poly[-1]:
            geo_poly.append(geo_poly[0])

        # Calculate centroid lat/lon
        lats = [pt[1] for pt in geo_poly]
        lons = [pt[0] for pt in geo_poly]
        centroid_lat = round(sum(lats) / len(lats), 5)
        centroid_lon = round(sum(lons) / len(lons), 5)

        # Estimate m² surface area
        avg_lat = math.radians((bbox["south"] + bbox["north"]) / 2.0)
        lat_dist_m = abs(bbox["north"] - bbox["south"]) * 111320.0
        lon_dist_m = abs(bbox["east"] - bbox["west"]) * 111320.0 * math.cos(avg_lat)
        pixel_area_m2 = (item.get("area_px", 100) / float(width * height)) * (lat_dist_m * lon_dist_m)

        geojson_features.append({
            "type": "Feature",
            "id": item["id"],
            "properties": {
                "id": item["id"],
                "scan_id": scan_id,
                "class": item["class"],
                "name": item["class_name"],
                "detector": item["detector"],
                "score": item["score"],
                "area_m2": round(pixel_area_m2, 1),
                "coordinates": [centroid_lat, centroid_lon],
                "source": source,
                "acquisition_date": acquisition_date
            },
            "geometry": {
                "type": "Polygon",
                "coordinates": [geo_poly]
            }
        })

    # Calculate statistics
    buildings = sum(1 for f in geojson_features if f["properties"]["class"] == "building")
    roads = sum(1 for f in geojson_features if f["properties"]["class"] == "road")
    infra = sum(1 for f in geojson_features if f["properties"]["class"] == "infrastructure")
    construction = sum(1 for f in geojson_features if f["properties"]["class"] == "construction")

    scores = [f["properties"]["score"] for f in geojson_features]
    avg_score = round(sum(scores) / len(scores), 2) if scores else 0.0

    return {
        "scan_id": scan_id,
        "bbox": bbox,
        "source": source,
        "acquisition_date": acquisition_date,
        "statistics": {
            "total": len(geojson_features),
            "buildings": buildings,
            "roads": roads,
            "infrastructure": infra,
            "construction": construction,
            "avg_score": avg_score
        },
        "type": "FeatureCollection",
        "features": geojson_features
    }
