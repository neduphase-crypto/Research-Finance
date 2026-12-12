import { ContentDetail, getContent } from '@/components/ContentDetail'

export async function generateMetadata({ params }: { params: { section: string; slug: string } }) {
  const p = await getContent(params.section, params.slug)
  return { title: p?.seo_title ?? p?.title, description: p?.seo_description ?? p?.summary, openGraph: { title: p?.seo_title ?? p?.title, description: p?.seo_description ?? p?.summary, images: p?.cover_url ? [p.cover_url] : undefined } }
}
export default function Page({ params }: { params: { section: string; slug: string } }) {
  return <ContentDetail section={params.section} slug={params.slug} />
}
