-- Üzenetek a játékosok között (2026-12-11). Futtasd le egyszer a Supabase SQL Editorban.
create table if not exists public.messages (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  from_id uuid not null default auth.uid(),
  to_id uuid not null,
  body text not null check (char_length(btrim(body)) between 1 and 500),
  read_at timestamptz
);
create index if not exists messages_to_idx on public.messages (to_id, created_at desc);
create index if not exists messages_from_idx on public.messages (from_id, created_at desc);

alter table public.messages enable row level security;

-- csak a saját (küldött vagy kapott) üzeneteidet látod
drop policy if exists "msg read own" on public.messages;
create policy "msg read own" on public.messages for select to authenticated
  using (auth.uid() = from_id or auth.uid() = to_id);

-- csak a saját nevedben küldhetsz, magadnak nem, és csak létező játékosnak
drop policy if exists "msg send as self" on public.messages;
create policy "msg send as self" on public.messages for insert to authenticated
  with check (from_id = auth.uid() and to_id <> auth.uid() and exists (select 1 from public.players p where p.id = to_id));

-- a címzett olvasottnak jelölheti (csak a read_at oszlop írható)
drop policy if exists "msg mark read" on public.messages;
create policy "msg mark read" on public.messages for update to authenticated
  using (auth.uid() = to_id) with check (auth.uid() = to_id);

revoke all on public.messages from anon, authenticated;
grant select, insert on public.messages to authenticated;
grant update (read_at) on public.messages to authenticated;

-- élő frissítés (a realtime is az RLS szerint szűr)
alter publication supabase_realtime add table public.messages;

-- a szerver (push értesítés a címzettnek) a service_role-lal olvassa az üzenetet
grant select on public.messages to service_role;
