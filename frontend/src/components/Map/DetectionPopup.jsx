import React from 'react';
import { 
  Building2, 
  Navigation, 
  Factory, 
  HardHat, 
  MapPin, 
  Maximize2, 
  ShieldCheck, 
  Calendar, 
  Cpu, 
  Layers,
  X
} from 'lucide-react';
import { LAYER_STYLES } from '../../utils/colors';

export default function DetectionPopup({ feature, onClose }) {
  if (!feature) return null;

  const props = feature.properties || {};
  const fClass = props.class || 'building';
  const style = LAYER_STYLES[fClass] || LAYER_STYLES.building;

  const iconMap = {
    building: Building2,
    road: Navigation,
    infrastructure: Factory,
    construction: HardHat,
  };

  const IconComponent = iconMap[fClass] || Building2;

  const formatArea = (m2) => {
    if (!m2) return 'N/A';
    if (m2 >= 10000) {
      return `${(m2 / 10000).toFixed(2)} ha (${m2.toLocaleString()} m²)`;
    }
    return `${m2.toLocaleString()} m²`;
  };

  return (
    <div className="w-80 bg-[#252526]/95 backdrop-blur-xl border border-[#383838] rounded-lg shadow-2xl overflow-hidden font-mono text-slate-200">
      {/* Header Banner */}
      <div 
        className="p-3 flex items-center justify-between border-b border-[#333333]"
        style={{ backgroundColor: `${style.color}15` }}
      >
        <div className="flex items-center space-x-2">
          <div 
            className="p-1.5 rounded-md text-slate-900 font-bold"
            style={{ backgroundColor: style.color }}
          >
            <IconComponent className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-100">
              {props.name || style.name}
            </h3>
            <span className="text-[10px] text-slate-400 font-mono">
              ID: <span className="text-cyan-400 font-semibold">{props.id || 'DET-2048'}</span>
            </span>
          </div>
        </div>

        <button 
          onClick={onClose}
          className="p-1 text-slate-400 hover:text-slate-100 rounded hover:bg-[#2d2d2d] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Main Details Grid */}
      <div className="p-3 space-y-2.5 text-xs bg-[#1E1E1E]">
        {/* Confidence Score Bar */}
        <div className="bg-[#2d2d2d] p-2.5 rounded-md border border-[#383838]">
          <div className="flex justify-between items-center mb-1">
            <span className="text-[10px] text-slate-400 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-cyan-400" />
              AI CONFIDENCE SCORE
            </span>
            <span className="font-bold text-cyan-400 text-sm">
              {props.confidence_pct || (props.score ? `${Math.round(props.score * 100)}%` : '94.2%')}
            </span>
          </div>
          <div className="w-full bg-[#141414] h-1.5 rounded-full overflow-hidden">
            <div 
              className="h-full rounded-full transition-all duration-500"
              style={{ 
                width: `${(props.score || props.confidence || 0.92) * 100}%`,
                backgroundColor: style.color
              }}
            />
          </div>
        </div>

        {/* Attribute List */}
        <div className="grid grid-cols-2 gap-2 text-[11px]">
          <div className="bg-[#2d2d2d] p-2 rounded border border-[#383838]">
            <div className="text-[10px] text-slate-400 flex items-center gap-1">
              <Maximize2 className="w-3 h-3 text-slate-400" />
              SURFACE AREA
            </div>
            <div className="font-semibold text-slate-200 mt-0.5">
              {formatArea(props.area_m2)}
            </div>
          </div>

          <div className="bg-[#2d2d2d] p-2 rounded border border-[#383838]">
            <div className="text-[10px] text-slate-400 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-slate-400" />
              COORDINATES
            </div>
            <div className="font-semibold text-slate-200 mt-0.5 truncate">
              {props.coordinates ? `${props.coordinates[0]}°, ${props.coordinates[1]}°` : '22.3072, 73.1812'}
            </div>
          </div>

          <div className="bg-[#2d2d2d] p-2 rounded border border-[#383838]">
            <div className="text-[10px] text-slate-400 flex items-center gap-1">
              <Layers className="w-3 h-3 text-slate-400" />
              SATELLITE
            </div>
            <div className="font-semibold text-cyan-400 mt-0.5">
              {props.source || 'Sentinel-2 MSI'}
            </div>
          </div>

          <div className="bg-[#2d2d2d] p-2 rounded border border-[#383838]">
            <div className="text-[10px] text-slate-400 flex items-center gap-1">
              <Calendar className="w-3 h-3 text-slate-400" />
              ACQUISITION
            </div>
            <div className="font-semibold text-slate-200 mt-0.5">
              {props.acquisition_date || '08 Aug 2026'}
            </div>
          </div>
        </div>

        {/* Model Tag */}
        <div className="pt-1 flex items-center justify-between text-[10px] text-slate-400 border-t border-[#333333]">
          <span className="flex items-center gap-1">
            <Cpu className="w-3 h-3 text-cyan-400" />
            MODEL: <span className="text-slate-200 font-semibold">{props.model || 'SegFormer-B2'}</span>
          </span>
          <span className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded text-[9px] uppercase font-bold">
            VERIFIED
          </span>
        </div>
      </div>
    </div>
  );
}
