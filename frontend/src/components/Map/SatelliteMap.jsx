import React, { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, GeoJSON, useMapEvents, Rectangle, Pane } from 'react-leaflet';
import L from 'leaflet';
import { LAYER_STYLES } from '../../utils/colors';

// Helper component to report viewport move, zoom, map click, and auto-zoom to scan results
function MapController({ onViewportChange, onMapClick, selectedFeature, aoiBounds, geojson }) {
  const map = useMapEvents({
    moveend: () => {
      const center = map.getCenter();
      const zoom = map.getZoom();
      onViewportChange(center.lat, center.lng, zoom);
    },
    zoomend: () => {
      const center = map.getCenter();
      const zoom = map.getZoom();
      onViewportChange(center.lat, center.lng, zoom);
    },
    click: (e) => {
      if (onMapClick) {
        onMapClick(e.latlng.lat, e.latlng.lng);
      }
    }
  });

  // Automatically fly to & zoom into scanned area when scan results arrive
  useEffect(() => {
    if (geojson && geojson.features && geojson.features.length > 0 && map && aoiBounds) {
      try {
        map.fitBounds(aoiBounds, { maxZoom: 16, padding: [30, 30], animate: true });
      } catch (err) {
        // Fallback
      }
    }
  }, [geojson, aoiBounds, map]);

  // Pan to selected detection when clicked from sidebar / list
  useEffect(() => {
    if (selectedFeature && selectedFeature.properties?.coordinates && map) {
      const [lat, lon] = selectedFeature.properties.coordinates;
      map.flyTo([lat, lon], 16, { duration: 1.2 });
    }
  }, [selectedFeature, map]);

  return null;
}

export default function SatelliteMap({ 
  center = [22.3072, 73.1812], 
  zoom = 14, 
  aoiBounds = null,
  geojson = null, 
  activeLayers = {}, 
  selectedFeature = null,
  onSelectFeature = () => {},
  onViewportChange = () => {},
  onMapClick = () => {}
}) {
  const geojsonRef = useRef(null);

  // Esri World Imagery Satellite Tiles
  const satelliteTileUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
  // Transparent Label overlay
  const labelTileUrl = 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}{r}.png';

  const getStyleForFeature = (feature) => {
    const fClass = feature.properties?.class || 'building';
    const style = LAYER_STYLES[fClass] || LAYER_STYLES.building;
    const isSelected = selectedFeature && selectedFeature.properties?.id === feature.properties?.id;

    return {
      color: isSelected ? '#ffffff' : (style.color || '#ef4444'),
      fillColor: isSelected ? '#ffffff' : (style.fillColor || style.color || '#ef4444'),
      fillOpacity: isSelected ? 0.90 : 0.75,
      weight: isSelected ? 4.5 : 3.5,
      dashArray: style.dashArray,
    };
  };

  const onEachFeature = (feature, layer) => {
    const props = feature.properties || {};
    const fClass = props.class || 'building';
    const style = LAYER_STYLES[fClass] || LAYER_STYLES.building;

    // Force layer to front of pane
    if (layer.bringToFront) {
      setTimeout(() => {
        try { layer.bringToFront(); } catch (e) {}
      }, 20);
    }

    layer.bindTooltip(
      `<div class="gis-tooltip">
        <strong>${props.id || 'DET'}</strong>: ${props.name || style.name} (Score: ${props.score || props.confidence || 0.85})
      </div>`,
      { sticky: true, className: 'gis-tooltip-wrapper' }
    );

    layer.on({
      click: (e) => {
        L.DomEvent.stopPropagation(e);
        onSelectFeature(feature);
      },
      mouseover: (e) => {
        const l = e.target;
        l.setStyle({
          fillOpacity: 0.95,
          weight: 5,
          color: '#ffffff'
        });
      },
      mouseout: (e) => {
        if (geojsonRef.current) {
          geojsonRef.current.resetStyle(e.target);
        }
      }
    });
  };

  // Filter features based on active checkbox layers
  const filteredGeoJSON = geojson && geojson.features ? {
    ...geojson,
    features: geojson.features.filter(f => {
      const fClass = f.properties?.class;
      return activeLayers[fClass] !== false;
    })
  } : null;

  // Fallback default AOI Bounds if not provided
  const currentBBox = aoiBounds || [
    [center[0] - 0.009, center[1] - 0.011],
    [center[0] + 0.009, center[1] + 0.011]
  ];

  return (
    <div style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, width: '100%', height: '100%', overflow: 'hidden' }}>
      <MapContainer
        center={center}
        zoom={zoom}
        zoomControl={false}
        style={{ height: '100%', width: '100%', minHeight: '100%', position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }}
        className="w-full h-full"
      >
        {/* Esri High Resolution Satellite Tile Layer */}
        <TileLayer
          url={satelliteTileUrl}
          attribution='&copy; <a href="https://www.esri.com">Esri</a>, Maxar, Earthstar Geographics'
          maxZoom={19}
        />

        {/* Labels Overlay */}
        <TileLayer
          url={labelTileUrl}
          maxZoom={19}
          opacity={0.7}
        />

        {/* Monitored AOI Bounding Box (Interactive) */}
        <Rectangle
          bounds={currentBBox}
          pathOptions={{
            color: '#06b6d4',
            weight: 3,
            dashArray: '6, 6',
            fillColor: '#06b6d4',
            fillOpacity: 0.05
          }}
        />

        {/* Custom Dedicated Top Z-Index Pane for GeoJSON Detections (Z-Index 650) */}
        <Pane name="detectionsPane" style={{ zIndex: 650 }}>
          {filteredGeoJSON && (
            <GeoJSON
              key={JSON.stringify(filteredGeoJSON) + (selectedFeature?.properties?.id || '')}
              ref={geojsonRef}
              data={filteredGeoJSON}
              style={getStyleForFeature}
              onEachFeature={onEachFeature}
            />
          )}
        </Pane>

        <MapController 
          onViewportChange={onViewportChange}
          onMapClick={onMapClick}
          selectedFeature={selectedFeature}
          aoiBounds={currentBBox}
          geojson={filteredGeoJSON}
        />
      </MapContainer>
    </div>
  );
}
