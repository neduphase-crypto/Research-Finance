create table profiles (id uuid primary key references auth.users on delete cascade, is_admin boolean not null default false);
alter table profiles enable row level security;
create policy "own profile" on profiles for select using (id = auth.uid());
create function is_admin() returns boolean language sql security definer stable as
$$ select coalesce((select is_admin from profiles where id = auth.uid()), false) $$;

-- Shared content shape for the five content sections
do $$ declare t text; begin
  foreach t in array array['blog_posts','research','financial_models','portfolio_projects','media'] loop
    execute format($f$create table %I (
      id uuid primary key default gen_random_uuid(), title text not null, slug text unique not null,
      subtitle text, summary text, body text, category text, tags text[] not null default '{}',
      cover_url text, featured boolean not null default false,
      status text not null default 'draft' check (status in ('draft','published','archived')),
      seo_title text, seo_description text, published_at timestamptz,
      created_at timestamptz not null default now(), updated_at timestamptz not null default now())$f$, t);
    execute format('alter table %I enable row level security', t);
    execute format($f$create policy "public read" on %I for select using (status = 'published' and (published_at is null or published_at <= now()))$f$, t);
    execute format($f$create policy "admin all" on %I for all using (is_admin()) with check (is_admin())$f$, t);
    execute format('create index on %I (status, published_at desc)', t);
  end loop;
end $$;

create table documents (id uuid primary key default gen_random_uuid(), path text not null, description text, content_type text, content_id uuid, is_private boolean not null default false, created_at timestamptz not null default now());
create table site_settings (key text primary key, value jsonb not null);
create table contact_submissions (id uuid primary key default gen_random_uuid(), name text not null, email text not null, message text not null, created_at timestamptz not null default now());
alter table documents enable row level security; alter table site_settings enable row level security; alter table contact_submissions enable row level security;
create policy "admin all" on documents for all using (is_admin()) with check (is_admin());
create policy "admin all" on site_settings for all using (is_admin()) with check (is_admin());
create policy "public read" on site_settings for select using (true);
create policy "anyone can submit" on contact_submissions for insert with check (true);
create policy "admin read" on contact_submissions for select using (is_admin());

-- After signing up once, make yourself admin:
-- insert into profiles (id, is_admin) select id, true from auth.users where email = 'YOU@EXAMPLE.COM';
-- Then create storage buckets "public-files" (public) and "private-files" (private) in the Supabase dashboard.
