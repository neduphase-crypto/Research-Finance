import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { supabaseServer } from '@/lib/supabase'
import { SECTIONS, isSection } from '@/lib/content'
import { logAudit } from '@/lib/audit'

async function setStatus(fd: FormData) {
  'use server'
  const section = String(fd.get('section')), id = String(fd.get('id')), status = String(fd.get('status'))
  if (!isSection(section) || !['draft', 'published', 'archived'].includes(status)) redirect('/admin')
  const now = new Date().toISOString()
  const { error } = await supabaseServer().from(SECTIONS[section].table)
    .update({ status, published_at: status === 'published' ? now : null, updated_at: now }).eq('id', id)
  if (!error) await logAudit('status: ' + status, section, id)
  revalidatePath('/', 'layout')
  redirect(`/admin/${section}` + (error ? '?err=' + encodeURIComponent(error.message) : ''))
}
async function remove(fd: FormData) {
  'use server'
  const section = String(fd.get('section')), id = String(fd.get('id'))
  if (!isSection(section)) redirect('/admin')
  const { error } = await supabaseServer().from(SECTIONS[section].table).delete().eq('id', id).eq('status', 'archived')
  if (!error) await logAudit('delete', section, id)
  revalidatePath('/', 'layout')
  redirect(`/admin/${section}` + (error ? '?err=' + encodeURIComponent(error.message) : ''))
}

export default async function List({ params, searchParams }: { params: { section: string }; searchParams: { err?: string } }) {
  if (!isSection(params.section)) notFound()
  const s = SECTIONS[params.section]
  const { data, error } = await supabaseServer().from(s.table).select('id,title,status,featured,published_at').order('updated_at', { ascending: false })
  const msg = searchParams.err ?? error?.message
  return (
    <div className="mx-auto max-w-[1200px] px-6 py-10">
      <p className="text-sm"><Link href="/admin" className="text-goldtext">Dashboard</Link></p>
      <div className="mt-2 flex items-center justify-between">
        <h1 className="font-serif text-3xl">{s.title}</h1>
        <Link href={`/admin/${params.section}/new`} className="rounded bg-navy px-4 py-2 text-sm text-warm">New</Link>
      </div>
      {msg && <p role="alert" className="mt-4 rounded border border-neg p-3 text-sm text-neg">{msg}</p>}
      <ul className="mt-6 divide-y divide-line rounded-xl border border-line bg-white">
        {data?.length === 0 && <li className="p-4 text-grey">Nothing here yet.</li>}
        {data?.map((p: any) => (
          <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <span>{p.title} <span className="ml-2 font-mono text-xs text-grey">{p.status === 'published' && p.published_at && p.published_at > new Date().toISOString() ? `scheduled for ${p.published_at.slice(0, 16).replace('T', ' ')} UTC` : p.status}{p.featured ? ' · featured' : ''}</span></span>
            <div className="flex flex-wrap gap-2 text-sm">
              <Link href={`/admin/${params.section}/${p.id}`} className="rounded border border-line px-3 py-1">Edit</Link>
              {(['published', 'draft', 'archived'] as const).filter((st) => st !== p.status).map((st) => (
                <form key={st} action={setStatus}>
                  <input type="hidden" name="section" value={params.section} /><input type="hidden" name="id" value={p.id} /><input type="hidden" name="status" value={st} />
                  <button className="rounded border border-line px-3 py-1">{st}</button>
                </form>
              ))}
              {p.status === 'archived' && (
                <form action={remove}>
                  <input type="hidden" name="section" value={params.section} /><input type="hidden" name="id" value={p.id} />
                  <button className="rounded border border-neg px-3 py-1 text-neg">Delete</button>
                </form>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
