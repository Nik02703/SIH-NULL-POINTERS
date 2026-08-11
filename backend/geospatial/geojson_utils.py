from typing import List, Dict, Any

def create_geojson_feature(feature_id: str, feature_class: str, confidence: float, coordinates: List[List[float]], area_m2: float, source: str = "Sentinel-2", acquisition_date: str = "2026-08-08") -> Dict[str, Any]:
    """
    Constructs a standard GeoJSON Feature object compliant with RFC 7946.
    """
    # Calculate centroid [lat, lon]
    lats = [c[1] for c in coordinates]
    lons = [c[0] for c in coordinates]
    centroid_lat = round(sum(lats) / len(lats), 5)
    centroid_lon = round(sum(lons) / len(lons), 5)

    return {
        "type": "Feature",
        "id": feature_id,
        "properties": {
            "id": feature_id,
            "class": feature_class,
            "confidence": round(confidence, 4),
            "confidence_pct": f"{round(confidence * 100, 1)}%",
            "area_m2": area_m2,
            "coordinates": [centroid_lat, centroid_lon],
            "source": source,
            "acquisition_date": acquisition_date,
            "model": "SegFormer-B2"
        },
        "geometry": {
            "type": "Polygon",
            "coordinates": [coordinates]
        }
    }
