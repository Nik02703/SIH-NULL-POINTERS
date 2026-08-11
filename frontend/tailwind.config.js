/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gis: {
          bg: '#080c14',
          card: '#0f1726',
          panel: '#131c2e',
          border: '#1e293d',
          hover: '#1a263c',
          text: '#e2e8f0',
          muted: '#94a3b8',
          accent: '#06b6d4', // cyan-500
          accentGlow: 'rgba(6, 182, 212, 0.15)',
        },
        detection: {
          building: '#ef4444',    // Red-500
          road: '#3b82f6',        // Blue-500
          infra: '#a855f7',       // Purple-500
          construction: '#f59e0b',// Amber-500
          vegetation: '#10b981',  // Emerald-500
          water: '#06b6d4',       // Cyan-500
        }
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'gis-glow': '0 0 15px rgba(6, 182, 212, 0.25)',
        'panel': '0 10px 30px -10px rgba(0, 0, 0, 0.7)',
      }
    },
  },
  plugins: [],
}
