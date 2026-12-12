import './globals.css'
import Link from 'next/link'
import { DM_Serif_Display, Manrope } from 'next/font/google'
const serif = DM_Serif_Display({ weight: '400', subsets: ['latin'], variable: '--font-serif' })
const sans = Manrope({ subsets: ['latin'], variable: '--font-sans' })
const site = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://research-finance.vercel.app'
export const metadata = {
  metadataBase: new URL(site),
  title: { default: 'Investment Research & Financial Intelligence', template: '%s | Research Desk' },
  description: 'Investment research, financial models, portfolio strategies and insights.',
  openGraph: { siteName: 'Research Desk', type: 'website' },
  twitter: { card: 'summary_large_image' },
}
const nav = [['Research', '/research'], ['Financial Models', '/financial-models'], ['Portfolio & Strategies', '/portfolio-strategies'], ['Market Intelligence', '/market-intelligence'], ['Publications & Media', '/publications'], ['Blog & Insights', '/blog'], ['About', '/about'], ['Contact', '/contact']]
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-gold focus:px-3 focus:py-2 focus:text-navy">Skip to content</a>
        <header className="bg-navy text-warm">
          <nav className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 py-4" aria-label="Main">
            <Link href="/" className="font-serif text-xl">Research Desk</Link>
            <ul className="flex flex-wrap gap-5 text-sm">
              {nav.map(([label, href]) => <li key={href}><Link href={href} className="hover:text-gold">{label}</Link></li>)}
            </ul>
          </nav>
        </header>
        <main id="main">{children}</main>
        <footer className="mt-16 border-t border-line px-6 py-8 text-center text-xs text-grey">
          For information only. Not investment advice. Simulated or backtested results are never actual returns.
        </footer>
      </body>
    </html>
  )
}
