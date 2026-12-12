import { redirect } from 'next/navigation'
import { supabaseServer } from '@/lib/supabase'

async function login(fd: FormData) {
  'use server'
  const { error } = await supabaseServer().auth.signInWithPassword({ email: String(fd.get('email')), password: String(fd.get('password')) })
  redirect(error ? '/admin/login?why=badlogin' : '/admin')
}
const messages: Record<string, string> = {
  badlogin: 'Sign in failed. Check your email and password.',
  noadmin: 'This account is not set up as an admin.',
  db: 'Database permission problem. Check the Supabase grants.',
}
export default function Login({ searchParams }: { searchParams: { why?: string } }) {
  const msg = searchParams.why ? messages[searchParams.why] : undefined
  return (
    <form action={login} className="mx-auto mt-24 grid max-w-sm gap-4 rounded-xl border border-line bg-white p-6">
      <h1 className="font-serif text-2xl">Admin sign in</h1>
      {msg && <p role="alert" className="text-sm text-neg">{msg}</p>}
      <label className="grid gap-1 text-sm">Email<input name="email" type="email" required className="rounded border border-line p-2" /></label>
      <label className="grid gap-1 text-sm">Password<input name="password" type="password" required className="rounded border border-line p-2" /></label>
      <button className="rounded-lg bg-navy py-2 text-warm">Sign in</button>
    </form>
  )
}
