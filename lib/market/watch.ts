import { supabaseServer } from '@/lib/supabase'
import { WATCH } from './index'
import type { Instrument } from './types'

// Reads the admin-managed watchlist. Falls back to the built-in list if the table is missing or empty.
export async function getWatchlist(): Promise<{ all: Instrument[]; home: Instrument[] }> {
  const { data, error } = await supabaseServer().from('watchlist').select('symbol,name,show_on_home').order('sort_order').order('created_at')
  if (error || !data || data.length === 0) return { all: WATCH, home: WATCH.slice(0, 4) }
  const all = data.map((r: any) => ({ symbol: r.symbol as string, name: r.name as string }))
  const flagged = data.filter((r: any) => r.show_on_home).map((r: any) => ({ symbol: r.symbol as string, name: r.name as string }))
  return { all, home: flagged.length > 0 ? flagged : all.slice(0, 4) }
}
