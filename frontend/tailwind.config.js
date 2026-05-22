export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      screens: {
        xs: '320px',
      },
      colors: {
        surface: '#E8ECEF',
        accent: '#00F5C4',
        accent2: '#A0AABB',
        pane: 'rgba(255,255,255,0.08)',
        background: '#1A1E23',
        backgroundMid: '#232B32',
        textPrimary: '#FFFFFF',
        textSecondary: '#A0AABB',
        danger: '#FC8181',
        warning: '#F6AD55',
      },
      boxShadow: {
        glow: '0 0 40px rgba(0, 245, 196, 0.22)',
      },
      fontFamily: {
        sans: ['DM Sans', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Syne', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['DM Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
};
