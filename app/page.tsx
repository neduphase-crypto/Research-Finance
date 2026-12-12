import Link from 'next/link'
import { supabaseServer } from '@/lib/supabase'

async function featured(table: string) {
  const { data } = await supabaseServer().from(table).select('title,slug,summary').eq('featured', true).order('published_at', { ascending: false }).limit(3)
  return (data ?? []) as { title: string; slug: string; summary: string | null }[]
}

export default async function Home() {
  const [research, models, posts] = await Promise.all([featured('research'), featured('financial_models'), featured('blog_posts')])
  const blocks = [
    { title: 'Featured Research', items: research, base: '/research' },
    { title: 'Featured Financial Models', items: models, base: '/financial-models' },
    { title: 'Featured Insights', items: posts, base: '/blog' },
  ]
  return (
    <>
      <section className="bg-navy text-warm">
        <div className="mx-auto max-w-[1200px] px-6 py-24">
          <h1 className="max-w-3xl font-serif text-5xl">Investment research and financial intelligence.</h1>
          <p className="mt-4 max-w-xl text-warm/80">Equity research, financial models and portfolio strategy.</p>
          <div className="mt-8 flex gap-4">
            <Link href="/research" className="rounded-lg bg-gold px-5 py-2.5 font-medium text-navy">Read research</Link>
            <Link href="/financial-models" className="rounded-lg border border-gold px-5 py-2.5 text-gold">View models</Link>
          </div>
        </div>
      </section>
      {blocks.map((b) => (
        <section key={b.title} className="mx-auto max-w-[1200px] px-6 pt-12">
          <div className="flex items-baseline justify-between"><h2 className="font-serif text-3xl">{b.title}</h2><Link href={b.base} className="text-sm text-gold">View all</Link></div>
          {b.items.length === 0 ? <p className="mt-4 text-grey">Nothing featured yet.</p> : (
            <ul className="mt-5 grid gap-4 md:grid-cols-3">
              {b.items.map((i) => (
                <li key={i.slug} className="rounded-xl border border-line bg-white p-5">
                  <h3 className="font-serif text-lg"><Link href={`${b.base}/${i.slug}`} className="hover:underline">{i.title}</Link></h3>
                  {i.summary && <p className="mt-2 text-sm text-grey">{i.summary}</p>}
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </>
  )
}
