import './globals.css'
import Link from 'next/link'
import { DM_Serif_Display, Manrope } from 'next/font/google'
const serif = DM_Serif_Display({ weight: '400', subsets: ['latin'], variable: '--font-serif' })
const sans = Manrope({ subsets: ['latin'], variable: '--font-sans' })
export const metadata = { title: 'Investment Research & Financial Intelligence', description: 'Investment research, financial models, portfolio strategies and insights.' }
const nav = [['Research', '/research'], ['Financial Models', '/financial-models'], ['Portfolio & Strategies', '/portfolio-strategies'], ['Market Intelligence', '/market-intelligence'], ['Publications & Media', '/publications'], ['Blog & Insights', '/blog'], ['About', '/about'], ['Contact', '/contact']]
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <header className="bg-navy text-warm">
          <nav className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 py-4" aria-label="Main">
            <Link href="/" className="font-serif text-xl">Research Desk</Link>
            <ul className="flex flex-wrap gap-5 text-sm">
              {nav.map(([label, href]) => <li key={href}><Link href={href} className="hover:text-gold">{label}</Link></li>)}
            </ul>
          </nav>
        </header>
        <main>{children}</main>
        <footer className="mt-16 border-t border-line px-6 py-8 text-center text-xs text-grey">
          For information only. Not investment advice. Simulated or backtested results are never actual returns.
        </footer>
      </body>
    </html>
  )
}
