import Link from 'next/link'
import { notFound } from 'next/navigation'
import { supabaseServer } from '@/lib/supabase'
import { SECTIONS, isSection } from '@/lib/content'
import { kind, publicUrl } from '@/lib/files'
import Markdown from '@/components/Markdown'

export async function getContent(section: string, slug: string) {
  if (!isSection(section)) return null
  const { data } = await supabaseServer().from(SECTIONS[section].table).select('*').eq('slug', slug).maybeSingle()
  return data
}

export async function ContentDetail({ section, slug }: { section: string; slug: string }) {
  const p = await getContent(section, slug)
  if (!p || !isSection(section)) notFound()
  const path = SECTIONS[section].path
  const { data } = await supabaseServer().from('documents').select('id,path,description').eq('content_type', section).eq('content_id', p.id).eq('is_private', false).order('created_at')
  const files = (data ?? []) as { id: string; path: string; description: string | null }[]
  const downloads = files.filter((f) => kind(f.path) === 'other')
  const tags = (p.tags ?? []) as string[]
  return (
    <article className="mx-auto max-w-2xl px-6 py-12">
      {p.category && <p className="text-xs uppercase tracking-wide text-goldtext"><Link href={`${path}?category=${encodeURIComponent(p.category)}`}>{p.category}</Link></p>}
      <h1 className="mt-1 font-serif text-4xl">{p.title}</h1>
      {p.subtitle && <p className="mt-2 text-lg text-grey">{p.subtitle}</p>}
      <p className="mt-3 font-mono text-xs text-grey">{p.published_at?.slice(0, 10)}</p>
      {p.cover_url && <img src={p.cover_url} alt="" className="mt-6 w-full rounded-xl" />}
      <div className="mt-8"><Markdown text={p.body ?? ''} /></div>
      {tags.length > 0 && (
        <ul className="mt-6 flex flex-wrap gap-2 text-sm">
          {tags.map((t) => <li key={t}><Link href={`${path}?tag=${encodeURIComponent(t)}`} className="rounded border border-line bg-white px-2 py-0.5">#{t}</Link></li>)}
        </ul>
      )}
      {files.filter((f) => kind(f.path) === 'image' && publicUrl(f.path) !== p.cover_url).map((f) => (
        <img key={f.id} src={publicUrl(f.path)} alt={f.description ?? ''} className="mt-6 w-full rounded-xl" />
      ))}
      {files.filter((f) => kind(f.path) === 'video').map((f) => (
        <video key={f.id} src={publicUrl(f.path)} controls className="mt-6 w-full rounded-xl" />
      ))}
      {downloads.length > 0 && (
        <div className="mt-8 rounded-xl border border-line bg-white p-5">
          <h2 className="font-serif text-xl">Downloads</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {downloads.map((f) => <li key={f.id}><a href={publicUrl(f.path)} className="text-goldtext underline" download>{f.description ?? f.path}</a></li>)}
          </ul>
        </div>
      )}
    </article>
  )
}
