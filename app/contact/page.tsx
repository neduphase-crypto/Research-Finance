import { redirect } from 'next/navigation'
import { z } from 'zod'
import { supabaseServer } from '@/lib/supabase'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Contact' }

const Schema = z.object({ name: z.string().trim().min(1).max(100), email: z.string().trim().email().max(200), message: z.string().trim().min(10).max(2000) })

async function send(fd: FormData) {
  'use server'
  if (String(fd.get('website') ?? '') !== '') redirect('/contact?sent=1')
  const age = Date.now() - Number(fd.get('t'))
  if (!(age > 3000 && age < 7200000)) redirect('/contact?err=1')
  const parsed = Schema.safeParse({ name: fd.get('name'), email: fd.get('email'), message: fd.get('message') })
  if (!parsed.success) redirect('/contact?err=2')
  const { error } = await supabaseServer().from('contact_submissions').insert(parsed.data)
  redirect(error ? '/contact?err=3' : '/contact?sent=1')
}

const errors: Record<string, string> = {
  '1': 'Please wait a moment and try again.',
  '2': 'Please check your details. The message needs at least 10 characters.',
  '3': 'Your message could not be sent. Please try again later.',
}

export default function Contact({ searchParams }: { searchParams: { sent?: string; err?: string } }) {
  const input = 'rounded border border-line p-2'
  return (
    <section className="mx-auto max-w-xl px-6 py-12">
      <h1 className="font-serif text-4xl">Contact</h1>
      {searchParams.sent ? (
        <p role="status" className="mt-6 rounded-xl border border-line bg-white p-5">Thank you. Your message has been sent.</p>
      ) : (
        <form action={send} className="mt-6 grid gap-4 rounded-xl border border-line bg-white p-6">
          {searchParams.err && <p role="alert" className="text-sm text-neg">{errors[searchParams.err] ?? errors['3']}</p>}
          <input type="hidden" name="t" value={Date.now()} />
          <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px' }}>
            <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
          </div>
          <label className="grid gap-1 text-sm">Name<input name="name" required maxLength={100} className={input} /></label>
          <label className="grid gap-1 text-sm">Email<input name="email" type="email" required maxLength={200} className={input} /></label>
          <label className="grid gap-1 text-sm">Message<textarea name="message" required minLength={10} maxLength={2000} rows={6} className={input} /></label>
          <button className="w-fit rounded-lg bg-navy px-5 py-2 text-warm">Send message</button>
        </form>
      )}
    </section>
  )
}
