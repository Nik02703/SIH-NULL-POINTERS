import React, { useState } from 'react';
import { Eye, Layers, X, Download, ShieldCheck } from 'lucide-react';

export default function ViewAnalyzedImageModal({ isOpen, onClose, scanId }) {
  const [imageType, setImageType] = useState('source'); // 'source' or 'overlay'

  if (!isOpen || !scanId) return null;

  const imageUrl = `/api/scans/${scanId}/image?type=${imageType}&t=${Date.now()}`;

  return (
    <div className="fixed inset-0 z-[99999] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 font-mono text-slate-200 select-none" style={{ zIndex: 99999 }}>
      <div className="w-full max-w-2xl bg-[#0f1726] border border-cyan-500/40 rounded-xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-lg bg-cyan-950/80 border border-cyan-500/40 text-cyan-400">
              <Eye className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-sm text-slate-100 uppercase tracking-wide">
                ANALYZED SATELLITE RASTER [{scanId}]
              </h2>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Inspect raw satellite pixels downloaded & analyzed by backend
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-100 rounded hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* View Switcher Tabs */}
        <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setImageType('source')}
              className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${
                imageType === 'source'
                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              Raw Satellite Imagery
            </button>

            <button
              onClick={() => setImageType('overlay')}
              className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${
                imageType === 'overlay'
                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                  : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              Baseline Vision Mask Overlay
            </button>
          </div>

          <span className="text-[10px] text-slate-400">Resolution: 1024×1024 px</span>
        </div>

        {/* Image Preview Canvas */}
        <div className="p-4 bg-slate-950 flex items-center justify-center min-h-[380px] max-h-[500px] overflow-auto border-b border-slate-800">
          <img
            src={imageUrl}
            alt={`Analyzed raster for ${scanId}`}
            className="max-h-[460px] w-auto rounded border border-slate-800 shadow-2xl object-contain"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-900/90 flex justify-between items-center text-xs">
          <div className="text-[10px] text-slate-400 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Pixels downloaded for bbox extent</span>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-lg transition-colors"
          >
            CLOSE
          </button>
        </div>
      </div>
    </div>
  );
}
