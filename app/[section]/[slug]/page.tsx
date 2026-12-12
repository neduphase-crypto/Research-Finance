import { notFound } from 'next/navigation'
import { supabaseServer } from '@/lib/supabase'
import { SECTIONS, isSection } from '@/lib/content'

async function get(section: string, slug: string) {
  if (!isSection(section)) return null
  const { data } = await supabaseServer().from(SECTIONS[section].table).select('*').eq('slug', slug).maybeSingle()
  return data
}
export async function generateMetadata({ params }: { params: { section: string; slug: string } }) {
  const p = await get(params.section, params.slug)
  return { title: p?.seo_title ?? p?.title, description: p?.seo_description ?? p?.summary }
}
export default async function Detail({ params }: { params: { section: string; slug: string } }) {
  const p = await get(params.section, params.slug)
  if (!p) notFound()
  return (
    <article className="mx-auto max-w-2xl px-6 py-12">
      {p.category && <p className="text-xs uppercase tracking-wide text-gold">{p.category}</p>}
      <h1 className="mt-1 font-serif text-4xl">{p.title}</h1>
      {p.subtitle && <p className="mt-2 text-lg text-grey">{p.subtitle}</p>}
      <p className="mt-3 font-mono text-xs text-grey">{p.published_at?.slice(0, 10)}</p>
      <div className="mt-8 whitespace-pre-wrap leading-7">{p.body}</div>
    </article>
  )
}
