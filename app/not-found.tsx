import Link from 'next/link'
export default function NotFound() {
  return (
    <section className="mx-auto max-w-xl px-6 py-24 text-center">
      <h1 className="font-serif text-4xl">Page not found</h1>
      <p className="mt-4 text-grey">The page you are looking for does not exist or is no longer published.</p>
      <Link href="/" className="mt-8 inline-block rounded-lg bg-navy px-5 py-2.5 text-warm">Back to home</Link>
    </section>
  )
}
