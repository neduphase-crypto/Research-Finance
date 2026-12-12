import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { supabaseServer } from '@/lib/supabase'
import { SECTIONS, isSection } from '@/lib/content'
import Files from '@/components/Files'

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
  const row = { title: d.title, slug: d.slug, subtitle: d.subtitle ?? null, summary: d.summary ?? null, category: d.category ?? null, body: d.body, featured: fd.get('featured') === 'on', updated_at: new Date().toISOString() }
  const sb = supabaseServer()
  const { error } = id === 'new'
    ? await sb.from(SECTIONS[section].table).insert({ ...row, status: 'draft' })
    : await sb.from(SECTIONS[section].table).update(row).eq('id', id)
  if (error) return back(error.message)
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
      <p className="text-sm"><Link href={`/admin/${params.section}`} className="text-gold">Back to {s.title}</Link></p>
      <h1 className="mt-2 font-serif text-3xl">{row ? 'Edit' : 'New'}: {s.title}</h1>
      {searchParams.err && <p role="alert" className="mt-4 rounded border border-neg p-3 text-sm text-neg">{searchParams.err}</p>}
      <form action={save} className="mt-6 grid gap-3 rounded-xl border border-line bg-white p-5">
        <input type="hidden" name="section" value={params.section} /><input type="hidden" name="id" value={params.id} />
        <input name="title" placeholder="Title" required defaultValue={row?.title ?? ''} className={input} />
        <input name="slug" placeholder="slug-like-this" required defaultValue={row?.slug ?? ''} className={input} />
        <input name="subtitle" placeholder="Subtitle" defaultValue={row?.subtitle ?? ''} className={input} />
        <input name="category" placeholder="Category" defaultValue={row?.category ?? ''} className={input} />
        <textarea name="summary" placeholder="Short summary" rows={2} defaultValue={row?.summary ?? ''} className={input} />
        <textarea name="body" placeholder="Body" required rows={12} defaultValue={row?.body ?? ''} className={input} />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="featured" defaultChecked={!!row?.featured} /> Feature on homepage</label>
        <button className="w-fit rounded-lg bg-navy px-4 py-2 text-warm">Save</button>
      </form>
      {row
        ? <Files section={params.section} contentId={params.id} table={s.table} canCover />
        : <p className="mt-6 text-sm text-grey">Save this item first, then you can add files, images and video.</p>}
    </div>
  )
}
