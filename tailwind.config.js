/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: { 950: '#05080f', 900: '#0a1020', 800: '#101a30', 700: '#18264a', 600: '#243660' },
        steel: { 500: '#64748b', 600: '#475569', 700: '#334155', 800: '#1e293b' },
        neon: { cyan: '#22d3ee', green: '#34d399', amber: '#fbbf24', red: '#f87171', violet: '#a78bfa', pink: '#f472b6' },
      },
      fontFamily: {
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
        sans: ['ui-sans-serif', 'system-ui', 'Segoe UI', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 24px rgba(34, 211, 238, 0.25)',
        panel: '0 30px 80px -30px rgba(0, 0, 0, 0.9)',
      },
      letterSpacing: {
        wide2: '0.18em',
      },
    },
  },
  plugins: [],
};
