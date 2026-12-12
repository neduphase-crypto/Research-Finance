import Link from 'next/link'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { supabaseServer } from '@/lib/supabase'
import { logAudit } from '@/lib/audit'

async function save(fd: FormData) {
  'use server'
  const body = String(fd.get('body') ?? '').slice(0, 20000)
  const { error } = await supabaseServer().from('site_settings').upsert({ key: 'about', value: { body } })
  if (!error) await logAudit('update', 'about', 'about')
  revalidatePath('/about')
  redirect('/admin/about' + (error ? '?err=' + encodeURIComponent(error.message) : '?saved=1'))
}

export default async function EditAbout({ searchParams }: { searchParams: { saved?: string; err?: string } }) {
  const { data } = await supabaseServer().from('site_settings').select('value').eq('key', 'about').maybeSingle()
  const body = (data?.value as { body?: string } | null)?.body ?? ''
  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <p className="text-sm"><Link href="/admin" className="text-goldtext">Dashboard</Link></p>
      <h1 className="mt-2 font-serif text-3xl">Edit About page</h1>
      {searchParams.saved && <p role="status" className="mt-4 text-sm text-pos">Saved.</p>}
      {searchParams.err && <p role="alert" className="mt-4 rounded border border-neg p-3 text-sm text-neg">{searchParams.err}</p>}
      <form action={save} className="mt-6 grid gap-3 rounded-xl border border-line bg-white p-5">
        <textarea name="body" rows={16} defaultValue={body} className="rounded border border-line p-2" />
        <button className="w-fit rounded-lg bg-navy px-4 py-2 text-warm">Save</button>
      </form>
    </div>
  )
}
