import type { Config } from 'tailwindcss'
export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: { extend: {
    colors: { navy: '#101C2C', slatenavy: '#1D2D42', gold: '#C5A46D', warm: '#F5F6F3', grey: '#64748B', pos: '#168568', neg: '#C65353', line: '#DCE3EA' },
    fontFamily: { serif: ['var(--font-serif)', 'serif'], sans: ['var(--font-sans)', 'sans-serif'], mono: ['var(--font-mono)', 'monospace'] },
  } },
} satisfies Config
