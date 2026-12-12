# Research Desk

Investment research and financial intelligence platform. Next.js 14 (App Router, TypeScript, Tailwind), Supabase (database, auth, storage), Finnhub (market data), hosted on Vercel.

## Features
Public: Home (featured content and market snapshot), Research, Financial Models, Portfolio & Strategies, Market Intelligence, Publications & Media, Blog & Insights, About, Contact. Sitemap, robots and security headers included.
Admin (`/admin`): secure login, dashboard, create/edit/publish/schedule/archive/delete for every content section, categories and tags, formatted text, file/image/video uploads, About editor, contact inbox, API status (Finnhub and FRED), editable market watchlist.

## Setup
1. Create a Supabase project. In the SQL Editor run `supabase/001_init.sql` once, then each statement in `supabase/002_grants_and_storage.sql` and `supabase/003_watchlist.sql` one at a time.
2. In Supabase Authentication, add your user. Then insert a row into `profiles` with that user's id and `is_admin` true (Table Editor).
3. Environment variables (Vercel: Settings, Environment Variables; locally: `.env.local`):
   - `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (public by design)
   - `FINNHUB_API_KEY` and `FRED_API_KEY` (secrets, server only, never prefix with NEXT_PUBLIC_)
   - `NEXT_PUBLIC_SITE_URL` (optional, your live address, used in the sitemap)
4. Push to GitHub and import the repository in Vercel. The repository root must contain `package.json`.
5. Locally: `npm install`, then `npm run dev`.

## Notes
- Never put the Supabase `service_role` or secret key in the site.
- Market data: quotes and news are cached for 5 minutes and labelled as delayed. Providers are swappable in `lib/market`.
- Scheduling: set a future "Publish at" date (UTC). The item becomes public automatically at that time.
- Formatting syntax: `# Heading`, `**bold**`, `*italic*`, `[text](https://...)`, `- list`, `1. list`, `> quote`, `![alt](image link)`.
