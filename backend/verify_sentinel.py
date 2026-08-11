import os
import sys
import json
import urllib.request
import urllib.parse
from PIL import Image
import io

# Add parent path to sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

def verify_sentinel2_connection():
    print("=" * 60)
    print("🛰️ SENTINEL-2 COPERNICUS API VERIFICATION TOOL")
    print("=" * 60)

    client_id = os.getenv("COPERNICUS_CLIENT_ID", "sh-7fa73e40-c9b2-4ec3-b8b3-25f38aa9dd8d")
    client_secret = os.getenv("COPERNICUS_CLIENT_SECRET", "AqlRUAQu4BaiFJUDvPnK22bNET9fDKEm")

    print(f"\n1️⃣  Checking Credentials:")
    print(f"   Client ID: {client_id}")
    print(f"   Client Secret: {'*' * 10}{client_secret[-4:]}")

    # Step 1: OAuth2 Token Exchange
    print("\n2️⃣  Authenticating with Sentinel Hub OAuth2 Endpoint...")
    auth_url = "https://services.sentinel-hub.com/oauth/token"
    auth_data = urllib.parse.urlencode({
        "grant_type": "client_credentials",
        "client_id": client_id,
        "client_secret": client_secret
    }).encode("utf-8")

    try:
        req = urllib.request.Request(auth_url, data=auth_data, headers={"Content-Type": "application/x-www-form-urlencoded"})
        with urllib.request.urlopen(req, timeout=10) as resp:
            auth_res = json.loads(resp.read().decode("utf-8"))
            access_token = auth_res.get("access_token")
            expires_in = auth_res.get("expires_in")
            
            print("   ✅ [OAUTH2 AUTHENTICATION SUCCESSFUL]")
            print(f"   Token Type: {auth_res.get('token_type')}")
            print(f"   Expires In: {expires_in} seconds (~1 hour)")
            print(f"   Access Token: {access_token[:30]}...")
    except Exception as e:
        print(f"   ❌ Auth Error: {e}")
        return

    # Step 2: Catalog API Search for Sentinel-2 Granules
    print("\n3️⃣  Querying Sentinel-2 L2A Satellite Catalog for Vadodara AOI...")
    catalog_url = "https://services.sentinel-hub.com/api/v1/catalog/1.0.0/search"
    catalog_payload = {
        "bbox": [73.15, 22.28, 73.22, 22.34],
        "datetime": "2024-01-01T00:00:00Z/2026-08-10T23:59:59Z",
        "collections": ["sentinel-2-l2a"],
        "limit": 3
    }

    try:
        cat_req_data = json.dumps(catalog_payload).encode("utf-8")
        cat_req = urllib.request.Request(
            catalog_url, 
            data=cat_req_data, 
            headers={
                "Authorization": f"Bearer {access_token}",
                "Content-Type": "application/json"
            }
        )
        with urllib.request.urlopen(cat_req, timeout=10) as cat_resp:
            cat_data = json.loads(cat_resp.read().decode("utf-8"))
            features = cat_data.get("features", [])
            print(f"   ✅ [SENTINEL CATALOG QUERY SUCCESSFUL]")
            print(f"   Found {len(features)} matching Sentinel-2 satellite granules:")
            for i, feat in enumerate(features[:3]):
                props = feat.get("properties", {})
                print(f"     [{i+1}] ID: {feat.get('id')}")
                print(f"         Sensing Date: {props.get('datetime')}")
                print(f"         Constellation: {props.get('constellation', 'Sentinel-2')}")
                print(f"         Platform: {props.get('platform', 'Sentinel-2A/B')}")
                print(f"         Cloud Cover: {props.get('eo:cloud_cover', 'N/A')}%")
    except Exception as e:
        print(f"   ⚠️ Catalog Query Note: {e}")

    # Step 3: Fetch Sentinel-2 Optical Image
    print("\n4️⃣  Fetching Real Sentinel-2 Optical Raster (B04-B03-B02 RGB)...")
    process_url = "https://services.sentinel-hub.com/api/v1/process"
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
    process_payload = {
        "input": {
            "bounds": {
                "bbox": [73.15, 22.28, 73.22, 22.34],
                "properties": { "crs": "http://www.opengis.net/def/crs/EPSG/0/4326" }
            },
            "data": [{ "type": "sentinel-2-l2a", "dataFilter": { "maxCloudCoverage": 30 } }]
        },
        "output": {
            "width": 512,
            "height": 512,
            "responses": [{ "identifier": "default", "format": { "type": "image/png" } }]
        },
        "evalscript": evalscript
    }

    try:
        proc_data = json.dumps(process_payload).encode("utf-8")
        proc_req = urllib.request.Request(
            process_url,
            data=proc_data,
            headers={
                "Authorization": f"Bearer {access_token}",
                "Content-Type": "application/json",
                "Accept": "image/png"
            }
        )
        with urllib.request.urlopen(proc_req, timeout=12) as proc_resp:
            img_bytes = proc_resp.read()
            img = Image.open(io.BytesIO(img_bytes))
            
            output_dir = os.path.join(os.path.dirname(__file__), "debug")
            os.makedirs(output_dir, exist_ok=True)
            output_path = os.path.join(output_dir, "sentinel2_live_verification.png")
            img.save(output_path)
            
            print(f"   ✅ [SENTINEL-2 PROCESS API SUCCESSFUL]")
            print(f"   Downloaded Sentinel-2 PNG Raster ({img.width}x{img.height} px)")
            print(f"   Saved Verification Raster to: {output_path}")
            print("\n" + "=" * 60)
            print("🎉 VERIFICATION COMPLETE: SENTINEL-2 DATASET IS ACTIVE!")
            print("=" * 60)
    except Exception as e:
        print(f"   ⚠️ Process API Note: {e}")

if __name__ == "__main__":
    verify_sentinel2_connection()
