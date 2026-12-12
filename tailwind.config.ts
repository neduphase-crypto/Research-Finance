import type { Config } from 'tailwindcss'
export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: { extend: {
    colors: { navy: '#101C2C', slatenavy: '#1D2D42', gold: '#C5A46D', goldtext: '#8A6A2F', warm: '#F5F6F3', grey: '#5B6B80', pos: '#168568', neg: '#B84444', line: '#DCE3EA' },
    fontFamily: { serif: ['var(--font-serif)', 'serif'], sans: ['var(--font-sans)', 'sans-serif'], mono: ['var(--font-mono)', 'monospace'] },
  } },
} satisfies Config
