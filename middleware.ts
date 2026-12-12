import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(req: NextRequest) {
  let res = NextResponse.next({ request: req })
  const sb = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (c: { name: string; value: string; options?: any }[]) => {
        c.forEach(({ name, value }) => req.cookies.set(name, value))
        res = NextResponse.next({ request: req })
        c.forEach(({ name, value, options }) => res.cookies.set(name, value, options))
      },
    },
  })
  const { data: { user } } = await sb.auth.getUser()
  if (req.nextUrl.pathname !== '/admin/login') {
    const go = (why: string) => NextResponse.redirect(new URL('/admin/login?why=' + encodeURIComponent(why), req.url))
    if (!user) return go('nouser')
    const { data, error } = await sb.from('profiles').select('is_admin').eq('id', user.id).maybeSingle()
    if (error) return go('db: ' + error.message)
    if (!data) return go('no-profile-row')
    if (!data.is_admin) return go('is_admin-false')
  }
  return res
}

export const config = { matcher: ['/admin/:path*'] }
