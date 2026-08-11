import React, { useState, useEffect } from 'react';
import Navbar from '../components/Layout/Navbar';
import { 
  MapPin, 
  Plus, 
  Scan, 
  Trash2
} from 'lucide-react';
import { api } from '../services/api';

export default function Areas() {
  const [aois, setAois] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [region, setRegion] = useState('');
  const [lat, setLat] = useState('22.3072');
  const [lon, setLon] = useState('73.1812');
  const [areaKm2, setAreaKm2] = useState('12.8');

  useEffect(() => {
    async function loadAOIs() {
      try {
        const res = await api.getAOIs();
        setAois(res.aois || []);
      } catch (err) {
        console.error('Failed to load AOIs:', err);
      }
    }
    loadAOIs();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const res = await api.createAOI({
        name,
        region,
        lat: parseFloat(lat),
        lon: parseFloat(lon),
        area_km2: parseFloat(areaKm2),
        satellite: 'Sentinel-2 MSI',
        monitoring: true
      });
      if (res.aoi) {
        setAois([...aois, res.aoi]);
      }
      setIsModalOpen(false);
      setName('');
      setRegion('');
    } catch (err) {
      console.error('Failed to create AOI:', err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteAOI(id);
      setAois(aois.filter(a => a.id !== id));
    } catch (err) {
      console.error('Failed to delete AOI:', err);
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-[#1E1E1E] overflow-hidden select-none font-mono">
      <Navbar />

      <main className="flex-1 p-6 overflow-y-auto max-w-7xl mx-auto w-full space-y-6">
        {/* Header Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#333333] pb-4">
          <div>
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-cyan-950/80 border border-cyan-500/40 rounded-lg text-cyan-400">
                <MapPin className="w-5 h-5" />
              </div>
              <h1 className="text-xl font-bold text-slate-100 tracking-wide">
                MONITORED AREAS OF INTEREST (AOI)
              </h1>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Automated near-real-time satellite ingestion & processing target zones.
            </p>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs rounded-lg uppercase tracking-wider transition-colors shadow-gis-glow"
          >
            <Plus className="w-4 h-4" />
            <span>CREATE NEW AOI</span>
          </button>
        </div>

        {/* Monitored AOI Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {aois.map((item) => (
            <div
              key={item.id}
              className="bg-[#252526] border border-[#383838] hover:border-cyan-500/50 rounded-xl p-4 space-y-4 shadow-xl transition-all duration-200 group"
            >
              {/* Header */}
              <div className="flex items-start justify-between border-b border-[#333333] pb-3">
                <div>
                  <h3 className="font-bold text-slate-100 text-sm group-hover:text-cyan-400 transition-colors">
                    {item.name}
                  </h3>
                  <span className="text-[10px] text-slate-400">{item.region}</span>
                </div>

                <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  MONITORING ACTIVE
                </span>
              </div>

              {/* Specs Grid */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-[#2d2d2d] p-2 rounded border border-[#383838]">
                  <span className="text-[10px] text-slate-400 block">COORDINATES</span>
                  <span className="font-semibold text-slate-200 text-[11px]">
                    {item.coordinates ? `${item.coordinates[0]}°, ${item.coordinates[1]}°` : '22.3072, 73.1812'}
                  </span>
                </div>

                <div className="bg-[#2d2d2d] p-2 rounded border border-[#383838]">
                  <span className="text-[10px] text-slate-400 block">SURFACE COVERAGE</span>
                  <span className="font-semibold text-cyan-400">{item.area_km2} km²</span>
                </div>

                <div className="bg-[#2d2d2d] p-2 rounded border border-[#383838]">
                  <span className="text-[10px] text-slate-400 block">SATELLITE SENSOR</span>
                  <span className="font-semibold text-slate-200">{item.satellite || 'Sentinel-2 MSI'}</span>
                </div>

                <div className="bg-[#2d2d2d] p-2 rounded border border-[#383838]">
                  <span className="text-[10px] text-slate-400 block">LAST SCAN</span>
                  <span className="font-semibold text-slate-200">{item.last_scan || '08 Aug 2026'}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 border-t border-[#333333] flex items-center justify-between">
                <button
                  onClick={() => handleDelete(item.id)}
                  className="p-1.5 text-slate-400 hover:text-red-400 rounded hover:bg-[#2d2d2d] transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <button
                  onClick={() => window.location.href = '/'}
                  className="flex items-center space-x-1.5 px-3 py-1.5 bg-[#2d2d2d] hover:bg-cyan-950 text-cyan-400 border border-cyan-500/40 rounded-lg text-xs font-bold transition-colors"
                >
                  <Scan className="w-3.5 h-3.5" />
                  <span>SCAN AOI NOW</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Modal for Creating New AOI */}
        {isModalOpen && (
          <div className="fixed inset-0 z-[99999] bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-[#1E1E1E] border border-[#383838] rounded-xl p-5 space-y-4 shadow-2xl">
              <h2 className="font-bold text-sm text-slate-100 uppercase tracking-wide border-b border-[#333333] pb-2">
                REGISTER MONITORED AREA OF INTEREST
              </h2>

              <form onSubmit={handleCreate} className="space-y-3 text-xs">
                <div>
                  <label className="text-slate-400 block mb-1">AOI NAME</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Vadodara North Zone"
                    className="w-full bg-[#2d2d2d] border border-[#383838] rounded p-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">REGION / DISTRICT</label>
                  <input
                    type="text"
                    required
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    placeholder="e.g. Gujarat, India"
                    className="w-full bg-[#2d2d2d] border border-[#383838] rounded p-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-slate-400 block mb-1">LATITUDE (°N)</label>
                    <input
                      type="number"
                      step="0.0001"
                      required
                      value={lat}
                      onChange={(e) => setLat(e.target.value)}
                      className="w-full bg-[#2d2d2d] border border-[#383838] rounded p-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">LONGITUDE (°E)</label>
                    <input
                      type="number"
                      step="0.0001"
                      required
                      value={lon}
                      onChange={(e) => setLon(e.target.value)}
                      className="w-full bg-[#2d2d2d] border border-[#383838] rounded p-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">AREA SIZE (km²)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={areaKm2}
                    onChange={(e) => setAreaKm2(e.target.value)}
                    className="w-full bg-[#2d2d2d] border border-[#383838] rounded p-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="flex justify-end space-x-2 pt-3 border-t border-[#333333]">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 bg-[#2d2d2d] text-slate-300 font-bold rounded-lg"
                  >
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-cyan-500 text-slate-950 font-bold rounded-lg uppercase tracking-wider"
                  >
                    SAVE AOI
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
