import { z } from 'zod'
import type { MarketProvider, Quote, NewsItem, Reason, Instrument } from './types'

const BASE = 'https://finnhub.io/api/v1'
type Got = { ok: true; data: unknown } | { ok: false; reason: Reason }

async function get(path: string): Promise<Got> {
  const key = process.env.FINNHUB_API_KEY
  if (!key) return { ok: false, reason: 'not-configured' }
  try {
    const res = await fetch(BASE + path, { headers: { 'X-Finnhub-Token': key }, next: { revalidate: 300 } })
    if (res.status === 429) return { ok: false, reason: 'rate-limited' }
    if (!res.ok) return { ok: false, reason: 'unavailable' }
    return { ok: true, data: await res.json() }
  } catch {
    return { ok: false, reason: 'unavailable' }
  }
}

const QuoteSchema = z.object({ c: z.number(), d: z.number().nullable(), dp: z.number().nullable(), t: z.number() })
const NewsSchema = z.array(z.object({ id: z.number(), headline: z.string(), source: z.string(), url: z.string(), datetime: z.number(), category: z.string() }).passthrough())

export const finnhub: MarketProvider = {
  id: 'finnhub',
  label: 'Finnhub',
  async getQuotes(items: Instrument[]) {
    const results = await Promise.all(items.map(async (it) => ({ it, r: await get(`/quote?symbol=${encodeURIComponent(it.symbol)}`) })))
    const quotes: Quote[] = []
    let error: Reason | undefined
    for (const { it, r } of results) {
      if (!r.ok) { error = error ?? r.reason; continue }
      const p = QuoteSchema.safeParse(r.data)
      if (!p.success || p.data.t === 0) { error = error ?? 'unavailable'; continue }
      quotes.push({ symbol: it.symbol, name: it.name, price: p.data.c, change: p.data.d ?? 0, changePercent: p.data.dp ?? 0, currency: 'USD', asOf: new Date(p.data.t * 1000).toISOString(), source: 'Finnhub' })
    }
    return { quotes, error: quotes.length === 0 ? error : undefined }
  },
  async getNews(category: string) {
    const r = await get(`/news?category=${encodeURIComponent(category)}`)
    if (!r.ok) return { items: [], error: r.reason }
    const p = NewsSchema.safeParse(r.data)
    if (!p.success) return { items: [], error: 'unavailable' as Reason }
    const items: NewsItem[] = p.data
      .filter((n) => /^https?:\/\//.test(n.url))
      .slice(0, 20)
      .map((n) => ({ id: String(n.id), headline: n.headline, source: n.source, url: n.url, category: n.category, publishedAt: new Date(n.datetime * 1000).toISOString() }))
    return { items }
  },
}
