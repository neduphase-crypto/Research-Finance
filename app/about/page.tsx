import { supabaseServer } from '@/lib/supabase'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'About' }

export default async function About() {
  const { data } = await supabaseServer().from('site_settings').select('value').eq('key', 'about').maybeSingle()
  const body = (data?.value as { body?: string } | null)?.body
  return (
    <section className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="font-serif text-4xl">About</h1>
      <div className="mt-6 whitespace-pre-wrap leading-7">{body || 'This page has not been written yet.'}</div>
    </section>
  )
}
