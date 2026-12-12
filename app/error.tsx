'use client'
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="mx-auto max-w-xl px-6 py-24 text-center">
      <h1 className="font-serif text-4xl">Something went wrong</h1>
      <p className="mt-4 text-grey">This page could not be loaded. Please try again.</p>
      <button onClick={() => reset()} className="mt-8 rounded-lg bg-navy px-5 py-2.5 text-warm">Try again</button>
    </section>
  )
}
