import Link from 'next/link'
import { supabaseServer } from '@/lib/supabase'

export default async function Messages() {
  const { data, error } = await supabaseServer().from('contact_submissions').select('id,name,email,message,created_at').order('created_at', { ascending: false }).limit(100)
  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <p className="text-sm"><Link href="/admin" className="text-goldtext">Dashboard</Link></p>
      <h1 className="mt-2 font-serif text-3xl">Contact messages</h1>
      {error && <p role="alert" className="mt-4 text-sm text-neg">{error.message}</p>}
      <ul className="mt-6 space-y-3">
        {data?.length === 0 && <li className="text-grey">No messages yet.</li>}
        {data?.map((m: any) => (
          <li key={m.id} className="rounded-xl border border-line bg-white p-4">
            <p className="text-sm"><strong>{m.name}</strong> · <a href={`mailto:${m.email}`} className="text-goldtext">{m.email}</a> · <span className="font-mono text-xs text-grey">{String(m.created_at).slice(0, 16).replace('T', ' ')}</span></p>
            <p className="mt-2 whitespace-pre-wrap text-sm">{m.message}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
