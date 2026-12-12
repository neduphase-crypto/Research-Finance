import { notFound } from 'next/navigation'
import { supabaseServer } from '@/lib/supabase'
async function get(slug: string) { const { data } = await supabaseServer().from('blog_posts').select('*').eq('slug', slug).maybeSingle(); return data }
export async function generateMetadata({ params }: { params: { slug: string } }) {
  const p = await get(params.slug)
  return { title: p?.seo_title ?? p?.title, description: p?.seo_description ?? p?.summary }
}
export default async function Post({ params }: { params: { slug: string } }) {
  const p = await get(params.slug)
  if (!p) notFound()
  const minutes = Math.max(1, Math.round((p.body ?? '').split(/\s+/).length / 220))
  return (
    <article className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="font-serif text-4xl">{p.title}</h1>
      {p.subtitle && <p className="mt-2 text-lg text-grey">{p.subtitle}</p>}
      <p className="mt-3 font-mono text-xs text-grey">{p.published_at?.slice(0, 10)} · {minutes} min read</p>
      <div className="mt-8 whitespace-pre-wrap leading-7">{p.body}</div>
    </article>
  )
}
