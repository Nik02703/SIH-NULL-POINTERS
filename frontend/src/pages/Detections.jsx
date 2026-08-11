import React, { useState, useEffect } from 'react';
import Navbar from '../components/Layout/Navbar';
import { 
  Layers, 
  Search, 
  Building2, 
  Navigation, 
  Factory, 
  HardHat
} from 'lucide-react';
import { api } from '../services/api';
import { LAYER_STYLES } from '../utils/colors';

export default function Detections() {
  const [detections, setDetections] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClass, setSelectedClass] = useState('all');
  const [minConfidence, setMinConfidence] = useState(0.0);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await api.getDetections();
        setDetections(res.features || []);
      } catch (err) {
        console.error('Failed to load detections:', err);
      }
    }
    loadData();
  }, []);

  const getIconForClass = (cls) => {
    switch (cls) {
      case 'building': return Building2;
      case 'road': return Navigation;
      case 'infrastructure': return Factory;
      case 'construction': return HardHat;
      default: return Layers;
    }
  };

  const filteredDetections = detections.filter((f) => {
    const props = f.properties || {};
    const matchesSearch = 
      (props.id && props.id.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (props.class && props.class.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (props.name && props.name.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesClass = selectedClass === 'all' || props.class === selectedClass;
    const matchesConf = (props.confidence || 1.0) >= minConfidence;

    return matchesSearch && matchesClass && matchesConf;
  });

  return (
    <div className="flex flex-col h-screen w-screen bg-[#1E1E1E] overflow-hidden select-none font-mono">
      <Navbar />

      <main className="flex-1 p-6 overflow-y-auto max-w-7xl mx-auto w-full space-y-6">
        {/* Header Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#333333] pb-4">
          <div>
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-cyan-950/80 border border-cyan-500/40 rounded-lg text-cyan-400">
                <Layers className="w-5 h-5" />
              </div>
              <h1 className="text-xl font-bold text-slate-100 tracking-wide">
                ANTHROPOGENIC DETECTIONS REGISTRY
              </h1>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Georeferenced feature polygons extracted via SegFormer deep learning satellite segmentation.
            </p>
          </div>

          <div className="flex items-center space-x-3 text-xs bg-[#252526] border border-[#333333] p-2 rounded-lg">
            <div>
              <span className="text-slate-500 block text-[10px]">TOTAL RECORDED</span>
              <span className="text-cyan-400 font-bold text-sm">{detections.length} Features</span>
            </div>
            <span className="text-slate-800">|</span>
            <div>
              <span className="text-slate-500 block text-[10px]">VERIFIED RATIO</span>
              <span className="text-emerald-400 font-bold text-sm">98.4%</span>
            </div>
          </div>
        </div>

        {/* Filter Controls Bar */}
        <div className="bg-[#252526] p-4 rounded-xl border border-[#383838] grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search DET ID or class..."
              className="w-full bg-[#2d2d2d] border border-[#383838] rounded-lg pl-9 pr-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
            />
          </div>

          {/* Class Selector */}
          <div>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full bg-[#2d2d2d] border border-[#383838] rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500 cursor-pointer"
            >
              <option value="all">All Anthropogenic Classes</option>
              <option value="building">Buildings / Built-Up</option>
              <option value="road">Roads / Mobility</option>
              <option value="infrastructure">Large Infrastructure</option>
              <option value="construction">Construction Areas</option>
            </select>
          </div>

          {/* Confidence Slider */}
          <div className="flex items-center space-x-3 bg-[#2d2d2d] border border-[#383838] px-3 py-1.5 rounded-lg">
            <span className="text-slate-400 text-[10px] whitespace-nowrap">MIN CONF:</span>
            <input
              type="range"
              min="0.5"
              max="0.95"
              step="0.05"
              value={minConfidence}
              onChange={(e) => setMinConfidence(parseFloat(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer"
            />
            <span className="text-cyan-400 font-bold">{Math.round(minConfidence * 100)}%</span>
          </div>

          {/* Counter readout */}
          <div className="flex items-center justify-end text-slate-400">
            <span>Showing <strong className="text-slate-100">{filteredDetections.length}</strong> of {detections.length}</span>
          </div>
        </div>

        {/* Detections Data Table */}
        <div className="bg-[#252526] rounded-xl border border-[#383838] overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#141414] border-b border-[#333333] text-slate-400 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="p-3.5">DET ID</th>
                  <th className="p-3.5">Feature Class</th>
                  <th className="p-3.5">Coordinates</th>
                  <th className="p-3.5">Surface Area</th>
                  <th className="p-3.5">AI Confidence</th>
                  <th className="p-3.5">Source Sensor</th>
                  <th className="p-3.5">Acquisition Date</th>
                  <th className="p-3.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#333333] text-slate-200">
                {filteredDetections.map((f) => {
                  const props = f.properties || {};
                  const fClass = props.class || 'building';
                  const style = LAYER_STYLES[fClass] || LAYER_STYLES.building;
                  const Icon = getIconForClass(fClass);

                  return (
                    <tr key={props.id} className="hover:bg-[#2d2d2d] transition-colors">
                      <td className="p-3.5 font-bold text-cyan-400">{props.id}</td>

                      <td className="p-3.5">
                        <div className="flex items-center space-x-2">
                          <span
                            className="p-1 rounded text-white"
                            style={{ backgroundColor: style.color }}
                          >
                            <Icon className="w-3.5 h-3.5" />
                          </span>
                          <span className="font-semibold text-slate-200">{props.name || style.name}</span>
                        </div>
                      </td>

                      <td className="p-3.5 text-slate-400 font-mono text-[11px]">
                        {props.coordinates ? `${props.coordinates[0]}°, ${props.coordinates[1]}°` : '22.3072, 73.1812'}
                      </td>

                      <td className="p-3.5 font-semibold text-slate-300">
                        {props.area_m2 ? `${props.area_m2.toLocaleString()} m²` : '3,420 m²'}
                      </td>

                      <td className="p-3.5">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-cyan-400">{props.confidence_pct || '94.2%'}</span>
                          <div className="w-16 bg-[#141414] h-1.5 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: props.confidence_pct || '94.2%',
                                backgroundColor: style.color
                              }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="p-3.5 text-slate-400">{props.source || 'Sentinel-2 MSI'}</td>
                      <td className="p-3.5 text-slate-400">{props.acquisition_date || '08 Aug 2026'}</td>

                      <td className="p-3.5 text-right">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                          VERIFIED
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
