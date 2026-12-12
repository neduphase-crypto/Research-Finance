import { notFound } from 'next/navigation'
const titles: Record<string, string> = {
  research: 'Research', 'financial-models': 'Financial Models', 'portfolio-strategies': 'Portfolio & Strategies',
  'market-intelligence': 'Market Intelligence', blog: 'Blog & Insights', publications: 'Publications & Media', about: 'About', contact: 'Contact',
}
export const dynamicParams = false
export function generateStaticParams() { return Object.keys(titles).map((section) => ({ section })) }
export default function Section({ params }: { params: { section: string } }) {
  const title = titles[params.section]
  if (!title) notFound()
  return (
    <section className="mx-auto max-w-[1200px] px-6 py-16">
      <h1 className="font-serif text-4xl">{title}</h1>
      <p className="mt-4 text-grey">This section is coming soon.</p>
    </section>
  )
}
