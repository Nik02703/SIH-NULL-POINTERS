export const LAYER_STYLES = {
  building: {
    color: '#ef4444',       // Red-500
    fillColor: '#ef4444',
    fillOpacity: 0.45,
    weight: 2,
    dashArray: null,
    name: 'Buildings / Built-up',
    badgeBg: 'bg-red-500/10 text-red-400 border-red-500/30',
  },
  road: {
    color: '#3b82f6',       // Blue-500
    fillColor: '#3b82f6',
    fillOpacity: 0.5,
    weight: 3,
    dashArray: '4, 4',
    name: 'Roads / Mobility',
    badgeBg: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
  },
  infrastructure: {
    color: '#a855f7',       // Purple-500
    fillColor: '#a855f7',
    fillOpacity: 0.45,
    weight: 2,
    dashArray: null,
    name: 'Infrastructure / Industrial',
    badgeBg: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
  },
  construction: {
    color: '#f59e0b',       // Amber-500
    fillColor: '#f59e0b',
    fillOpacity: 0.5,
    weight: 2,
    dashArray: '6, 3',
    name: 'Construction Areas',
    badgeBg: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
  },
  vegetation: {
    color: '#10b981',       // Emerald-500
    fillColor: '#10b981',
    fillOpacity: 0.25,
    weight: 1,
    dashArray: null,
    name: 'Vegetation / Forest',
    badgeBg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  },
  water: {
    color: '#06b6d4',       // Cyan-500
    fillColor: '#06b6d4',
    fillOpacity: 0.35,
    weight: 1,
    dashArray: null,
    name: 'Water Bodies',
    badgeBg: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
  }
};
