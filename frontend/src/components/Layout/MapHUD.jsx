import React from 'react';
import { Compass, Calendar, Layers, Activity, Scan } from 'lucide-react';

export default function MapHUD({ lat, lon, zoom, satelliteInfo, onStartScan, isScanning }) {
  return (
    <div className="absolute inset-0 pointer-events-none z-20 flex flex-col justify-between p-3 select-none">
      {/* Top Map Indicators */}
      <div className="flex items-center justify-between">
        <div className="pointer-events-auto bg-[#141414]/95 backdrop-blur-md border border-[#383838] px-3 py-1.5 rounded-md text-[11px] font-mono text-slate-300 flex items-center space-x-2 shadow-lg">
          <Activity className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
          <span className="text-slate-400">MODE:</span>
          <span className="text-cyan-300 font-semibold uppercase">ACTIVE REAL-TIME SATELLITE MONITOR</span>
        </div>

        {/* Center Floating Primary SCAN Button */}
        <button
          onClick={onStartScan}
          disabled={isScanning}
          className={`pointer-events-auto flex items-center space-x-2 px-5 py-2 rounded-lg font-mono font-bold text-xs uppercase tracking-wider transition-all duration-200 shadow-2xl border ${
            isScanning
              ? 'bg-[#2d2d2d] text-slate-500 border-[#383838] cursor-not-allowed'
              : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 border-cyan-300 shadow-cyan-500/30 hover:scale-105 active:scale-95'
          }`}
        >
          <Scan className={`w-4 h-4 ${isScanning ? 'animate-spin' : 'animate-pulse'}`} />
          <span>{isScanning ? 'SCANNING AREA...' : '🔍 SCAN THIS SELECTED AREA'}</span>
        </button>

        <div className="pointer-events-auto bg-[#141414]/95 backdrop-blur-md border border-[#383838] px-3 py-1.5 rounded-md text-[11px] font-mono text-slate-300 flex items-center space-x-3 shadow-lg">
          <div className="flex items-center space-x-1.5">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            <span className="text-cyan-400 font-semibold">SELECTED AOI</span>
          </div>
          <span className="text-slate-600">|</span>
          <span className="text-slate-300">{lat?.toFixed(4)}° N, {lon?.toFixed(4)}° E</span>
        </div>
      </div>

      {/* Bottom Map Controls & Coordinates */}
      <div className="flex items-end justify-between">
        {/* Bottom Left: Coordinates & Zoom */}
        <div className="pointer-events-auto bg-[#141414]/95 backdrop-blur-md border border-[#383838] px-3 py-1.5 rounded-md text-[11px] font-mono text-slate-300 flex items-center space-x-3 shadow-panel">
          <div className="flex items-center space-x-1">
            <Compass className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-slate-400">LAT:</span>
            <span className="text-slate-100 font-medium">{lat?.toFixed(4)}° N</span>
          </div>
          <span className="text-slate-700">|</span>
          <div className="flex items-center space-x-1">
            <span className="text-slate-400">LON:</span>
            <span className="text-slate-100 font-medium">{lon?.toFixed(4)}° E</span>
          </div>
          <span className="text-slate-700">|</span>
          <div className="flex items-center space-x-1">
            <span className="text-slate-400">ZOOM:</span>
            <span className="text-cyan-400 font-semibold">{zoom}</span>
          </div>
        </div>

        {/* Bottom Center: Sensor & Resolution */}
        <div className="pointer-events-auto hidden md:flex items-center space-x-2 bg-[#141414]/95 backdrop-blur-md border border-[#383838] px-4 py-1.5 rounded-md text-[11px] font-mono text-slate-300 shadow-panel">
          <Layers className="w-3.5 h-3.5 text-cyan-400" />
          <span className="font-semibold text-slate-200 uppercase">{satelliteInfo?.satellite || 'SENTINEL-2'}</span>
          <span className="text-slate-600">•</span>
          <span className="text-slate-400">MSI LEVEL-2A</span>
          <span className="text-slate-600">•</span>
          <span className="text-cyan-400 font-semibold">10M RESOLUTION</span>
        </div>

        {/* Bottom Right: Acquisition Date */}
        <div className="pointer-events-auto bg-[#141414]/95 backdrop-blur-md border border-[#383838] px-3 py-1.5 rounded-md text-[11px] font-mono text-slate-300 flex items-center space-x-2 shadow-panel">
          <Calendar className="w-3.5 h-3.5 text-cyan-400" />
          <span className="text-slate-400">ACQUISITION:</span>
          <span className="text-slate-100 font-semibold">{satelliteInfo?.latest_acquisition || '08 AUG 2026'}</span>
        </div>
      </div>
    </div>
  );
}
