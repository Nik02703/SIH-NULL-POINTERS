import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Scan, 
  Layers, 
  MapPin, 
  BarChart3, 
  UploadCloud, 
  Settings, 
  User, 
  Radio
} from 'lucide-react';

export default function Navbar({ onOpenUpload, satelliteStatus }) {
  const isOnline = satelliteStatus?.system_online ?? true;
  const satelliteName = satelliteStatus?.satellite || 'Sentinel-2';

  const navItems = [
    { label: 'Monitor', path: '/', icon: Scan },
    { label: 'Detections', path: '/detections', icon: Layers },
    { label: 'Areas', path: '/areas', icon: MapPin },
    { label: 'Analytics', path: '/analytics', icon: BarChart3 },
  ];

  return (
    <header className="app-navbar h-14 bg-[#141414] border-b border-[#333333] px-4 flex items-center justify-between z-30 select-none">
      {/* Left Branding */}
      <div className="flex items-center space-x-3 min-w-[320px]">
        <div className="relative flex items-center justify-center w-9 h-9 rounded-lg bg-cyan-950/60 border border-cyan-500/40 text-cyan-400 shadow-gis-glow">
          <Radio className="w-5 h-5 animate-pulse" />
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-cyan-400 rounded-full animate-ping" />
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="font-mono font-bold tracking-tight text-slate-100 text-base leading-none">
              Null Pointers<span className="text-cyan-400 font-extrabold">.AI</span>
            </h1>
            <span className="px-1.5 py-0.5 text-[9px] font-mono font-semibold tracking-wider uppercase bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 rounded">
              SIH-2026
            </span>
          </div>
          <p className="text-[10px] font-mono text-slate-400 tracking-wide mt-0.5">
            Anthropogenic Activity Detection System
          </p>
        </div>
      </div>

      {/* Center Navigation */}
      <nav className="flex items-center space-x-1 bg-[#252526] border border-[#333333] p-1 rounded-lg">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center space-x-2 px-3.5 py-1.5 rounded-md text-xs font-mono transition-all duration-150 ${
                  isActive
                    ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40 font-semibold shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-[#2d2d2d] border border-transparent'
                }`
              }
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Right Controls & Satellite Status */}
      <div className="flex items-center space-x-3">
        {/* Upload Satellite Image Button */}
        <button
          onClick={onOpenUpload}
          className="flex items-center space-x-2 px-3 py-1.5 rounded-md text-xs font-mono bg-[#252526] hover:bg-[#2d2d2d] text-slate-200 border border-[#383838] hover:border-cyan-500/40 transition-all shadow-sm group"
        >
          <UploadCloud className="w-3.5 h-3.5 text-cyan-400 group-hover:scale-110 transition-transform" />
          <span>Upload Imagery</span>
        </button>

        {/* Satellite Feed Status Indicator */}
        <div className="hidden lg:flex items-center space-x-2 px-3 py-1 bg-[#252526] border border-[#333333] rounded-md">
          <div className="relative flex h-2 w-2">
            {isOnline && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            )}
            <span className={`relative inline-flex rounded-full h-2 w-2 ${isOnline ? 'bg-emerald-500' : 'bg-amber-500'}`} />
          </div>
          <div className="text-left">
            <div className="flex items-center space-x-1.5 text-[10px] font-mono leading-none">
              <span className="text-slate-400">{satelliteName}</span>
              <span className="text-emerald-400 font-semibold uppercase">{isOnline ? 'System Online' : 'Standby'}</span>
            </div>
            <span className="text-[9px] font-mono text-slate-400 block mt-0.5">
              Near-Real-Time Stream
            </span>
          </div>
        </div>

        {/* Action Icons */}
        <div className="flex items-center space-x-1 pl-2 border-l border-[#333333]">
          <button className="p-1.5 rounded-md text-slate-400 hover:text-slate-200 hover:bg-[#2d2d2d] transition-colors">
            <Settings className="w-4 h-4" />
          </button>
          <div className="w-7 h-7 rounded-full bg-cyan-950/80 border border-cyan-500/50 text-cyan-300 flex items-center justify-center font-mono text-xs font-bold">
            <User className="w-4 h-4" />
          </div>
        </div>
      </div>
    </header>
  );
}
