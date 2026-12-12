-- Run each statement separately in the Supabase SQL editor.
create table watchlist (id uuid primary key default gen_random_uuid(), symbol text not null unique check (symbol ~ '^[A-Z0-9.\-]{1,12}$'), name text not null, sort_order int not null default 0, show_on_home boolean not null default false, created_at timestamptz not null default now());
alter table watchlist enable row level security;
create policy "public read watchlist" on watchlist for select using (true);
create policy "admin manage watchlist" on watchlist for all using (is_admin()) with check (is_admin());
grant select on watchlist to anon, authenticated;
grant insert, update, delete on watchlist to authenticated;
insert into watchlist (symbol, name, sort_order, show_on_home) values ('SPY','S&P 500 (SPDR ETF)',1,true),('QQQ','Nasdaq-100 (Invesco ETF)',2,true),('DIA','Dow Jones (SPDR ETF)',3,true),('IWM','Russell 2000 (iShares ETF)',4,true),('GLD','Gold (SPDR Gold Shares ETF)',5,false),('USO','Crude oil (US Oil Fund ETF)',6,false),('AAPL','Apple',7,false),('MSFT','Microsoft',8,false),('NVDA','NVIDIA',9,false);
