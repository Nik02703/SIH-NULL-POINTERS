import React, { useState, useEffect } from 'react';
import Navbar from '../components/Layout/Navbar';
import LeftSidebar from '../components/Sidebar/LeftSidebar';
import SatelliteMap from '../components/Map/SatelliteMap';
import MapHUD from '../components/Layout/MapHUD';
import RightAnalyticsPanel from '../components/Analytics/RightAnalyticsPanel';
import FloatingMapScanResults from '../components/Analytics/FloatingMapScanResults';
import DetectionPopup from '../components/Map/DetectionPopup';
import ScanProgressModal from '../components/ScanProgress/ScanProgressModal';
import ImageUploadModal from '../components/Upload/ImageUploadModal';
import ViewAnalyzedImageModal from '../components/Upload/ViewAnalyzedImageModal';
import { api } from '../services/api';

export default function Monitor() {
  const [activeLayers, setActiveLayers] = useState({
    building: true,
    road: true,
    infrastructure: true,
    construction: true,
    vegetation: false,
    water: false,
  });

  const [mapCenter, setMapCenter] = useState([22.3072, 73.1812]);
  const [mapZoom, setMapZoom] = useState(14);
  const [satelliteInfo, setSatelliteInfo] = useState(null);
  const [detectionsGeoJSON, setDetectionsGeoJSON] = useState(null);
  const [selectedFeature, setSelectedFeature] = useState(null);

  // Dynamic AOI state
  const [aoiBounds, setAoiBounds] = useState([
    [22.2980, 73.1700],
    [22.3160, 73.1920]
  ]);
  const [aoiCoords, setAoiCoords] = useState({
    lat: 22.3072,
    lon: 73.1812,
    areaKm2: 12.8
  });

  const [isScanning, setIsScanning] = useState(false);
  const [isScanModalOpen, setIsScanModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(true);

  const [scanResult, setScanResult] = useState(null);
  const [scanError, setScanError] = useState(null);
  const [viewDebugScanId, setViewDebugScanId] = useState(null);
  const [isDemoMode, setIsDemoMode] = useState(false);

  const [selectedAOI, setSelectedAOI] = useState('vadodara');
  const [dataSource, setDataSource] = useState('sentinel2');

  // Initial load of satellite status
  useEffect(() => {
    async function loadInitialData() {
      try {
        const health = await api.getHealth();
        setIsDemoMode(health?.demo_mode || false);

        const satStatus = await api.getSatelliteStatus();
        setSatelliteInfo(satStatus);
      } catch (err) {
        console.warn('Backend API connection warning:', err);
      }
    }
    loadInitialData();
  }, []);

  const handleToggleLayer = (layerKey) => {
    setActiveLayers((prev) => ({
      ...prev,
      [layerKey]: !prev[layerKey],
    }));
  };

  const handleViewportChange = (lat, lon, zoom) => {
    setMapCenter([lat, lon]);
    setMapZoom(zoom);
  };

  // Interactive Map Click: Repositions AOI bounding box to clicked lat/lon
  const handleMapClick = (lat, lon) => {
    const deltaLat = 0.009;
    const deltaLon = 0.011;
    setAoiBounds([
      [lat - deltaLat, lon - deltaLon],
      [lat + deltaLat, lon + deltaLon]
    ]);
    setAoiCoords({
      lat,
      lon,
      areaKm2: 12.8
    });
    setSelectedAOI('custom');
  };

  const handleSelectAOI = (aoiKey) => {
    setSelectedAOI(aoiKey);
    let lat = 22.3072;
    let lon = 73.1812;

    if (aoiKey === 'vadodara') {
      lat = 22.3072;
      lon = 73.1812;
    } else if (aoiKey === 'gift_city') {
      lat = 23.1610;
      lon = 72.6820;
    } else if (aoiKey === 'mundra') {
      lat = 22.8400;
      lon = 69.7000;
    }

    setMapCenter([lat, lon]);
    handleMapClick(lat, lon);
  };

  const handleSearchLocation = async (query) => {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`);
      const data = await res.json();
      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lon = parseFloat(data[0].lon);
        setMapCenter([lat, lon]);
        handleMapClick(lat, lon);
      }
    } catch (err) {
      console.error('Geocoding search failed:', err);
    }
  };

  const handleStartScan = async () => {
    // 1. Clear previous scan detections from map
    setDetectionsGeoJSON(null);
    setScanResult(null);
    setScanError(null);
    setSelectedFeature(null);

    setIsScanModalOpen(true);
    setIsScanning(true);

    const bbox = {
      west: Math.min(aoiBounds[0][1], aoiBounds[1][1]),
      south: Math.min(aoiBounds[0][0], aoiBounds[1][0]),
      east: Math.max(aoiBounds[0][1], aoiBounds[1][1]),
      north: Math.max(aoiBounds[0][0], aoiBounds[1][0])
    };

    const activeClasses = Object.keys(activeLayers).filter((k) => activeLayers[k]);

    try {
      const res = await api.analyzeArea(bbox, activeClasses);
      setScanResult(res);
      if (res.detections) {
        setDetectionsGeoJSON(res.detections);
      }
    } catch (err) {
      const errorMsg = err.response?.data?.detail || err.message || "Failed to analyze selected satellite area";
      setScanError(errorMsg);
      console.error("Scan error:", err);
    } finally {
      setIsScanning(false);
    }
  };

  const handleScanComplete = () => {
    setIsScanning(false);
  };

  const handleAnalyzeUploadedImage = async (metadata) => {
    handleStartScan();
  };

  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', backgroundColor: '#1E1E1E' }}>
      {/* Top Navigation Bar */}
      <Navbar
        onOpenUpload={() => setIsUploadModalOpen(true)}
        satelliteStatus={satelliteInfo}
      />

      {/* Main Full-Screen GIS Monitor Workspace */}
      <div style={{ flex: 1, display: 'flex', position: 'relative', width: '100%', height: 'calc(100vh - 56px)', overflow: 'hidden' }}>
        {/* Left Control Sidebar */}
        <LeftSidebar
          activeLayers={activeLayers}
          onToggleLayer={handleToggleLayer}
          onStartScan={handleStartScan}
          isScanning={isScanning}
          selectedAOI={selectedAOI}
          onSelectAOI={handleSelectAOI}
          dataSource={dataSource}
          onChangeDataSource={setDataSource}
          aoiCoords={aoiCoords}
          onSearchLocation={handleSearchLocation}
        />

        {/* Central Map Canvas */}
        <main style={{ flex: 1, position: 'relative', width: '100%', height: '100%', minWidth: 0, minHeight: 0 }}>
          <SatelliteMap
            center={mapCenter}
            zoom={mapZoom}
            aoiBounds={aoiBounds}
            geojson={detectionsGeoJSON}
            activeLayers={activeLayers}
            selectedFeature={selectedFeature}
            onSelectFeature={(feat) => setSelectedFeature(feat)}
            onViewportChange={handleViewportChange}
            onMapClick={handleMapClick}
          />

          {/* DEMO DATA Banner Badge when DEMO_MODE=true */}
          {isDemoMode && (
            <div className="absolute top-3 left-3 z-30 bg-amber-500/90 text-slate-950 px-2.5 py-1 rounded font-mono font-bold text-[10px] uppercase tracking-wider shadow-lg">
              DEMO DATA ENABLED
            </div>
          )}

          {/* Floating Scan Result Summary Card directly ON TOP OF MAP CANVAS (Z-Index 40) */}
          <FloatingMapScanResults
            scanResult={scanResult}
            geojson={detectionsGeoJSON}
            onViewAnalyzedImage={(id) => setViewDebugScanId(id)}
            onSelectFeature={(feat) => setSelectedFeature(feat)}
            onClearScan={() => setDetectionsGeoJSON(null)}
          />

          {/* Map Tactical HUD Overlay */}
          <MapHUD
            lat={aoiCoords.lat}
            lon={aoiCoords.lon}
            zoom={mapZoom}
            satelliteInfo={satelliteInfo}
            onStartScan={handleStartScan}
            isScanning={isScanning}
          />

          {/* Feature Popup Drawer */}
          {selectedFeature && (
            <div className="absolute top-4 right-4 z-50 animate-fade-in">
              <DetectionPopup
                feature={selectedFeature}
                onClose={() => setSelectedFeature(null)}
              />
            </div>
          )}
        </main>

        {/* Collapsible Right Analytics Panel */}
        <RightAnalyticsPanel
          isOpen={isAnalyticsOpen}
          onToggle={() => setIsAnalyticsOpen(!isAnalyticsOpen)}
          statistics={detectionsGeoJSON?.statistics}
          detections={detectionsGeoJSON?.features || []}
          onSelectFeature={(feat) => setSelectedFeature(feat)}
        />
      </div>

      {/* Real Location-Dependent Scanning Progress Modal */}
      <ScanProgressModal
        isOpen={isScanModalOpen}
        onClose={() => setIsScanModalOpen(false)}
        onComplete={handleScanComplete}
        scanResult={scanResult}
        scanError={scanError}
        onViewAnalyzedImage={(id) => setViewDebugScanId(id)}
      />

      {/* GeoTIFF Raster Upload Modal */}
      <ImageUploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onAnalyzeUploadedImage={handleAnalyzeUploadedImage}
      />

      {/* Development Debug Analyzed Satellite Image Lightbox */}
      <ViewAnalyzedImageModal
        isOpen={!!viewDebugScanId}
        onClose={() => setViewDebugScanId(null)}
        scanId={viewDebugScanId}
      />
    </div>
  );
}
