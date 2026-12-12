import ContentList from '@/components/ContentList'
export default function Page({ searchParams }: { searchParams: { category?: string; tag?: string } }) {
  return <ContentList table="blog_posts" title="Blog & Insights" base="/blog" category={searchParams.category} tag={searchParams.tag} />
}
