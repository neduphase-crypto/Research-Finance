import { ContentDetail, getContent } from '@/components/ContentDetail'

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const p = await getContent('blog', params.slug)
  return { title: p?.seo_title ?? p?.title, description: p?.seo_description ?? p?.summary, openGraph: { title: p?.seo_title ?? p?.title, description: p?.seo_description ?? p?.summary, images: p?.cover_url ? [p.cover_url] : undefined } }
}
export default function Page({ params }: { params: { slug: string } }) {
  return <ContentDetail section="blog" slug={params.slug} />
}
