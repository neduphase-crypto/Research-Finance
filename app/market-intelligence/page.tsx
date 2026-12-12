import Link from 'next/link'
import { provider, NEWS_TABS, REASONS, fmtTime } from '@/lib/market'
import { getWatchlist } from '@/lib/market/watch'
import { getIndicators } from '@/lib/market/fred'

export const metadata = { title: 'Market Intelligence' }

export default async function Market({ searchParams }: { searchParams: { cat?: string } }) {
  const cat = NEWS_TABS.find((t) => t.id === searchParams.cat)?.id ?? 'general'
  const { all } = await getWatchlist()
  const [q, n, ind] = await Promise.all([provider.getQuotes(all), provider.getNews(cat), getIndicators()])
  const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
  return (
    <section className="mx-auto max-w-[1200px] px-6 py-12">
      <h1 className="font-serif text-4xl">Market Intelligence</h1>
      <p className="mt-2 text-sm text-grey">Market data may be delayed or show the last close, and is refreshed at most every 5 minutes. It is not live and not investment advice.</p>

      <h2 className="mt-10 font-serif text-2xl">Markets</h2>
      {q.error && <p role="alert" className="mt-3 text-sm text-neg">{REASONS[q.error]}</p>}
      {q.quotes.length > 0 && (
        <div className="mt-4 overflow-x-auto rounded-xl border border-line bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-xs uppercase text-grey"><tr><th className="p-3">Instrument</th><th className="p-3">Price (USD)</th><th className="p-3">Change</th><th className="p-3">As of</th></tr></thead>
            <tbody>
              {q.quotes.map((x) => (
                <tr key={x.symbol} className="border-b border-line last:border-0">
                  <td className="p-3">{x.name} <span className="font-mono text-xs text-grey">{x.symbol}</span></td>
                  <td className="p-3 font-mono">{usd.format(x.price)}</td>
                  <td className={`p-3 font-mono ${x.change >= 0 ? 'text-pos' : 'text-neg'}`}>{x.change >= 0 ? '▲ +' : '▼ '}{x.changePercent.toFixed(2)}%</td>
                  <td className="p-3 font-mono text-xs text-grey">{fmtTime(x.asOf)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-2 text-xs text-grey">Source: {provider.label}.</p>

      <h2 className="mt-10 font-serif text-2xl">Rates and economy</h2>
      {ind.error && <p role="alert" className="mt-3 text-sm text-neg">{ind.error === 'not-configured' ? 'Economic indicators are not configured yet.' : REASONS[ind.error]}</p>}
      {ind.items.length > 0 && (
        <div className="mt-4 overflow-x-auto rounded-xl border border-line bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-xs uppercase text-grey"><tr><th className="p-3">Indicator</th><th className="p-3">Latest</th><th className="p-3">Period</th><th className="p-3">Frequency</th></tr></thead>
            <tbody>
              {ind.items.map((x) => (
                <tr key={x.id} className="border-b border-line last:border-0">
                  <td className="p-3">{x.label}</td>
                  <td className="p-3 font-mono">{x.value.toFixed(2)}%</td>
                  <td className="p-3 font-mono text-xs text-grey">{x.period}</td>
                  <td className="p-3 text-grey">{x.frequency}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-2 text-xs text-grey">Source: Federal Reserve Economic Data (FRED), Federal Reserve Bank of St. Louis. Published figures can be revised.</p>

      <h2 className="mt-10 font-serif text-2xl">News</h2>
      <ul className="mt-3 flex flex-wrap gap-2 text-sm" aria-label="News categories">
        {NEWS_TABS.map((t) => (
          <li key={t.id}><Link href={`/market-intelligence?cat=${t.id}`} className={`rounded border px-3 py-1 ${t.id === cat ? 'border-navy bg-navy text-warm' : 'border-line bg-white'}`}>{t.label}</Link></li>
        ))}
      </ul>
      {n.error && <p role="alert" className="mt-4 text-sm text-neg">{REASONS[n.error]}</p>}
      <ul className="mt-4 divide-y divide-line rounded-xl border border-line bg-white">
        {n.items.map((a) => (
          <li key={a.id} className="p-4">
            <a href={a.url} target="_blank" rel="noopener noreferrer" className="font-medium hover:underline">{a.headline}</a>
            <p className="mt-1 font-mono text-xs text-grey">{a.source} · {fmtTime(a.publishedAt)} · {a.category}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
