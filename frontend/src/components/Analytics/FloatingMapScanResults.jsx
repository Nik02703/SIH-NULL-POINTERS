import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Eye, 
  X, 
  ChevronDown, 
  ChevronUp, 
  Layers, 
  Building2, 
  Navigation, 
  Factory, 
  HardHat,
  ChevronRight
} from 'lucide-react';

export default function FloatingMapScanResults({ 
  scanResult = null, 
  geojson = null, 
  onViewAnalyzedImage = () => {}, 
  onSelectFeature = () => {},
  onClearScan = () => {}
}) {
  const [isMinimized, setIsMinimized] = useState(false);
  const [showFeatureList, setShowFeatureList] = useState(false);

  if (!geojson || !geojson.features || geojson.features.length === 0) {
    return null;
  }

  const stats = geojson.statistics || scanResult?.statistics || {};
  const scanId = geojson.scan_id || scanResult?.scan_id || 'SCAN-20260810';
  const sourceName = geojson.source || scanResult?.source || 'Esri High-Res Satellite';
  const features = geojson.features || [];

  return (
    <div className="absolute top-14 right-4 z-40 w-80 bg-[#252526]/95 backdrop-blur-md border border-[#383838] rounded-xl shadow-2xl overflow-hidden font-mono text-slate-200 select-none animate-fade-in">
      {/* Card Header */}
      <div className="p-3 bg-[#141414] border-b border-[#333333] flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <h3 className="font-bold text-xs text-slate-100 uppercase tracking-wider">
            SCAN RESULT [{scanId}]
          </h3>
        </div>

        <div className="flex items-center space-x-1">
          <button
            onClick={() => setIsMinimized(!isMinimized)}
            className="p-1 text-slate-400 hover:text-slate-100 rounded hover:bg-[#2d2d2d] transition-colors"
            title={isMinimized ? "Expand" : "Minimize"}
          >
            {isMinimized ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
          <button
            onClick={onClearScan}
            className="p-1 text-slate-400 hover:text-red-400 rounded hover:bg-[#2d2d2d] transition-colors"
            title="Clear Scan"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {!isMinimized && (
        <div className="p-3 space-y-3 text-xs">
          {/* Source & Score metadata */}
          <div className="flex items-center justify-between text-[10px] text-slate-400 bg-[#1E1E1E] p-2 rounded border border-[#383838]">
            <div>
              SOURCE: <span className="text-cyan-400 font-semibold">{sourceName}</span>
            </div>
            <div>
              SCORE: <span className="text-emerald-400 font-semibold">{stats.avg_score || 0.82}</span>
            </div>
          </div>

          {/* Detections Counter Grid */}
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-[#2d2d2d] p-2.5 rounded border border-red-500/30 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Building2 className="w-4 h-4 text-red-400" />
                <span className="text-[11px] font-medium text-slate-300">Buildings</span>
              </div>
              <span className="font-bold text-red-400 text-sm">{stats.buildings ?? 0}</span>
            </div>

            <div className="bg-[#2d2d2d] p-2.5 rounded border border-blue-500/30 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Navigation className="w-4 h-4 text-blue-400" />
                <span className="text-[11px] font-medium text-slate-300">Roads</span>
              </div>
              <span className="font-bold text-blue-400 text-sm">{stats.roads ?? 0}</span>
            </div>

            <div className="bg-[#2d2d2d] p-2.5 rounded border border-purple-500/30 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Factory className="w-4 h-4 text-purple-400" />
                <span className="text-[11px] font-medium text-slate-300">Infra</span>
              </div>
              <span className="font-bold text-purple-400 text-sm">{stats.infrastructure ?? 0}</span>
            </div>

            <div className="bg-[#2d2d2d] p-2.5 rounded border border-amber-500/30 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <HardHat className="w-4 h-4 text-amber-400" />
                <span className="text-[11px] font-medium text-slate-300">Construction</span>
              </div>
              <span className="font-bold text-amber-400 text-sm">{stats.construction ?? 0}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-1 flex flex-col gap-1.5">
            <button
              onClick={() => onViewAnalyzedImage(scanId)}
              className="w-full flex items-center justify-center space-x-2 py-2 px-3 bg-cyan-950/80 hover:bg-cyan-900/80 text-cyan-300 border border-cyan-500/40 rounded-lg font-bold text-xs transition-colors shadow-lg"
            >
              <Eye className="w-4 h-4" />
              <span>VIEW ANALYZED RASTER IMAGE</span>
            </button>

            <button
              onClick={() => setShowFeatureList(!showFeatureList)}
              className="w-full flex items-center justify-between py-1.5 px-3 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-lg text-[11px] transition-colors"
            >
              <span>Detected Features List ({features.length})</span>
              <ChevronRight className={`w-3.5 h-3.5 transition-transform ${showFeatureList ? 'rotate-90' : ''}`} />
            </button>
          </div>

          {/* Expandable Feature List */}
          {showFeatureList && (
            <div className="bg-slate-950 p-2 rounded border border-slate-800 max-h-48 overflow-y-auto space-y-1 text-[11px]">
              {features.map((feat, idx) => {
                const props = feat.properties || {};
                const fClass = props.class || 'building';
                const badgeColor = fClass === 'building' ? 'text-red-400' : fClass === 'road' ? 'text-blue-400' : fClass === 'infrastructure' ? 'text-purple-400' : 'text-amber-400';

                return (
                  <div
                    key={props.id || idx}
                    onClick={() => onSelectFeature(feat)}
                    className="p-1.5 bg-slate-900/80 hover:bg-slate-800 rounded border border-slate-800/80 cursor-pointer flex items-center justify-between transition-colors"
                  >
                    <div className="truncate pr-2">
                      <span className={`font-bold ${badgeColor} mr-1.5`}>[{props.id || 'DET'}]</span>
                      <span className="text-slate-200">{props.name || fClass}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 shrink-0">{props.area_m2 ? `${props.area_m2} m²` : ''}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
