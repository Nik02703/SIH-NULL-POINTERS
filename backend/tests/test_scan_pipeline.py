import sys
import os
import asyncio

# Ensure parent path in sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from backend.services.imagery_provider import EsriSatelliteProvider
from backend.detection.baseline_detector import BaselineDetector
from backend.geospatial.georeferencing import convert_pixel_features_to_geojson

async def run_pipeline_test():
    provider = EsriSatelliteProvider()
    detector = BaselineDetector()

    # BBox A: Dense Urban Area
    bbox_A = {"west": 73.1700, "south": 22.2980, "east": 73.1920, "north": 22.3160}
    # BBox B: Rural / Agricultural Area
    bbox_B = {"west": 73.0200, "south": 22.1500, "east": 73.0420, "north": 22.1680}

    print("Retrieving satellite imagery for Urban BBox A...")
    img_A, meta_A = await provider.get_image(bbox_A, width=512, height=512)
    
    print("Retrieving satellite imagery for Rural BBox B...")
    img_B, meta_B = await provider.get_image(bbox_B, width=512, height=512)

    # 1. Verify images retrieved for different bboxes are distinct
    assert img_A.tobytes() != img_B.tobytes(), "ERROR: Imagery retrieved for bbox A and bbox B must be different!"

    # Run computer vision baseline detector on both images
    features_A = detector.predict(img_A, meta_A)
    features_B = detector.predict(img_B, meta_B)

    geojson_A = convert_pixel_features_to_geojson(features_A, bbox_A, 512, 512, "SCAN-TEST-A", meta_A["source"], "2026-08-10")
    geojson_B = convert_pixel_features_to_geojson(features_B, bbox_B, 512, 512, "SCAN-TEST-B", meta_B["source"], "2026-08-10")

    # 2. Verify polygon geometries for Scan A lie within bbox A bounds
    for feat in geojson_A["features"]:
        coords = feat["geometry"]["coordinates"][0]
        for pt in coords:
            lon, lat = pt[0], pt[1]
            assert bbox_A["west"] - 0.005 <= lon <= bbox_A["east"] + 0.005
            assert bbox_A["south"] - 0.005 <= lat <= bbox_A["north"] + 0.005

    # 3. Verify polygon geometries for Scan B lie within bbox B bounds
    for feat in geojson_B["features"]:
        coords = feat["geometry"]["coordinates"][0]
        for pt in coords:
            lon, lat = pt[0], pt[1]
            assert bbox_B["west"] - 0.005 <= lon <= bbox_B["east"] + 0.005
            assert bbox_B["south"] - 0.005 <= lat <= bbox_B["north"] + 0.005

    print(f"\n✅ [TEST SUCCESSFUL]")
    print(f"   Urban BBox A Detections: {len(geojson_A['features'])} features")
    print(f"   Rural BBox B Detections: {len(geojson_B['features'])} features")
    print(f"   Image Hash A != Image Hash B: TRUE")

if __name__ == "__main__":
    asyncio.run(run_pipeline_test())
