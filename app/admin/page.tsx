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
  const results = await Promise.all(entries.map(([, s]) => sb.from(s.table).select('status')))
  return (
    <div className="mx-auto max-w-[1200px] px-6 py-10">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl">Dashboard</h1>
        <form action={signOut}><button className="rounded border border-line px-3 py-1 text-sm">Sign out</button></form>
      </div>
      <p className="mt-6 flex flex-wrap gap-3 text-sm"><Link href="/admin/files" className="rounded border border-line bg-white px-3 py-1">Files &amp; media library</Link><Link href="/admin/messages" className="rounded border border-line bg-white px-3 py-1">Contact messages</Link><Link href="/admin/about" className="rounded border border-line bg-white px-3 py-1">Edit About page</Link><Link href="/admin/integrations" className="rounded border border-line bg-white px-3 py-1">API status</Link></p>
      <ul className="mt-8 grid gap-4 md:grid-cols-2">
        {entries.map(([key, s], i) => {
          const rows = results[i].data ?? []
          const n = (st: string) => rows.filter((r: any) => r.status === st).length
          return (
            <li key={key} className="rounded-xl border border-line bg-white p-5">
              <h2 className="font-serif text-xl">{s.title}</h2>
              {results[i].error && <p role="alert" className="mt-2 text-sm text-neg">{results[i].error!.message}</p>}
              <p className="mt-2 font-mono text-sm text-grey">{n('published')} published · {n('draft')} drafts · {n('archived')} archived</p>
              <div className="mt-4 flex gap-3 text-sm">
                <Link href={`/admin/${key}`} className="rounded border border-line px-3 py-1">Manage</Link>
                <Link href={`/admin/${key}/new`} className="rounded bg-navy px-3 py-1 text-warm">New</Link>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
