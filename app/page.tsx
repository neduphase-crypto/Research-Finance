import Link from 'next/link'
const blocks = ['Featured Research', 'Featured Financial Models', 'Featured Insights']
export default function Home() {
  return (
    <>
      <section className="bg-navy text-warm">
        <div className="mx-auto max-w-[1200px] px-6 py-24">
          <h1 className="max-w-3xl font-serif text-5xl">Investment research and financial intelligence.</h1>
          <p className="mt-4 max-w-xl text-warm/80">Equity research, financial models and portfolio strategy.</p>
          <div className="mt-8 flex gap-4">
            <Link href="/research" className="rounded-lg bg-gold px-5 py-2.5 font-medium text-navy">Read research</Link>
            <Link href="/financial-models" className="rounded-lg border border-gold px-5 py-2.5 text-gold">View models</Link>
          </div>
        </div>
      </section>
      {blocks.map((b) => (
        <section key={b} className="mx-auto max-w-[1200px] px-6 pt-12">
          <h2 className="font-serif text-3xl">{b}</h2>
          <p className="mt-4 text-grey">Content will appear here soon.</p>
        </section>
      ))}
    </>
  )
}
