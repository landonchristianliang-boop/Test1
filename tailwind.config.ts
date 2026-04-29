import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          0: '#ffffff',
          1: '#e2e8f0',
          2: '#94a3b8',
          3: '#475569',
          4: '#1e293b',
          5: '#0f172a',
          6: '#09090f',
        },
        surface: {
          DEFAULT: '#111118',
          raised: '#16161f',
          overlay: '#1e1e2e',
        },
        accent: '#d4ff00',
        signal: {
          good: '#4ade80',
          warn: '#fbbf24',
          bad: '#f87171',
          info: '#60a5fa',
        },
      },
      fontFamily: {
        sans: ['"DM Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      letterSpacing: {
        widest: '0.15em',
      },
      animation: {
        'pulse-soft': 'pulse-soft 2s ease-in-out infinite',
      },
      keyframes: {
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        },
      },
    },
  },
  plugins: [],
} satisfies Config
