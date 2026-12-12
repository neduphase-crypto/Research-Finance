import Link from 'next/link'
import { provider, WATCH, fmtTime } from '@/lib/market'

export const dynamic = 'force-dynamic'

export default async function Integrations() {
  const configured = !!process.env.FINNHUB_API_KEY
  const started = Date.now()
  const r = await provider.getQuotes(WATCH.slice(0, 1))
  const ms = Date.now() - started
  const ok = r.quotes.length > 0
  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <p className="text-sm"><Link href="/admin" className="text-gold">Dashboard</Link></p>
      <h1 className="mt-2 font-serif text-3xl">API integrations</h1>
      <div className="mt-6 rounded-xl border border-line bg-white p-5">
        <h2 className="font-serif text-xl">{provider.label}</h2>
        <p className="mt-2 text-sm">API key: <strong>{configured ? 'configured' : 'missing'}</strong> (the value is never shown)</p>
        <p className="mt-1 text-sm">Connection test: <strong className={ok ? 'text-pos' : 'text-neg'}>{ok ? 'working' : `failing (${r.error ?? 'unknown'})`}</strong> · {ms} ms</p>
        {ok && <p className="mt-1 font-mono text-xs text-grey">Latest {r.quotes[0].symbol} quote: {fmtTime(r.quotes[0].asOf)}</p>}
        {!configured && <p className="mt-3 text-sm text-grey">Add FINNHUB_API_KEY in Vercel under Settings, then Environment Variables, and redeploy.</p>}
      </div>
    </div>
  )
}
