# TerraScan AI — Anthropogenic Activity Detection System (SIH Prototype)

**TerraScan AI** is a modern geospatial intelligence and near-real-time satellite monitoring platform designed for automated detection of human-made (anthropogenic) structures from high-resolution satellite imagery.

Developed for Smart India Hackathon (SIH), TerraScan AI ingests multi-spectral satellite imagery (Sentinel-2, LISS-IV, uploaded GeoTIFFs), slices large rasters into processing tile grids, executes deep learning segmentation (SegFormer / U-Net / DeepLabV3+), and outputs georeferenced GeoJSON vector masks rendered directly over an interactive GIS dark map HUD.

---

## Key Features

- **Automated Satellite Ingestion Pipeline**: Ingests Sentinel-2 Level-2A imagery or uploaded multi-band GeoTIFF rasters.
- **Georeferenced Human-Made Feature Detection**: Automatically segments & highlights:
  - **Buildings / Built-Up Areas** (`Class 1` — Red Overlay)
  - **Roads / Mobility Networks** (`Class 2` — Blue Overlay)
  - **Large Infrastructure / Industrial** (`Class 3` — Purple Overlay)
  - **Construction / Bare Developed Land** (`Class 4` — Amber Overlay)
- **Interactive Dark GIS Tactical Dashboard**: Built with Leaflet, Esri Satellite tiles, Map HUD coordinate readouts, detection tooltips, and detailed feature popup drawers.
- **Believable 9-Step Scanning Experience**: Real-time tile grid progress visualization (0% → 100%), processing log, tile count breakdown, and spatial stats summary.
- **GeoTIFF Raster Upload & Inspection**: Reads CRS (e.g. `EPSG:32643`), spatial bounds, resolution (m/px), pixel dimensions, and band counts using `rasterio`.
- **Modular PyTorch ML Architecture**: Pluggable inference engine supporting `DEMO_MODE=true` (high-fidelity spatial demo data for hackathon presentation) and `DEMO_MODE=false` (PyTorch `.pth` checkpoint inference).
- **Spatial Analytics Dashboard**: Recharts-driven metrics for land cover distribution, feature counts, and temporal acquisition trends.

---

## System Architecture

```
                               ┌──────────────────────────────────────────────┐
                               │       SATELLITE DATA INGESTION ENGINE        │
                               │ Sentinel-2 MSI / LISS-IV / GeoTIFF Upload    │
                               └──────────────────────┬───────────────────────┘
                                                      │
                                                      ▼
                               ┌──────────────────────────────────────────────┐
                               │         GEOSPATIAL PREPROCESSING             │
                               │  - Raster Band Extraction & Normalization    │
                               │  - Scene Classification Cloud Masking        │
                               │  - 512×512 Tile Slicing Grid                 │
                               └──────────────────────┬───────────────────────┘
                                                      │
                                                      ▼
                               ┌──────────────────────────────────────────────┐
                               │           AI SEGMENTATION MODEL              │
                               │  - SegFormer-B2 / U-Net PyTorch Model        │
                               │  - Anthropogenic Mask Probability Logits     │
                               └──────────────────────┬───────────────────────┘
                                                      │
                                                      ▼
                               ┌──────────────────────────────────────────────┐
                               │           POST-PROCESSING ENGINE             │
                               │  - Contour Polygonization (OpenCV/Shapely)   │
                               │  - Georeferencing to WGS84 EPSG:4326 GeoJSON │
                               └──────────────────────┬───────────────────────┘
                                                      │
                                                      ▼
                               ┌──────────────────────────────────────────────┐
                               │       INTERACTIVE GIS MAP DASHBOARD          │
                               │  Leaflet Overlay, HUD Info, Popup & Analytics│
                               └──────────────────────────────────────────────┘
```

---

## Directory Structure

