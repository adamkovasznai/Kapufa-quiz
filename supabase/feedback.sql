-- Kapufa: visszajelzések / hibabejelentések (2026-12-11)
-- A játékosok csak beküldeni tudnak, olvasni nem; a Supabase Table Editorban látszik (feedback tábla).
create table if not exists public.feedback (
  id bigserial primary key,
  created_at timestamptz not null default now(),
  user_id uuid default auth.uid(),
  nick text,
  page text,
  msg text not null check (char_length(msg) between 1 and 2000),
  contact text,
  ua text
);
alter table public.feedback enable row level security;
grant insert on public.feedback to authenticated;
grant usage, select on sequence public.feedback_id_seq to authenticated;
drop policy if exists "anyone signed in can send feedback" on public.feedback;
create policy "anyone signed in can send feedback" on public.feedback
  for insert to authenticated with check (user_id = auth.uid());

-- az e-mail értesítő (Vercel /api/feedback/notify) a service_role kulccsal olvassa a visszajelzéseket
grant select on public.feedback to service_role;
