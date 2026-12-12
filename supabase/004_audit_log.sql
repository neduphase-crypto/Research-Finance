-- Run each statement separately in the Supabase SQL editor.
create table audit_log (id uuid primary key default gen_random_uuid(), at timestamptz not null default now(), actor_email text, action text not null, section text not null, item_id text, title text);
alter table audit_log enable row level security;
create policy "admin manage audit log" on audit_log for all using (is_admin()) with check (is_admin());
grant select, insert on audit_log to authenticated;