```
terrascan-ai/
├── frontend/                     # React 18 + Vite GIS Web Application
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout/           # Navbar, MapHUD
│   │   │   ├── Map/              # SatelliteMap, DetectionPopup
│   │   │   ├── Sidebar/          # LeftSidebar
│   │   │   ├── Analytics/        # RightAnalyticsPanel
│   │   │   ├── ScanProgress/     # 9-Step ScanProgressModal
│   │   │   └── Upload/           # ImageUploadModal (GeoTIFF)
│   │   ├── pages/                # Monitor.jsx, Detections.jsx, Areas.jsx, Analytics.jsx
│   │   ├── services/             # api.js Client
│   │   ├── utils/                # colors.js, geojson.js
│   │   ├── App.jsx               # React Router
│   │   └── main.jsx
│   ├── index.html
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── backend/                      # Python FastAPI Geospatial & ML Backend
│   ├── main.py                   # FastAPI Application Entry
│   ├── config.py                 # App Settings & DEMO_MODE Configuration
│   ├── requirements.txt          # Python Dependencies
│   ├── api/routes/               # Health, Analyze, Upload, Detections, AOI, Satellite
│   ├── ml/                       # Pluggable PyTorch ML Pipeline
│   │   ├── classes.py            # Conceptual Class Definitions (0..6)
│   │   ├── model_loader.py       # PyTorch Model Weight Loader & DEMO_MODE Fallback
│   │   ├── preprocessing.py      # Band Normalization & Tile Grid Slicer
│   │   ├── inference.py          # Tensor Inference Execution
│   │   └── postprocessing.py     # Raster-to-GeoJSON Contour Polygonizer
│   ├── geospatial/               # Rasterio GeoTIFF Inspection & Tiling
│   │   ├── raster.py             # GeoTIFF CRS, Bounds, Transform Extractor
│   │   ├── geojson_utils.py      # Feature Generator & Centroid Calculator
│   │   └── tiling.py             # Spatial Grid Generator
│   ├── services/                 # Copernicus Satellite Data Service Abstraction
│   ├── demo/                     # Demo GeoJSON Detections for Vadodara AOI
│   ├── models/                   # Location for Trained PyTorch .pth Models
│   └── uploads/                  # Temporary GeoTIFF Upload Storage
└── README.md
```

---

## Quickstart Guide

### 1. Prerequisites
- **Node.js**: v18+ & `npm`
- **Python**: v3.10+ & `pip`

### 2. Backend Setup
```bash
# Navigate to project root
cd /Users/nikhilsoni/Documents/sih/backend

# Create virtual environment (optional but recommended)
python3 -m venv venv
source venv/bin/activate

# Install requirements
pip install -r requirements.txt

# Start FastAPI server (runs on http://localhost:8000)
python3 -m uvicorn backend.main:app --port 8000 --reload
```

### 3. Frontend Setup
```bash
# Navigate to frontend directory
cd /Users/nikhilsoni/Documents/sih/frontend

# Install node packages
npm install

# Launch Vite React Development Server (runs on http://localhost:3000)
npm run dev
```

---

## How Demo Mode Works & Inserting Trained ML Models

For hackathon presentation and offline testing, **TerraScan AI** defaults to `DEMO_MODE=True`.

### Switching to a Real PyTorch Segmentation Model:
1. Train your satellite segmentation model (SegFormer, U-Net, or DeepLabV3+) on datasets such as SpaceNet, Inria Aerial, or Sentinel-2.
2. Save your trained PyTorch model weights to:
   ```bash
   backend/models/segformer_satellite.pth
   ```
3. Update environment configuration in `backend/config.py` or `.env`:
   ```env
   DEMO_MODE=false
   MODEL_PATH=backend/models/segformer_satellite.pth
   ```
4. Restart the backend. `backend/ml/model_loader.py` will automatically load your `.pth` model onto GPU/CPU, slice incoming rasters into 512×512 tiles, evaluate tensor probability logits, and convert the resulting masks into georeferenced GeoJSON features—**without needing any frontend code modifications.**

---

## Copernicus Sentinel-2 Data Space Integration

TerraScan AI includes a service abstraction in `backend/services/satellite_service.py` prepared for direct integration with the **Copernicus Data Space Ecosystem (CDSE) OData API**.

When live Copernicus API credentials are present:
1. `search_images(lat, lon)` queries CDSE catalog for recent Sentinel-2 Level-2A products (`S2MSI2A`).
2. `download_aoi()` crops requested bounding boxes directly from cloud Sentinel SAFE granules.
3. The AI pipeline processes the cropped bands and automatically updates the active dashboard.

---

## Future Secondary Extension: Change Detection Architecture

While **TerraScan AI** prioritizes single-date automated anthropogenic feature extraction, the system is architected to support temporal change detection:

```
    [ Past Satellite Mask T1 ]      [ Present Satellite Mask T2 ]
                 │                               │
                 └───────────────┬───────────────┘
                                 │
                                 ▼
                    [ GeoJSON Mask Difference ]
                                 │
                                 ▼
             [ Highlighted New Human Activity Alert ]
```
When a new satellite image pass arrives over a monitored AOI, T2 detection polygons are spatially intersected with T1 polygons to identify newly constructed buildings, expanded roads, or cleared development sites.

---

## License & Credits

Developed for **Smart India Hackathon (SIH)**. Powered by React, Vite, Leaflet, FastAPI, rasterio, and PyTorch.
