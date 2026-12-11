-- Kapufa – adatbázis (Supabase SQL Editorban futtasd; többször is futtatható)
create table if not exists public.players (
  id uuid primary key references auth.users (id) on delete cascade,
  nick text check (char_length(nick) <= 20),
  days jsonb not null default '{}'::jsonb,
  solo jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.players enable row level security;

-- az újabb Supabase-projektek nem adnak automatikus táblajogot; a sorokat az alábbi RLS-szabályok szűrik
grant select, insert, update on public.players to authenticated;

drop policy if exists "players are readable by signed-in users" on public.players;
drop policy if exists "insert own row" on public.players;
drop policy if exists "update own row" on public.players;

-- mindenki (bejelentkezve) látja a tabellát
create policy "players are readable by signed-in users" on public.players
  for select to authenticated using (true);
-- mindenki csak a saját sorát írhatja
create policy "insert own row" on public.players
  for insert to authenticated with check (auth.uid() = id);
create policy "update own row" on public.players
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- élő frissítés a tabellához
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'players') then
    alter publication supabase_realtime add table public.players;
  end if;
end $$;
