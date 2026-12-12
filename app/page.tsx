import Link from 'next/link'
import { supabaseServer } from '@/lib/supabase'
import { SECTIONS } from '@/lib/content'
import { provider, REASONS, fmtTime } from '@/lib/market'
import { getWatchlist } from '@/lib/market/watch'

async function featured(table: string) {
  const { data } = await supabaseServer().from(table).select('title,slug,summary')
    .eq('featured', true).eq('status', 'published')
    .or('published_at.is.null,published_at.lte.' + new Date().toISOString())
    .order('published_at', { ascending: false }).limit(3)
  return (data ?? []) as { title: string; slug: string; summary: string | null }[]
}

export default async function Home() {
  const secs = Object.values(SECTIONS)
  const { home } = await getWatchlist()
  const [lists, q] = await Promise.all([Promise.all(secs.map((s) => featured(s.table))), provider.getQuotes(home)])
  const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
  const blocks = secs.map((s, i) => ({ ...s, items: lists[i] })).filter((b) => b.items.length > 0)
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
      <section className="mx-auto max-w-[1200px] px-6 pt-12" aria-label="Market snapshot">
        <div className="flex items-baseline justify-between"><h2 className="font-serif text-3xl">Market snapshot</h2><Link href="/market-intelligence" className="text-sm text-goldtext">Market Intelligence</Link></div>
        {q.quotes.length > 0 ? (
          <>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {q.quotes.map((x) => (
                <li key={x.symbol} className="rounded-xl border border-line bg-white p-4">
                  <p className="text-sm text-grey">{x.name}</p>
                  <p className="mt-1 font-mono text-xl">{usd.format(x.price)}</p>
                  <p className={`font-mono text-sm ${x.change >= 0 ? 'text-pos' : 'text-neg'}`}>{x.change >= 0 ? '▲ +' : '▼ '}{x.changePercent.toFixed(2)}%</p>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-grey">Source: {provider.label}. Delayed or last close, not live. As of {fmtTime(q.quotes[0].asOf)}.</p>
          </>
        ) : <p className="mt-4 text-sm text-grey">{q.error ? REASONS[q.error] : REASONS.unavailable}</p>}
      </section>
      {blocks.length === 0 && <p className="mx-auto max-w-[1200px] px-6 pt-12 text-grey">Featured content will appear here.</p>}
      {blocks.map((b) => (
        <section key={b.path} className="mx-auto max-w-[1200px] px-6 pt-12">
          <div className="flex items-baseline justify-between"><h2 className="font-serif text-3xl">Featured: {b.title}</h2><Link href={b.path} className="text-sm text-goldtext">View all</Link></div>
          <ul className="mt-5 grid gap-4 md:grid-cols-3">
            {b.items.map((i) => (
              <li key={i.slug} className="rounded-xl border border-line bg-white p-5">
                <h3 className="font-serif text-lg"><Link href={`${b.path}/${i.slug}`} className="hover:underline">{i.title}</Link></h3>
                {i.summary && <p className="mt-2 text-sm text-grey">{i.summary}</p>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}
