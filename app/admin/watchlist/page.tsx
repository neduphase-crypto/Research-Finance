import Link from 'next/link'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { supabaseServer } from '@/lib/supabase'
import { provider } from '@/lib/market'
import { logAudit } from '@/lib/audit'

const Add = z.object({ symbol: z.string().trim().toUpperCase().regex(/^[A-Z0-9.\-]{1,12}$/), name: z.string().trim().min(1).max(80) })
const go = (m?: string) => redirect('/admin/watchlist' + (m ? '?err=' + encodeURIComponent(m) : ''))

async function add(fd: FormData) {
  'use server'
  const p = Add.safeParse({ symbol: fd.get('symbol'), name: fd.get('name') })
  if (!p.success) return go('Enter a symbol such as AAPL and a display name.')
  const q = await provider.getQuotes([p.data])
  if (q.quotes.length === 0) return go('No data for this symbol. Free plans cover US-listed symbols.')
  const sb = supabaseServer()
  const { data: last } = await sb.from('watchlist').select('sort_order').order('sort_order', { ascending: false }).limit(1)
  const { error } = await sb.from('watchlist').insert({ ...p.data, sort_order: ((last?.[0] as any)?.sort_order ?? 0) + 1 })
  if (!error) await logAudit('add', 'watchlist', p.data.symbol, p.data.name)
  revalidatePath('/', 'layout')
  return go(error ? error.message : undefined)
}
async function toggle(fd: FormData) {
  'use server'
  const { error } = await supabaseServer().from('watchlist').update({ show_on_home: fd.get('show') === '1' }).eq('id', String(fd.get('id')))
  revalidatePath('/', 'layout')
  return go(error?.message)
}
async function remove(fd: FormData) {
  'use server'
  const { error } = await supabaseServer().from('watchlist').delete().eq('id', String(fd.get('id')))
  if (!error) await logAudit('remove', 'watchlist', String(fd.get('id')))
  revalidatePath('/', 'layout')
  return go(error?.message)
}

export default async function Watchlist({ searchParams }: { searchParams: { err?: string } }) {
  const { data, error } = await supabaseServer().from('watchlist').select('id,symbol,name,show_on_home').order('sort_order').order('created_at')
  const msg = searchParams.err ?? error?.message
  const input = 'rounded border border-line p-2'
  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <p className="text-sm"><Link href="/admin" className="text-goldtext">Dashboard</Link></p>
      <h1 className="mt-2 font-serif text-3xl">Watchlist</h1>
      <p className="mt-1 text-sm text-grey">Symbols shown on the Market Intelligence page. Tick Home to show one in the homepage snapshot. Free Finnhub plans cover US-listed symbols.</p>
      {msg && <p role="alert" className="mt-4 rounded border border-neg p-3 text-sm text-neg">{msg}</p>}
      <form action={add} className="mt-6 flex flex-wrap gap-3 rounded-xl border border-line bg-white p-4">
        <input name="symbol" placeholder="Symbol (AAPL)" required maxLength={12} className={input} />
        <input name="name" placeholder="Display name" required maxLength={80} className={`${input} flex-1`} />
        <button className="rounded-lg bg-navy px-4 py-2 text-warm">Add</button>
      </form>
      <ul className="mt-6 divide-y divide-line rounded-xl border border-line bg-white">
        {data?.length === 0 && <li className="p-4 text-grey">The list is empty, so the built-in defaults are in use.</li>}
        {data?.map((r: any) => (
          <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
            <span>{r.name} <span className="ml-2 font-mono text-xs text-grey">{r.symbol}</span></span>
            <div className="flex gap-2">
              <form action={toggle}>
                <input type="hidden" name="id" value={r.id} /><input type="hidden" name="show" value={r.show_on_home ? '0' : '1'} />
                <button className="rounded border border-line px-3 py-1">{r.show_on_home ? 'On homepage: remove' : 'Show on homepage'}</button>
              </form>
              <form action={remove}><input type="hidden" name="id" value={r.id} /><button className="rounded border border-neg px-3 py-1 text-neg">Delete</button></form>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
