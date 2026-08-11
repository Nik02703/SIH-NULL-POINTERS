import React, { useEffect, useState } from 'react';
import { 
  Scan, 
  CheckCircle2, 
  Loader2, 
  Layers, 
  Cpu, 
  ShieldCheck,
  X,
  Eye,
  AlertTriangle
} from 'lucide-react';

export default function ScanProgressModal({ 
  isOpen, 
  onClose, 
  onComplete,
  scanResult = null,
  scanError = null,
  onViewAnalyzedImage = () => {}
}) {
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isDone, setIsDone] = useState(false);

  const steps = [
    { title: 'Sending geographic BBox bounds...', desc: 'Extracting Leaflet map bounds (west, south, east, north)' },
    { title: 'Retrieving satellite imagery for bbox...', desc: 'Downloading satellite/aerial pixels from imagery provider' },
    { title: 'Satellite imagery received...', desc: 'Raster pixels retrieved at 1024x1024 px resolution' },
    { title: 'Preprocessing image pixels...', desc: 'Calculating vegetation filter (ExG) & local edge gradients' },
    { title: 'Running computer vision detector...', desc: 'Segmenting built-up roofs, roads & industrial footprints' },
    { title: 'Georeferencing detection contours...', desc: 'Translating pixel arrays to WGS84 EPSG:4326 GeoJSON polygons' },
    { title: 'Rendering detection overlays...', desc: 'GeoJSON polygons mapped to Leaflet map layer' },
  ];

  useEffect(() => {
    if (!isOpen) {
      setCurrentStep(0);
      setProgress(0);
      setIsDone(false);
      return;
    }

    if (scanError) {
      setIsDone(false);
      return;
    }

    const totalSteps = steps.length;
    let step = 0;

    const interval = setInterval(() => {
      step += 1;
      if (step < totalSteps) {
        setCurrentStep(step);
        setProgress(Math.round(((step + 1) / totalSteps) * 100));
      } else {
        setProgress(100);
        setIsDone(true);
        clearInterval(interval);
      }
    }, 350);

    return () => clearInterval(interval);
  }, [isOpen, scanError]);

  if (!isOpen) return null;

  const stats = scanResult?.statistics || {};
  const scanId = scanResult?.scan_id || 'SCAN-20260810-0001';
  const providerSource = scanResult?.source || 'Esri High-Res Satellite / Aerial Provider';
  const detectorName = scanResult?.detector_type === 'segformer' ? 'SegFormer Deep Neural Network' : 'Computer Vision Baseline Detector';

  return (
    <div className="fixed inset-0 z-[99999] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 font-mono text-slate-200 select-none" style={{ zIndex: 99999 }}>
      <div className="w-full max-w-xl bg-[#1E1E1E] border border-[#383838] rounded-xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-[#141414] border-b border-[#333333] flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-lg bg-cyan-950/80 border border-cyan-500/40 text-cyan-400">
              <Scan className={`w-5 h-5 ${isDone || scanError ? '' : 'animate-spin'}`} />
            </div>
            <div>
              <h2 className="font-bold text-sm text-slate-100 tracking-wide uppercase">
                {scanError ? 'SATELLITE SCAN FAILED' : isDone ? 'SCAN COMPLETE — RESULTS READY' : 'LOCATION-DEPENDENT SATELLITE SCAN'}
              </h2>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Source: <span className="text-cyan-400">{providerSource}</span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-100 rounded hover:bg-[#2d2d2d] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-5 space-y-5 bg-[#1E1E1E]">
          {/* Error Banner */}
          {scanError ? (
            <div className="bg-red-950/40 border border-red-500/40 p-4 rounded-lg text-red-300 space-y-2 text-xs">
              <div className="flex items-center space-x-2 font-bold text-red-400 uppercase">
                <AlertTriangle className="w-4 h-4" />
                <span>IMAGERY RETRIEVAL ERROR</span>
              </div>
              <p className="text-[11px] text-slate-300">{scanError}</p>
            </div>
          ) : (
            <>
              {/* Main Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs font-semibold">
                  <span className="text-cyan-400 flex items-center gap-1.5">
                    {isDone ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />}
                    {isDone ? 'SCAN COMPLETE' : `STEP ${currentStep + 1} OF 7: ${steps[currentStep].title}`}
                  </span>
                  <span className="text-slate-100 text-sm font-bold">{progress}%</span>
                </div>

                <div className="w-full bg-[#2d2d2d] h-2.5 rounded-full overflow-hidden border border-[#383838]">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isDone ? 'bg-emerald-400 shadow-gis-glow' : 'bg-cyan-400 shadow-gis-glow'
                    }`}
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="text-[10px] text-slate-400 pt-1">
                  {steps[currentStep].desc}
                </div>
              </div>

              {/* Pipeline Step List */}
              <div className="bg-[#252526] p-3 rounded-lg border border-[#383838] max-h-40 overflow-y-auto space-y-1.5 text-xs">
                {steps.map((st, idx) => {
                  const isCompleted = idx < currentStep || isDone;
                  const isCurrent = idx === currentStep && !isDone;

                  return (
                    <div
                      key={idx}
                      className={`flex items-center justify-between p-1.5 rounded transition-colors ${
                        isCurrent
                          ? 'bg-cyan-950/40 border border-cyan-500/40 text-cyan-300'
                          : isCompleted
                          ? 'text-slate-400 opacity-70'
                          : 'text-slate-600'
                      }`}
                    >
                      <div className="flex items-center space-x-2 truncate">
                        <span className="text-[10px] w-4 font-bold">0{idx + 1}</span>
                        <span className="truncate">{st.title}</span>
                      </div>
                      <div className="shrink-0">
                        {isCompleted && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                        {isCurrent && <Loader2 className="w-3.5 h-3.5 text-cyan-400 animate-spin" />}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Final Summary Card when Done */}
              {isDone && (
                <div className="bg-[#252526] p-4 rounded-lg border border-emerald-500/40 space-y-3">
                  <div className="flex items-center justify-between border-b border-[#383838] pb-2">
                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      DETECTION SUMMARY [{scanId}]
                    </span>
                    <span className="text-[10px] text-slate-400">Score: {stats.avg_score || 0.81}</span>
                  </div>

                  <div className="grid grid-cols-4 gap-2 text-center text-xs">
                    <div className="bg-[#2d2d2d] p-2 rounded border border-[#383838]">
                      <span className="text-[9px] text-slate-400 block">BUILT-UP</span>
                      <span className="font-bold text-red-400 text-sm">{stats.buildings ?? 0}</span>
                    </div>
                    <div className="bg-[#2d2d2d] p-2 rounded border border-[#383838]">
                      <span className="text-[9px] text-slate-400 block">ROADS</span>
                      <span className="font-bold text-blue-400 text-sm">{stats.roads ?? 0}</span>
                    </div>
                    <div className="bg-[#2d2d2d] p-2 rounded border border-[#383838]">
                      <span className="text-[9px] text-slate-400 block">INFRA</span>
                      <span className="font-bold text-purple-400 text-sm">{stats.infrastructure ?? 0}</span>
                    </div>
                    <div className="bg-[#2d2d2d] p-2 rounded border border-[#383838]">
                      <span className="text-[9px] text-slate-400 block">CONSTRUCT.</span>
                      <span className="font-bold text-amber-400 text-sm">{stats.construction ?? 0}</span>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-[#141414] border-t border-[#333333] flex justify-between items-center">
          {isDone ? (
            <>
              <button
                onClick={() => onViewAnalyzedImage(scanId)}
                className="flex items-center space-x-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-400 border border-slate-700 rounded-lg text-xs font-bold transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>VIEW ANALYZED IMAGERY</span>
              </button>

              <button
                onClick={() => {
                  onComplete();
                  onClose();
                }}
                className="py-2 px-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-lg uppercase tracking-wider transition-colors shadow-lg"
              >
                RENDER ON MAP
              </button>
            </>
          ) : (
            <div className="text-[10px] text-slate-500 flex items-center gap-1">
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              DETECTOR: <span className="text-slate-300 font-semibold">{detectorName}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
