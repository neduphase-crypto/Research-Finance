import Link from 'next/link'
import { supabaseServer } from '@/lib/supabase'

export default async function Audit() {
  const { data, error } = await supabaseServer().from('audit_log').select('id,at,actor_email,action,section,item_id,title').order('at', { ascending: false }).limit(100)
  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <p className="text-sm"><Link href="/admin" className="text-goldtext">Dashboard</Link></p>
      <h1 className="mt-2 font-serif text-3xl">Audit log</h1>
      <p className="mt-1 text-sm text-grey">The latest 100 admin actions.</p>
      {error && <p role="alert" className="mt-4 text-sm text-neg">{error.message}</p>}
      <div className="mt-6 overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-xs uppercase text-grey"><tr><th className="p-3">When (UTC)</th><th className="p-3">Who</th><th className="p-3">Action</th><th className="p-3">Where</th><th className="p-3">Item</th></tr></thead>
          <tbody>
            {data?.length === 0 && <tr><td className="p-3 text-grey" colSpan={5}>No actions recorded yet.</td></tr>}
            {data?.map((r: any) => (
              <tr key={r.id} className="border-b border-line last:border-0">
                <td className="p-3 font-mono text-xs">{String(r.at).slice(0, 16).replace('T', ' ')}</td>
                <td className="p-3">{r.actor_email ?? 'unknown'}</td>
                <td className="p-3">{r.action}</td>
                <td className="p-3">{r.section}</td>
                <td className="p-3">{r.title ?? String(r.item_id).slice(0, 8)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
