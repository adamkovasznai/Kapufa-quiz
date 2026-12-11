-- Kapufa – push értesítések (Supabase SQL Editorban futtasd; többször is futtatható)
create table if not exists public.push_subs (
  endpoint text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  p256dh text not null,
  auth text not null,
  morning boolean not null default true,
  evening boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- a táblát közvetlenül senki nem olvashatja/írhatja; az app az alábbi két függvényt hívja,
-- a küldő szerver (Vercel) pedig a service_role kulccsal éri el
alter table public.push_subs enable row level security;
revoke all on public.push_subs from anon, authenticated;

create or replace function public.save_push_sub(p_endpoint text, p_p256dh text, p_auth text, p_morning boolean default true, p_evening boolean default true)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if p_endpoint is null or p_endpoint !~ '^https://' or char_length(p_endpoint) > 1000 then raise exception 'bad endpoint'; end if;
  insert into public.push_subs (endpoint, user_id, p256dh, auth, morning, evening)
  values (p_endpoint, auth.uid(), p_p256dh, p_auth, p_morning, p_evening)
  on conflict (endpoint) do update set user_id = auth.uid(), p256dh = excluded.p256dh, auth = excluded.auth,
    morning = excluded.morning, evening = excluded.evening, updated_at = now();
end $$;

create or replace function public.delete_push_sub(p_endpoint text)
returns void language sql security definer set search_path = public as $$
  delete from public.push_subs where endpoint = p_endpoint and user_id = auth.uid();
$$;

revoke all on function public.save_push_sub(text, text, text, boolean, boolean) from public, anon;
revoke all on function public.delete_push_sub(text) from public, anon;
grant execute on function public.save_push_sub(text, text, text, boolean, boolean) to authenticated;
grant execute on function public.delete_push_sub(text) to authenticated;

-- a küldő szerver (service_role) olvassa a feliratkozásokat és a játékosokat, és törli a lejártakat
grant select, delete on public.push_subs to service_role;
grant select on public.players to service_role;
