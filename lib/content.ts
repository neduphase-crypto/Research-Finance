export const SECTIONS = {
  blog: { table: 'blog_posts', title: 'Blog & Insights', path: '/blog' },
  research: { table: 'research', title: 'Research', path: '/research' },
  'financial-models': { table: 'financial_models', title: 'Financial Models', path: '/financial-models' },
  'portfolio-strategies': { table: 'portfolio_projects', title: 'Portfolio & Strategies', path: '/portfolio-strategies' },
} as const
export type SectionKey = keyof typeof SECTIONS
export const isSection = (s: string): s is SectionKey => Object.prototype.hasOwnProperty.call(SECTIONS, s)
