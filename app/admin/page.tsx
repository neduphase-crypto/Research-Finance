import { z } from 'zod'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { supabaseServer } from '@/lib/supabase'

const Post = z.object({
  title: z.string().min(1).max(200),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  summary: z.string().max(500).optional(),
  category: z.string().max(80).optional(),
  body: z.string().min(1),
})

function fail(msg: string): never {
  redirect('/admin?err=' + encodeURIComponent(msg))
}

async function createPost(fd: FormData) {
  'use server'
  const parsed = Post.safeParse({
    title: fd.get('title'),
    slug: fd.get('slug'),
    summary: fd.get('summary') || undefined,
    category: fd.get('category') || undefined,
    body: fd.get('body'),
  })
  if (!parsed.success) return fail('Check the fields. The slug may only use lowercase letters, numbers and hyphens.')
  const { error } = await supabaseServer().from('blog_posts').insert({ ...parsed.data, status: 'draft' })
  if (error) return fail(error.message)
  revalidatePath('/admin')
  redirect('/admin')
}

async function setStatus(fd: FormData) {
  'use server'
  const id = String(fd.get('id') ?? '')
  const status = String(fd.get('status') ?? '')
  if (!id || !['draft', 'published', 'archived'].includes(status)) return fail('Missing post id or status.')
  const now = new Date().toISOString()
  const { error } = await supabaseServer()
    .from('blog_posts')
    .update({ status, published_at: status === 'published' ? now : null, updated_at: now })
    .eq('id', id)
  if (error) return fail(error.message)
  revalidatePath('/admin')
  revalidatePath('/blog')
  redirect('/admin')
}

export default async function Admin({ searchParams }: { searchParams: { err?: string } }) {
  const { data: posts, error } = await supabaseServer()
    .from('blog_posts')
    .select('id,title,status,updated_at')
    .order('updated_at', { ascending: false })
  const count = (s: string) => posts?.filter((p) => p.status === s).length ?? 0
  const message = searchParams.err ?? error?.message
  return (
    <div className="mx-auto max-w-[1200px] px-6 py-10">
      <h1 className="font-serif text-3xl">Dashboard</h1>
      {message && <p role="alert" className="mt-4 rounded border border-neg p-3 text-sm text-neg">{message}</p>}
      <p className="mt-2 font-mono text-sm text-grey">Blog: {count('published')} published · {count('draft')} drafts · {count('archived')} archived</p>
      <form action={createPost} className="mt-8 grid max-w-2xl gap-3 rounded-xl border border-line bg-white p-5">
        <h2 className="font-serif text-xl">New blog post</h2>
        {(['title', 'slug', 'category', 'summary'] as const).map((n) => (
          <input key={n} name={n} placeholder={n} required={n === 'title' || n === 'slug'} className="rounded border border-line p-2" />
        ))}
        <textarea name="body" placeholder="Body" required rows={8} className="rounded border border-line p-2" />
        <button className="w-fit rounded-lg bg-navy px-4 py-2 text-warm">Save draft</button>
      </form>
      <ul className="mt-8 divide-y divide-line rounded-xl border border-line bg-white">
        {posts?.map((p) => (
          <li key={p.id} className="flex items-center justify-between gap-4 p-4">
            <span>{p.title} <span className="ml-2 font-mono text-xs text-grey">{p.status}</span></span>
            <div className="flex gap-2">
              {(['published', 'draft', 'archived'] as const).filter((s) => s !== p.status).map((s) => (
                <form key={s} action={setStatus}>
                  <input type="hidden" name="id" value={p.id} />
                  <input type="hidden" name="status" value={s} />
                  <button className="rounded border border-line px-3 py-1 text-sm">{s}</button>
                </form>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
