import React, { useState } from 'react';
import { 
  MapPin, 
  Search, 
  Layers, 
  Cpu, 
  Scan, 
  CheckSquare, 
  Square, 
  Satellite, 
  Building2, 
  Navigation, 
  Factory, 
  HardHat, 
  Trees, 
  Waves,
  ChevronDown,
  Crosshair
} from 'lucide-react';
import { LAYER_STYLES } from '../../utils/colors';

export default function LeftSidebar({ 
  activeLayers, 
  onToggleLayer, 
  onStartScan, 
  isScanning,
  selectedAOI,
  onSelectAOI,
  dataSource,
  onChangeDataSource,
  aoiCoords = { lat: 22.3072, lon: 73.1812, areaKm2: 12.8 },
  onSearchLocation = () => {}
}) {
  const [searchQuery, setSearchQuery] = useState('Vadodara, Gujarat');

  const layerItems = [
    { key: 'building', label: 'Buildings / Built-up', icon: Building2, style: LAYER_STYLES.building },
    { key: 'road', label: 'Roads / Transportation', icon: Navigation, style: LAYER_STYLES.road },
    { key: 'infrastructure', label: 'Infrastructure / Industrial', icon: Factory, style: LAYER_STYLES.infrastructure },
    { key: 'construction', label: 'Construction Areas', icon: HardHat, style: LAYER_STYLES.construction },
    { key: 'vegetation', label: 'Vegetation / Forest', icon: Trees, style: LAYER_STYLES.vegetation },
    { key: 'water', label: 'Water Bodies', icon: Waves, style: LAYER_STYLES.water },
  ];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onSearchLocation(searchQuery);
    }
  };

  return (
    <aside className="app-sidebar w-80 shrink-0 bg-[#252526] border-r border-[#333333] flex flex-col justify-between z-20 font-mono text-slate-200 select-none overflow-y-auto">
      <div className="p-3.5 space-y-4">
        {/* SECTION 1: AREA OF INTEREST */}
        <div className="bg-[#1E1E1E] p-3 rounded-lg border border-[#383838] space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-cyan-400" />
              AREA OF INTEREST (AOI)
            </span>
            <span className="text-[10px] text-slate-300 bg-[#2d2d2d] border border-[#3a3a3c] px-1.5 py-0.5 rounded font-bold">
              {aoiCoords.areaKm2 || '12.8'} km²
            </span>
          </div>

          {/* Search Box */}
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search location..."
              className="w-full bg-[#2d2d2d] border border-[#383838] rounded pl-8 pr-3 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500 transition-colors"
            />
          </form>

          {/* AOI Preset Selector */}
          <div className="space-y-1">
            <label className="text-[10px] text-slate-400 font-semibold block">PRESET AOI REGION</label>
            <div className="relative">
              <select
                value={selectedAOI}
                onChange={(e) => onSelectAOI(e.target.value)}
                className="w-full appearance-none bg-[#2d2d2d] border border-[#383838] rounded px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500 cursor-pointer pr-8"
              >
                <option value="vadodara">Vadodara Urban Zone (22.3072° N, 73.1812° E)</option>
                <option value="gift_city">GIFT City SEZ (23.1610° N, 72.6820° E)</option>
                <option value="mundra">Mundra Port Complex (22.8400° N, 69.7000° E)</option>
                <option value="custom">Interactive Custom Selection</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-2.5 pointer-events-none" />
            </div>
          </div>

          {/* Dynamic Coordinates Readout */}
          <div className="grid grid-cols-2 gap-2 text-[10px] pt-1">
            <div className="bg-[#2d2d2d] p-1.5 rounded border border-[#383838]">
              <span className="text-slate-400 block">LATITUDE</span>
              <span className="text-cyan-400 font-semibold">{aoiCoords.lat.toFixed(4)}° N</span>
            </div>
            <div className="bg-[#2d2d2d] p-1.5 rounded border border-[#383838]">
              <span className="text-slate-400 block">LONGITUDE</span>
              <span className="text-cyan-400 font-semibold">{aoiCoords.lon.toFixed(4)}° E</span>
            </div>
          </div>

          {/* Map Selection Tip */}
          <div className="bg-cyan-950/40 border border-cyan-500/30 p-2 rounded text-[10px] text-cyan-300 flex items-center gap-1.5">
            <Crosshair className="w-3.5 h-3.5 text-cyan-400 shrink-0 animate-pulse" />
            <span>Click anywhere on map to reposition AOI box</span>
          </div>
        </div>

        {/* SECTION 2: DATA SOURCE */}
        <div className="bg-[#1E1E1E] p-3 rounded-lg border border-[#383838] space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider flex items-center gap-1.5">
              <Satellite className="w-3.5 h-3.5 text-cyan-400" />
              SATELLITE DATA SOURCE
            </span>
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
          </div>

          <div className="relative">
            <select
              value={dataSource}
              onChange={(e) => onChangeDataSource(e.target.value)}
              className="w-full appearance-none bg-[#2d2d2d] border border-[#383838] rounded px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500 cursor-pointer pr-8"
            >
              <option value="sentinel2">Sentinel-2 (ESA Copernicus)</option>
              <option value="liss4">LISS-IV (ISRO Resourcesat)</option>
              <option value="uploaded">Uploaded GeoTIFF Imagery</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-2.5 pointer-events-none" />
          </div>

          {/* Satellite Metadata Grid */}
          <div className="grid grid-cols-2 gap-1.5 text-[10px] bg-[#2d2d2d] p-2 rounded border border-[#383838]">
            <div>
              <span className="text-slate-400">SENSOR:</span> <span className="text-slate-200 font-medium">MSI</span>
            </div>
            <div>
              <span className="text-slate-400">RES:</span> <span className="text-cyan-400 font-semibold">10 meters</span>
            </div>
            <div>
              <span className="text-slate-400">PRODUCT:</span> <span className="text-slate-200 font-medium">Level-2A</span>
            </div>
            <div>
              <span className="text-slate-400">CLOUD:</span> <span className="text-emerald-400 font-medium">3.2%</span>
            </div>
          </div>
        </div>

        {/* SECTION 3: DETECTION LAYERS */}
        <div className="bg-[#1E1E1E] p-3 rounded-lg border border-[#383838] space-y-2">
          <div className="flex items-center justify-between pb-1 border-b border-[#333333]">
            <span className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              DETECTION LAYERS
            </span>
            <span className="text-[10px] text-slate-400">
              {Object.values(activeLayers).filter(Boolean).length} / {layerItems.length} ACTIVE
            </span>
          </div>

          <div className="space-y-1 pt-1">
            {layerItems.map((item) => {
              const Icon = item.icon;
              const isChecked = activeLayers[item.key] !== false;

              return (
                <button
                  key={item.key}
                  onClick={() => onToggleLayer(item.key)}
                  className={`w-full flex items-center justify-between p-2 rounded text-xs transition-all duration-150 border ${
                    isChecked 
                      ? 'bg-[#2d2d2d] border-[#3a3a3c] text-slate-100' 
                      : 'bg-[#1E1E1E] border-transparent text-slate-500 hover:text-slate-300'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    {isChecked ? (
                      <CheckSquare className="w-4 h-4 text-cyan-400 shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-600 shrink-0" />
                    )}
                    <span 
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.style.color }}
                    />
                    <Icon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="text-[11px] truncate">{item.label}</span>
                  </div>

                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono ${item.style.badgeBg}`}>
                    {isChecked ? 'ON' : 'OFF'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* SECTION 4: MODEL */}
        <div className="bg-[#1E1E1E] p-3 rounded-lg border border-[#383838] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              AI ARCHITECTURE
            </span>
            <span className="px-1.5 py-0.5 text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded font-bold">
              READY
            </span>
          </div>

          <div className="text-[11px] bg-[#2d2d2d] p-2 rounded border border-[#383838] space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-400">MODEL:</span>
              <span className="text-slate-200 font-semibold">SegFormer-B2 / U-Net</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">INFERENCE ENGINE:</span>
              <span className="text-cyan-400">PyTorch GPU</span>
            </div>
            <div className="flex justify-between text-[10px] text-slate-500 pt-1 border-t border-[#333333]">
              <span>LAST INFERENCE:</span>
              <span>08 Aug 2026 14:22 UTC</span>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 5: PRIMARY CTA BUTTON */}
      <div className="p-3.5 bg-[#141414] border-t border-[#333333] sticky bottom-0">
        <button
          onClick={onStartScan}
          disabled={isScanning}
          className={`w-full py-3 px-4 rounded-lg font-mono font-bold text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition-all duration-200 shadow-gis-glow ${
            isScanning
              ? 'bg-[#2d2d2d] text-slate-500 border border-[#383838] cursor-not-allowed'
              : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 border border-cyan-300 shadow-cyan-500/20 active:scale-[0.99]'
          }`}
        >
          <Scan className={`w-4 h-4 ${isScanning ? 'animate-spin' : 'animate-pulse'}`} />
          <span>{isScanning ? 'SCAN IN PROGRESS...' : 'SCAN CURRENT AREA'}</span>
        </button>
      </div>
    </aside>
  );
}
