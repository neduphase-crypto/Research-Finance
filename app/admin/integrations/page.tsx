import Link from 'next/link'
import { provider, WATCH, fmtTime } from '@/lib/market'
import { getIndicators, fredDiagnose } from '@/lib/market/fred'

export const dynamic = 'force-dynamic'

export default async function Integrations() {
  const t1 = Date.now()
  const r = await provider.getQuotes(WATCH.slice(0, 1))
  const ms1 = Date.now() - t1
  const t2 = Date.now()
  const f = await getIndicators()
  const ms2 = Date.now() - t2
  const okM = r.quotes.length > 0, okF = f.items.length > 0
  const d = okF ? null : await fredDiagnose()
  const box = 'mt-6 rounded-xl border border-line bg-white p-5'
  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <p className="text-sm"><Link href="/admin" className="text-goldtext">Dashboard</Link></p>
      <h1 className="mt-2 font-serif text-3xl">API integrations</h1>
      <div className={box}>
        <h2 className="font-serif text-xl">{provider.label} (market data and news)</h2>
        <p className="mt-2 text-sm">API key: <strong>{process.env.FINNHUB_API_KEY ? 'configured' : 'missing'}</strong> (never shown)</p>
        <p className="mt-1 text-sm">Connection test: <strong className={okM ? 'text-pos' : 'text-neg'}>{okM ? 'working' : `failing (${r.error ?? 'unknown'})`}</strong> · {ms1} ms</p>
        {okM && <p className="mt-1 font-mono text-xs text-grey">Latest {r.quotes[0].symbol} quote: {fmtTime(r.quotes[0].asOf)}</p>}
      </div>
      <div className={box}>
        <h2 className="font-serif text-xl">FRED (rates and economy)</h2>
        <p className="mt-2 text-sm">API key: <strong>{process.env.FRED_API_KEY ? 'configured' : 'missing'}</strong> (never shown)</p>
        <p className="mt-1 text-sm">Connection test: <strong className={okF ? 'text-pos' : 'text-neg'}>{okF ? `working (${f.items.length} of 5 series)` : `failing (${f.error ?? 'unknown'})`}</strong> · {ms2} ms</p>
        {d && d.configured && <p className="mt-2 text-sm">FRED replied: HTTP {d.status}{d.message ? ` · ${d.message}` : ''} · key length {d.length} (a FRED key has 32 characters){d.rawLength !== d.length ? ' · extra spaces or quotes were removed' : ''}</p>}
        {!process.env.FRED_API_KEY && <p className="mt-3 text-sm text-grey">Add FRED_API_KEY in Vercel under Settings, then Environment Variables, and redeploy.</p>}
      </div>
    </div>
  )
}
