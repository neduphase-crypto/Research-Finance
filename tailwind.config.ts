import type { Config } from 'tailwindcss'
export default {
  content: ['./app/**/*.{ts,tsx}'],
  theme: { extend: {
    colors: { navy: '#101C2C', gold: '#C5A46D', warm: '#F5F6F3', grey: '#64748B', line: '#DCE3EA' },
    fontFamily: { serif: ['var(--font-serif)', 'serif'], sans: ['var(--font-sans)', 'sans-serif'] },
  } },
} satisfies Config
