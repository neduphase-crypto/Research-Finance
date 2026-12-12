import Link from 'next/link'
import { supabaseServer } from '@/lib/supabase'

type Row = { title: string; slug: string; summary: string | null; category: string | null; tags: string[] | null; published_at: string | null }

export default async function ContentList({ table, title, base, category, tag }: { table: string; title: string; base?: string; category?: string; tag?: string }) {
  const { data, error } = await supabaseServer().from(table)
    .select('title,slug,summary,category,tags,published_at')
    .eq('status', 'published')
    .or('published_at.is.null,published_at.lte.' + new Date().toISOString())
    .order('published_at', { ascending: false })
  const all = (data ?? []) as Row[]
  const cats = Array.from(new Set(all.map((r) => r.category).filter((c): c is string => !!c)))
  const rows = all.filter((r) => (!category || r.category === category) && (!tag || (r.tags ?? []).includes(tag)))
  const chip = 'rounded border px-3 py-1 text-sm'
  return (
    <section className="mx-auto max-w-[1200px] px-6 py-12">
      <h1 className="font-serif text-4xl">{title}</h1>
      {base && (cats.length > 0 || category || tag) && (
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Filter by category">
          <li><Link href={base} className={`${chip} ${!category && !tag ? 'border-navy bg-navy text-warm' : 'border-line bg-white'}`}>All</Link></li>
          {cats.map((c) => <li key={c}><Link href={`${base}?category=${encodeURIComponent(c)}`} className={`${chip} ${c === category ? 'border-navy bg-navy text-warm' : 'border-line bg-white'}`}>{c}</Link></li>)}
          {tag && <li><span className={`${chip} border-gold`}>Tag: {tag}</span></li>}
        </ul>
      )}
      {error && <p role="alert" className="mt-6 text-neg">Could not load content. Please try again later.</p>}
      {!error && rows.length === 0 && <p className="mt-6 text-grey">Nothing published yet.</p>}
      <ul className="mt-8 grid gap-4 md:grid-cols-2">
        {rows.map((p) => (
          <li key={p.slug} className="rounded-xl border border-line bg-white p-5">
            {p.category && <p className="text-xs uppercase tracking-wide text-goldtext">{p.category}</p>}
            <h2 className="mt-1 font-serif text-xl">{base ? <Link href={`${base}/${p.slug}`} className="hover:underline">{p.title}</Link> : p.title}</h2>
            {p.summary && <p className="mt-2 text-sm text-grey">{p.summary}</p>}
            {p.published_at && <p className="mt-3 font-mono text-xs text-grey">{new Date(p.published_at).toISOString().slice(0, 10)}</p>}
          </li>
        ))}
      </ul>
    </section>
  )
}
