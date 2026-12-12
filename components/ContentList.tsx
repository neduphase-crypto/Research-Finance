import Link from 'next/link'
import { supabaseServer } from '@/lib/supabase'
export default async function ContentList({ table, title, base }: { table: string; title: string; base?: string }) {
  const { data, error } = await supabaseServer().from(table).select('title,slug,summary,category,published_at').order('published_at', { ascending: false })
  return (
    <section className="mx-auto max-w-[1200px] px-6 py-12">
      <h1 className="font-serif text-4xl">{title}</h1>
      {error && <p role="alert" className="mt-6 text-neg">Could not load content. Please try again later.</p>}
      {!error && !data?.length && <p className="mt-6 text-grey">Nothing published yet.</p>}
      <ul className="mt-8 grid gap-4 md:grid-cols-2">
        {data?.map((p) => (
          <li key={p.slug} className="rounded-xl border border-line bg-white p-5">
            {p.category && <p className="text-xs uppercase tracking-wide text-gold">{p.category}</p>}
            <h2 className="mt-1 font-serif text-xl">{base ? <Link href={`${base}/${p.slug}`} className="hover:underline">{p.title}</Link> : p.title}</h2>
            {p.summary && <p className="mt-2 text-sm text-grey">{p.summary}</p>}
            {p.published_at && <p className="mt-3 font-mono text-xs text-grey">{new Date(p.published_at).toISOString().slice(0, 10)}</p>}
          </li>
        ))}
      </ul>
    </section>
  )
}
