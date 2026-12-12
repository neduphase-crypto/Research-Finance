import Link from 'next/link'
import { redirect } from 'next/navigation'
import { supabaseServer } from '@/lib/supabase'
import { SECTIONS } from '@/lib/content'

async function signOut() {
  'use server'
  await supabaseServer().auth.signOut()
  redirect('/admin/login')
}

export default async function Dashboard() {
  const sb = supabaseServer()
  const entries = Object.entries(SECTIONS)
  const results = await Promise.all(entries.map(([, s]) => sb.from(s.table).select('id,title,status,updated_at,published_at')))
  const now = new Date().toISOString()
  const recent = entries
    .flatMap(([key, s], i) => (results[i].data ?? []).map((r: any) => ({ ...r, key, section: s.title })))
    .sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at)))
    .slice(0, 8)
  const linkBtn = 'rounded border border-line bg-white px-3 py-1'
  return (
    <div className="mx-auto max-w-[1200px] px-6 py-10">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl">Dashboard</h1>
        <form action={signOut}><button className="rounded border border-line px-3 py-1 text-sm">Sign out</button></form>
      </div>
      <p className="mt-6 flex flex-wrap gap-3 text-sm">
        <Link href="/admin/files" className={linkBtn}>Files &amp; media library</Link>
        <Link href="/admin/messages" className={linkBtn}>Contact messages</Link>
        <Link href="/admin/about" className={linkBtn}>Edit About page</Link>
        <Link href="/admin/integrations" className={linkBtn}>API status</Link>
        <Link href="/admin/watchlist" className={linkBtn}>Watchlist</Link>
        <Link href="/admin/audit" className={linkBtn}>Audit log</Link>
      </p>
      <ul className="mt-8 grid gap-4 md:grid-cols-2">
        {entries.map(([key, s], i) => {
          const rows = (results[i].data ?? []) as any[]
          const live = rows.filter((r) => r.status === 'published' && (!r.published_at || r.published_at <= now)).length
          const scheduled = rows.filter((r) => r.status === 'published' && r.published_at && r.published_at > now).length
          const n = (st: string) => rows.filter((r) => r.status === st).length
          return (
            <li key={key} className="rounded-xl border border-line bg-white p-5">
              <h2 className="font-serif text-xl">{s.title}</h2>
              {results[i].error && <p role="alert" className="mt-2 text-sm text-neg">{results[i].error!.message}</p>}
              <p className="mt-2 font-mono text-sm text-grey">{live} published · {scheduled} scheduled · {n('draft')} drafts · {n('archived')} archived</p>
              <div className="mt-4 flex gap-3 text-sm">
                <Link href={`/admin/${key}`} className="rounded border border-line px-3 py-1">Manage</Link>
                <Link href={`/admin/${key}/new`} className="rounded bg-navy px-3 py-1 text-warm">New</Link>
              </div>
            </li>
          )
        })}
      </ul>
      <h2 className="mt-10 font-serif text-2xl">Recent updates</h2>
      <ul className="mt-3 divide-y divide-line rounded-xl border border-line bg-white">
        {recent.length === 0 && <li className="p-4 text-grey">Nothing yet.</li>}
        {recent.map((r) => (
          <li key={`${r.key}-${r.id}`} className="flex flex-wrap items-center justify-between gap-2 p-4 text-sm">
            <Link href={`/admin/${r.key}/${r.id}`} className="hover:underline">{r.title}</Link>
            <span className="font-mono text-xs text-grey">{r.section} · {r.status} · {String(r.updated_at).slice(0, 16).replace('T', ' ')}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
