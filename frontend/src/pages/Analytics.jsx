import React from 'react';
import Navbar from '../components/Layout/Navbar';
import { 
  BarChart3, 
  Activity
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area 
} from 'recharts';
import { LAYER_STYLES } from '../utils/colors';

export default function Analytics() {
  const classDistribution = [
    { name: 'Built-Up Structures', count: 124, area_ha: 42.4, color: LAYER_STYLES.building.color },
    { name: 'Transportation / Roads', count: 18, area_ha: 26.1, color: LAYER_STYLES.road.color },
    { name: 'Large Infrastructure', count: 7, area_ha: 18.2, color: LAYER_STYLES.infrastructure.color },
    { name: 'Construction Sites', count: 4, area_ha: 8.4, color: LAYER_STYLES.construction.color },
  ];

  const temporalGrowth = [
    { date: '01 Jul', detections: 112, confidence: 90.1 },
    { date: '08 Jul', detections: 120, confidence: 90.8 },
    { date: '15 Jul', detections: 128, confidence: 91.2 },
    { date: '22 Jul', detections: 135, confidence: 91.5 },
    { date: '29 Jul', detections: 144, confidence: 91.8 },
    { date: '08 Aug', detections: 153, confidence: 92.4 },
  ];

  return (
    <div className="flex flex-col h-screen w-screen bg-[#1E1E1E] overflow-hidden select-none font-mono">
      <Navbar />

      <main className="flex-1 p-6 overflow-y-auto max-w-7xl mx-auto w-full space-y-6">
        {/* Header Title */}
        <div className="flex items-center justify-between border-b border-[#333333] pb-4">
          <div>
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-cyan-950/80 border border-cyan-500/40 rounded-lg text-cyan-400">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h1 className="text-xl font-bold text-slate-100 tracking-wide">
                SPATIAL INTELLIGENCE & ANALYTICS
              </h1>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Automated Sentinel-2 anthropogenic detection statistics & change intelligence.
            </p>
          </div>

          <div className="flex items-center space-x-2 text-xs bg-[#252526] border border-[#333333] px-3 py-1.5 rounded-lg">
            <Activity className="w-4 h-4 text-cyan-400 animate-pulse" />
            <span className="text-slate-400">ANALYSIS PERIOD:</span>
            <span className="text-cyan-300 font-bold">01 JUL 2026 – 08 AUG 2026</span>
          </div>
        </div>

        {/* Top Stat Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
          <div className="bg-[#252526] p-4 rounded-xl border border-[#383838] space-y-1">
            <span className="text-[10px] text-slate-400 block">TOTAL ANTHROPOGENIC AREA</span>
            <span className="text-2xl font-bold text-slate-100">95.1 <span className="text-xs font-normal text-slate-400">ha</span></span>
            <span className="text-[10px] text-emerald-400 block pt-1">↑ +6.2% from previous pass</span>
          </div>

          <div className="bg-[#252526] p-4 rounded-xl border border-[#383838] space-y-1">
            <span className="text-[10px] text-slate-400 block">TOTAL RECORDED FEATURES</span>
            <span className="text-2xl font-bold text-cyan-400">153</span>
            <span className="text-[10px] text-slate-400 block pt-1">124 Built-up, 18 Roads, 7 Infra, 4 Constr.</span>
          </div>

          <div className="bg-[#252526] p-4 rounded-xl border border-[#383838] space-y-1">
            <span className="text-[10px] text-slate-400 block">MODEL MEAN CONFIDENCE</span>
            <span className="text-2xl font-bold text-emerald-400">92.4%</span>
            <span className="text-[10px] text-slate-400 block pt-1">SegFormer-B2 Neural Backbone</span>
          </div>

          <div className="bg-[#252526] p-4 rounded-xl border border-[#383838] space-y-1">
            <span className="text-[10px] text-slate-400 block">MONITORED ZONE</span>
            <span className="text-2xl font-bold text-slate-100">12.8 <span className="text-xs font-normal text-slate-400">km²</span></span>
            <span className="text-[10px] text-cyan-400 block pt-1">Vadodara Urban Zone</span>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Chart 1: Feature Count by Class */}
          <div className="bg-[#252526] p-5 rounded-xl border border-[#383838] space-y-3">
            <span className="text-xs font-bold text-slate-200 uppercase tracking-wider block">
              ANTHROPOGENIC CLASS DISTRIBUTION (FEATURE COUNT)
            </span>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={classDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333333" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} />
                  <YAxis stroke="#94a3b8" fontSize={10} />
                  <Tooltip
                    contentStyle={{ background: '#1E1E1E', borderColor: '#383838', borderRadius: '6px', fontSize: '11px', color: '#f1f5f9' }}
                  />
                  <Bar dataKey="count" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Temporal Growth Trend */}
          <div className="bg-[#252526] p-5 rounded-xl border border-[#383838] space-y-3">
            <span className="text-xs font-bold text-slate-200 uppercase tracking-wider block">
              TEMPORAL ANTHROPOGENIC DETECTION GROWTH (JUL – AUG 2026)
            </span>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={temporalGrowth}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333333" />
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} />
                  <YAxis stroke="#94a3b8" fontSize={10} />
                  <Tooltip
                    contentStyle={{ background: '#1E1E1E', borderColor: '#383838', borderRadius: '6px', fontSize: '11px', color: '#f1f5f9' }}
                  />
                  <Area type="monotone" dataKey="detections" stroke="#10b981" fill="#10b98120" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
