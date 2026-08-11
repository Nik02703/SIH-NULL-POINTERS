import React from 'react';
import { 
  BarChart2, 
  ChevronRight, 
  ChevronLeft, 
  ShieldCheck, 
  MapPin, 
  Building2, 
  Navigation, 
  Factory, 
  HardHat,
  Eye
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { LAYER_STYLES } from '../../utils/colors';

export default function RightAnalyticsPanel({ 
  isOpen, 
  onToggle, 
  statistics = {}, 
  detections = [],
  onSelectFeature 
}) {
  const totalDetections = statistics.total_detections || 153;
  const buildings = statistics.buildings || 124;
  const roads = statistics.roads || 18;
  const infra = statistics.infrastructure || 7;
  const construction = statistics.construction || 4;
  const avgConf = statistics.avg_confidence ? (statistics.avg_confidence * 100).toFixed(1) : (statistics.avg_score ? (statistics.avg_score * 100).toFixed(1) : '91.2');

  const chartData = [
    { name: 'Built-Up', value: buildings, color: LAYER_STYLES.building.color },
    { name: 'Roads', value: roads, color: LAYER_STYLES.road.color },
    { name: 'Infra', value: infra, color: LAYER_STYLES.infrastructure.color },
    { name: 'Construction', value: construction, color: LAYER_STYLES.construction.color },
  ];

  const recentList = detections.slice(0, 5);

  const getIconForClass = (cls) => {
    switch (cls) {
      case 'building': return Building2;
      case 'road': return Navigation;
      case 'infrastructure': return Factory;
      case 'construction': return HardHat;
      default: return MapPin;
    }
  };

  return (
    <aside className={`relative z-20 transition-all duration-300 flex font-mono text-slate-200 select-none ${
      isOpen ? 'w-80' : 'w-0'
    }`}>
      {/* Toggle Tab Button */}
      <button
        onClick={onToggle}
        className="absolute -left-7 top-14 bg-[#141414] border border-[#333333] text-cyan-400 p-1.5 rounded-l-md hover:bg-[#2d2d2d] transition-colors shadow-lg z-30 flex items-center justify-center"
      >
        {isOpen ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
      </button>

      {/* Main Panel Content */}
      <div className="w-full h-full bg-[#252526] border-l border-[#333333] flex flex-col justify-between overflow-y-auto shadow-panel">
        <div className="p-3.5 space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between pb-2 border-b border-[#333333]">
            <span className="text-xs uppercase font-bold text-cyan-400 tracking-wider flex items-center gap-1.5">
              <BarChart2 className="w-4 h-4 text-cyan-400" />
              CURRENT SCAN METRICS
            </span>
            <span className="text-[10px] text-slate-300 bg-[#2d2d2d] border border-[#3a3a3c] px-1.5 py-0.5 rounded font-mono font-bold">
              LIVE STATS
            </span>
          </div>

          {/* Core Stat Counters */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-[#1E1E1E] p-2.5 rounded-lg border border-[#383838]">
              <span className="text-[10px] text-slate-400 block">AREA SCANNED</span>
              <span className="text-base font-bold text-slate-100">12.8 <span className="text-xs font-normal text-slate-400">km²</span></span>
            </div>

            <div className="bg-[#1E1E1E] p-2.5 rounded-lg border border-[#383838]">
              <span className="text-[10px] text-slate-400 block">TOTAL DETECTIONS</span>
              <span className="text-base font-bold text-cyan-400">{totalDetections}</span>
            </div>
          </div>

          {/* Anthropogenic Class Breakdown */}
          <div className="bg-[#1E1E1E] p-3 rounded-lg border border-[#383838] space-y-2">
            <span className="text-[10px] uppercase font-semibold text-slate-400 block">
              FEATURE BREAKDOWN
            </span>

            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="flex justify-between items-center p-1.5 bg-[#2d2d2d] rounded border border-[#383838]">
                <span className="flex items-center gap-1 text-slate-300">
                  <span className="w-2 h-2 rounded-full bg-red-500" /> Built-Up
                </span>
                <span className="font-bold text-red-400">{buildings}</span>
              </div>

              <div className="flex justify-between items-center p-1.5 bg-[#2d2d2d] rounded border border-[#383838]">
                <span className="flex items-center gap-1 text-slate-300">
                  <span className="w-2 h-2 rounded-full bg-blue-500" /> Roads
                </span>
                <span className="font-bold text-blue-400">{roads}</span>
              </div>

              <div className="flex justify-between items-center p-1.5 bg-[#2d2d2d] rounded border border-[#383838]">
                <span className="flex items-center gap-1 text-slate-300">
                  <span className="w-2 h-2 rounded-full bg-purple-500" /> Infra
                </span>
                <span className="font-bold text-purple-400">{infra}</span>
              </div>

              <div className="flex justify-between items-center p-1.5 bg-[#2d2d2d] rounded border border-[#383838]">
                <span className="flex items-center gap-1 text-slate-300">
                  <span className="w-2 h-2 rounded-full bg-amber-500" /> Construction
                </span>
                <span className="font-bold text-amber-400">{construction}</span>
              </div>
            </div>

            <div className="pt-2 border-t border-[#333333] flex justify-between items-center text-xs">
              <span className="text-[10px] text-slate-400 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" /> AVG CONFIDENCE:
              </span>
              <span className="font-bold text-emerald-400">{avgConf}%</span>
            </div>
          </div>

          {/* Land Cover / Detection Distribution Chart */}
          <div className="bg-[#1E1E1E] p-3 rounded-lg border border-[#383838] space-y-2">
            <span className="text-[10px] uppercase font-semibold text-slate-400 block">
              LAND COVER / CLASS DISTRIBUTION
            </span>

            <div className="h-36 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={30}
                    outerRadius={55}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: '#252526', borderColor: '#383838', borderRadius: '6px', fontSize: '11px', color: '#f1f5f9' }}
                    itemStyle={{ color: '#f1f5f9' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Detections List */}
          <div className="bg-[#1E1E1E] p-3 rounded-lg border border-[#383838] space-y-2">
            <div className="flex items-center justify-between pb-1 border-b border-[#333333]">
              <span className="text-[10px] uppercase font-semibold text-slate-400 block">
                RECENT DETECTIONS
              </span>
              <span className="text-[9px] text-cyan-400">CLICK TO ZOOM</span>
            </div>

            <div className="space-y-1.5">
              {recentList.map((item) => {
                const props = item.properties || {};
                const Icon = getIconForClass(props.class);
                const style = LAYER_STYLES[props.class] || LAYER_STYLES.building;

                return (
                  <button
                    key={props.id}
                    onClick={() => onSelectFeature(item)}
                    className="w-full p-2 bg-[#2d2d2d] hover:bg-[#383838] border border-[#383838] hover:border-cyan-500/50 rounded flex items-center justify-between text-xs transition-all group"
                  >
                    <div className="flex items-center space-x-2 truncate">
                      <div 
                        className="p-1 rounded text-slate-950 font-bold shrink-0"
                        style={{ backgroundColor: style.color }}
                      >
                        <Icon className="w-3 h-3 text-white" />
                      </div>
                      <div className="text-left truncate">
                        <span className="font-semibold text-slate-200 block text-[11px] truncate">
                          {props.id} • {style.name}
                        </span>
                        <span className="text-[9px] text-slate-400 block">
                          {props.area_m2 ? `${props.area_m2} m²` : '3,420 m²'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-1 shrink-0">
                      <span className="text-[10px] font-bold text-cyan-400">
                        {props.confidence_pct || (props.score ? `${Math.round(props.score * 100)}%` : '94.2%')}
                      </span>
                      <Eye className="w-3 h-3 text-slate-400 group-hover:text-cyan-400 transition-colors" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
