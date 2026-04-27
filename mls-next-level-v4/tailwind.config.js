/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        accent: {
          DEFAULT: '#d4ff00',
          dim: '#a0c000',
        },
        ink: {
          0: '#000000',
          1: '#050505',
          2: '#0d0d0d',
          3: '#161616',
          4: '#1f1f1f',
          5: '#2a2a2a',
        },
        signal: {
          good: '#4ade80',
          warn: '#facc15',
          bad: '#f87171',
        },
      },
      fontFamily: {
        sans: ['"DM Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
  safelist: [
    'text-signal-good',
    'text-signal-warn',
    'text-signal-bad',
    'text-neutral-500',
    'bg-signal-good',
    'bg-signal-warn',
    'bg-signal-bad',
  ],
}
