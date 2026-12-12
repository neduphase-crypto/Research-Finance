-- Already applied during setup. Kept as documentation and for rebuilding the project.
-- The Supabase SQL editor accepts one statement per run, so run these one at a time.
grant usage on schema public to anon, authenticated;
grant select on profiles to authenticated;
grant execute on function is_admin() to anon, authenticated;
grant select on blog_posts, research, financial_models, portfolio_projects, media, site_settings to anon, authenticated;
grant insert, update, delete on blog_posts, research, financial_models, portfolio_projects, media to authenticated;
grant insert, update, delete on site_settings, documents to authenticated;
grant select on documents to authenticated;
grant select on documents to anon;
grant insert on contact_submissions to anon, authenticated;
grant select on contact_submissions to authenticated;
create policy "public read documents" on documents for select using (is_private = false);
insert into storage.buckets (id, name, public, file_size_limit) values ('public-files', 'public-files', true, 52428800) on conflict (id) do nothing;
insert into storage.buckets (id, name, public, file_size_limit) values ('private-files', 'private-files', false, 52428800) on conflict (id) do nothing;
create policy "admin manage files" on storage.objects for all to authenticated using (bucket_id in ('public-files','private-files') and public.is_admin()) with check (bucket_id in ('public-files','private-files') and public.is_admin());
