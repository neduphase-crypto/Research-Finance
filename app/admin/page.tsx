import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { supabaseServer } from '@/lib/supabase'
const Post = z.object({ title: z.string().min(1).max(200), slug: z.string().regex(/^[a-z0-9-]+$/), summary: z.string().max(500).optional(), category: z.string().max(80).optional(), body: z.string().min(1) })
async function createPost(fd: FormData) {
  'use server'
  const data = Post.parse({ title: fd.get('title'), slug: fd.get('slug'), summary: fd.get('summary') || undefined, category: fd.get('category') || undefined, body: fd.get('body') })
  const { error } = await supabaseServer().from('blog_posts').insert({ ...data, status: 'draft' })
  if (error) throw new Error(error.message)
  revalidatePath('/admin')
}
async function setStatus(fd: FormData) {
  'use server'
  const status = z.enum(['draft', 'published', 'archived']).parse(fd.get('status'))
  const { error } = await supabaseServer().from('blog_posts').update({ status, published_at: status === 'published' ? new Date().toISOString() : null, updated_at: new Date().toISOString() }).eq('id', String(fd.get('id')))
  if (error) throw new Error(error.message)
  revalidatePath('/admin'); revalidatePath('/blog')
}
export default async function Admin() {
  const sb = supabaseServer()
  const { data: posts } = await sb.from('blog_posts').select('id,title,status,updated_at').order('updated_at', { ascending: false })
  const count = (s: string) => posts?.filter((p) => p.status === s).length ?? 0
  return (
    <div className="mx-auto max-w-[1200px] px-6 py-10">
      <h1 className="font-serif text-3xl">Dashboard</h1>
      <p className="mt-2 font-mono text-sm text-grey">Blog: {count('published')} published · {count('draft')} drafts · {count('archived')} archived</p>
      <form action={createPost} className="mt-8 grid max-w-2xl gap-3 rounded-xl border border-line bg-white p-5">
        <h2 className="font-serif text-xl">New blog post</h2>
        {(['title', 'slug', 'category', 'summary'] as const).map((n) => <input key={n} name={n} placeholder={n} required={n === 'title' || n === 'slug'} className="rounded border border-line p-2" />)}
        <textarea name="body" placeholder="Body" required rows={8} className="rounded border border-line p-2" />
        <button className="w-fit rounded-lg bg-navy px-4 py-2 text-warm">Save draft</button>
      </form>
      <ul className="mt-8 divide-y divide-line rounded-xl border border-line bg-white">
        {posts?.map((p) => (
          <li key={p.id} className="flex items-center justify-between p-4">
            <span>{p.title} <span className="ml-2 font-mono text-xs text-grey">{p.status}</span></span>
            <form action={setStatus} className="flex gap-2">
              <input type="hidden" name="id" value={p.id} />
              {(['published', 'draft', 'archived'] as const).filter((s) => s !== p.status).map((s) => <button key={s} name="status" value={s} className="rounded border border-line px-3 py-1 text-sm">{s}</button>)}
            </form>
          </li>
        ))}
      </ul>
    </div>
  )
}
