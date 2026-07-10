/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        base: {
          950: '#080D17',
          900: '#0B1120',
          800: '#111A2E',
          700: '#182338',
          600: '#26344E',
        },
        signal: {
          DEFAULT: '#2DD4BF',
          bright: '#5EEAD4',
          dim: '#134E4A',
        },
        alert: {
          DEFAULT: '#F43F5E',
          dim: '#4C1D2B',
        },
        verified: {
          DEFAULT: '#34D399',
          dim: '#123A2C',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 40px -8px rgba(45, 212, 191, 0.35)',
        'glow-alert': '0 0 40px -8px rgba(244, 63, 94, 0.35)',
      },
      keyframes: {
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
        pulseRing: {
          '0%': { transform: 'scale(0.9)', opacity: '0.7' },
          '100%': { transform: 'scale(1.6)', opacity: '0' },
        },
      },
      animation: {
        scan: 'scan 1.6s linear infinite',
        pulseRing: 'pulseRing 1.8s cubic-bezier(0.2,0.6,0.4,1) infinite',
      },
    },
  },
  plugins: [],
};
