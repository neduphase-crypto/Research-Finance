import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { supabaseServer } from '@/lib/supabase'
import { SECTIONS, isSection } from '@/lib/content'
import Files from '@/components/Files'
import { logAudit } from '@/lib/audit'

const Schema = z.object({
  title: z.string().min(1).max(200),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  subtitle: z.string().max(300).optional(),
  summary: z.string().max(500).optional(),
  category: z.string().max(80).optional(),
  body: z.string().min(1),
})

async function save(fd: FormData) {
  'use server'
  const section = String(fd.get('section')), id = String(fd.get('id'))
  if (!isSection(section)) redirect('/admin')
  const v = (k: string) => String(fd.get(k) ?? '').trim() || undefined
  const back = (m: string) => redirect(`/admin/${section}/${id}?err=` + encodeURIComponent(m))
  const parsed = Schema.safeParse({ title: v('title'), slug: v('slug'), subtitle: v('subtitle'), summary: v('summary'), category: v('category'), body: v('body') })
  if (!parsed.success) return back('Check the fields. The slug may only use lowercase letters, numbers and hyphens.')
  const d = parsed.data
  const tags = String(fd.get('tags') ?? '').split(',').map((t) => t.trim().toLowerCase()).filter((t) => t && t.length <= 30).slice(0, 10)
  const row: Record<string, unknown> = { title: d.title, slug: d.slug, subtitle: d.subtitle ?? null, summary: d.summary ?? null, category: d.category ?? null, tags, body: d.body, featured: fd.get('featured') === 'on', updated_at: new Date().toISOString() }
  const when = String(fd.get('publish_at') ?? '').trim()
  if (when) {
    const date = new Date(when + ':00Z')
    if (isNaN(date.getTime())) return back('Invalid publish date.')
    row.status = 'published'
    row.published_at = date.toISOString()
  }
  const sb = supabaseServer()
  const { error } = id === 'new'
    ? await sb.from(SECTIONS[section].table).insert({ status: 'draft', ...row })
    : await sb.from(SECTIONS[section].table).update(row).eq('id', id)
  if (error) return back(error.message)
  await logAudit(id === 'new' ? 'create' : 'update', section, id, d.title)
  revalidatePath('/', 'layout')
  redirect(`/admin/${section}`)
}

export default async function Edit({ params, searchParams }: { params: { section: string; id: string }; searchParams: { err?: string } }) {
  if (!isSection(params.section)) notFound()
  const s = SECTIONS[params.section]
  let row: any = null
  if (params.id !== 'new') {
    const { data } = await supabaseServer().from(s.table).select('*').eq('id', params.id).maybeSingle()
    if (!data) notFound()
    row = data
  }
  const input = 'rounded border border-line p-2'
  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <p className="text-sm"><Link href={`/admin/${params.section}`} className="text-goldtext">Back to {s.title}</Link></p>
      <h1 className="mt-2 font-serif text-3xl">{row ? 'Edit' : 'New'}: {s.title}</h1>
      {searchParams.err && <p role="alert" className="mt-4 rounded border border-neg p-3 text-sm text-neg">{searchParams.err}</p>}
      <form action={save} className="mt-6 grid gap-3 rounded-xl border border-line bg-white p-5">
        <input type="hidden" name="section" value={params.section} /><input type="hidden" name="id" value={params.id} />
        <input name="title" placeholder="Title" required defaultValue={row?.title ?? ''} className={input} />
        <input name="slug" placeholder="slug-like-this" required defaultValue={row?.slug ?? ''} className={input} />
        <input name="subtitle" placeholder="Subtitle" defaultValue={row?.subtitle ?? ''} className={input} />
        <input name="category" placeholder="Category" defaultValue={row?.category ?? ''} className={input} />
        <input name="tags" placeholder="Tags, separated by commas" defaultValue={(row?.tags ?? []).join(', ')} className={input} />
        <textarea name="summary" placeholder="Short summary" rows={2} defaultValue={row?.summary ?? ''} className={input} />
        <textarea name="body" placeholder="Body" required rows={14} defaultValue={row?.body ?? ''} className={input} />
        <p className="text-xs text-grey">Formatting: # Heading, **bold**, *italic*, [link text](https://...), - list item, 1. numbered item, &gt; quote, ![alt text](image link from Files).</p>
        <label className="grid gap-1 text-sm">Publish at (optional, UTC). A future date schedules the item.
          <input type="datetime-local" name="publish_at" defaultValue={row?.status === 'published' && row?.published_at ? String(row.published_at).slice(0, 16) : ''} className={input} />
        </label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="featured" defaultChecked={!!row?.featured} /> Feature on homepage</label>
        <button className="w-fit rounded-lg bg-navy px-4 py-2 text-warm">Save</button>
      </form>
      {row
        ? <Files section={params.section} contentId={params.id} table={s.table} canCover />
        : <p className="mt-6 text-sm text-grey">Save this item first, then you can add files, images and video.</p>}
    </div>
  )
}
