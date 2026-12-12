import type { MetadataRoute } from 'next'
import { supabaseServer } from '@/lib/supabase'
import { SECTIONS } from '@/lib/content'

const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://research-finance.vercel.app'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const secs = Object.values(SECTIONS)
  const sb = supabaseServer()
  const results = await Promise.all(secs.map((s) => sb.from(s.table).select('slug,updated_at')))
  const pages = ['', '/about', '/contact', ...secs.map((s) => s.path)].map((p) => ({ url: base + p }))
  const items = results.flatMap((r, i) =>
    (r.data ?? []).map((row: any) => ({ url: `${base}${secs[i].path}/${row.slug}`, lastModified: row.updated_at as string })))
  return [...pages, ...items]
}
