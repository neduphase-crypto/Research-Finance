import { notFound } from 'next/navigation'
import ContentList from '@/components/ContentList'
import { SECTIONS, isSection } from '@/lib/content'

const soon: Record<string, string> = { 'market-intelligence': 'Market Intelligence', publications: 'Publications & Media', about: 'About', contact: 'Contact' }

export default function Section({ params, searchParams }: { params: { section: string }; searchParams: { category?: string; tag?: string } }) {
  const s = params.section
  if (isSection(s)) return <ContentList table={SECTIONS[s].table} title={SECTIONS[s].title} base={SECTIONS[s].path} category={searchParams.category} tag={searchParams.tag} />
  if (!Object.prototype.hasOwnProperty.call(soon, s)) notFound()
  return (
    <section className="mx-auto max-w-[1200px] px-6 py-16">
      <h1 className="font-serif text-4xl">{soon[s]}</h1>
      <p className="mt-4 text-grey">This section is coming soon.</p>
    </section>
  )
}
