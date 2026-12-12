import { z } from 'zod'
import type { Indicator, Reason } from './types'

type Series = { id: string; label: string; frequency: string; yoy?: boolean }
const SERIES: Series[] = [
  { id: 'DGS2', label: '2-Year Treasury yield', frequency: 'Daily' },
  { id: 'DGS10', label: '10-Year Treasury yield', frequency: 'Daily' },
  { id: 'FEDFUNDS', label: 'Effective federal funds rate', frequency: 'Monthly' },
  { id: 'CPIAUCSL', label: 'Consumer prices (CPI), year over year', frequency: 'Monthly', yoy: true },
  { id: 'UNRATE', label: 'Unemployment rate', frequency: 'Monthly' },
]
const Obs = z.object({ observations: z.array(z.object({ date: z.string(), value: z.string() })) })

const cleanKey = (v?: string) => (v ?? '').trim().replace(/^["']+|["']+$/g, '').trim()

async function rows(id: string): Promise<{ ok: true; rows: { date: string; v: number }[] } | { ok: false; reason: Reason }> {
  const key = cleanKey(process.env.FRED_API_KEY)
  if (!key) return { ok: false, reason: 'not-configured' }
  try {
    const url = `https://api.stlouisfed.org/fred/series/observations?series_id=${id}&api_key=${key}&file_type=json&sort_order=desc&limit=16`
    const res = await fetch(url, { next: { revalidate: 3600 } })
    if (res.status === 429) return { ok: false, reason: 'rate-limited' }
    if (!res.ok) return { ok: false, reason: 'unavailable' }
    const p = Obs.safeParse(await res.json())
    if (!p.success) return { ok: false, reason: 'unavailable' }
    return { ok: true, rows: p.data.observations.filter((o) => o.value !== '.' && !isNaN(Number(o.value))).map((o) => ({ date: o.date, v: Number(o.value) })) }
  } catch {
    return { ok: false, reason: 'unavailable' }
  }
}

export async function getIndicators(): Promise<{ items: Indicator[]; error?: Reason }> {
  const results = await Promise.all(SERIES.map(async (s) => ({ s, r: await rows(s.id) })))
  const items: Indicator[] = []
  let error: Reason | undefined
  for (const { s, r } of results) {
    if (!r.ok) { error = error ?? r.reason; continue }
    const latest = r.rows[0]
    const base = s.yoy ? r.rows[12] : undefined
    if (!latest || (s.yoy && !base)) { error = error ?? 'unavailable'; continue }
    const value = s.yoy && base ? (latest.v / base.v - 1) * 100 : latest.v
    items.push({ id: s.id, label: s.label, value, unit: '%', period: latest.date, frequency: s.frequency, source: 'FRED' })
  }
  return { items, error: items.length === 0 ? error : undefined }
}

// Safe diagnostics for the admin status page. Never returns the key itself.
export async function fredDiagnose() {
  const raw = process.env.FRED_API_KEY ?? ''
  const key = cleanKey(raw)
  if (!key) return { configured: false as const }
  try {
    const res = await fetch(`https://api.stlouisfed.org/fred/series/observations?series_id=DGS10&api_key=${key}&file_type=json&limit=1`, { cache: 'no-store' })
    let message = ''
    try { message = String((await res.json()).error_message ?? '') } catch {}
    return { configured: true as const, length: key.length, rawLength: raw.length, status: res.status, message }
  } catch {
    return { configured: true as const, length: key.length, rawLength: raw.length, status: 0, message: 'The server could not reach FRED.' }
  }
}
