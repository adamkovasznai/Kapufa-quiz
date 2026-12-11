-- Kapufa – saját bajnokságok (Supabase SQL Editorban futtasd; többször is futtatható)
-- A pontok a players.days-ből jönnek (ugyanaz a napi forduló, mint a nagy Bajnokságban, a bajnokság
-- létrehozásának napjától), itt csak az van, hogy ki melyik bajnokság tagja, és a bajnokság mely játékokat számolja.

create table if not exists public.leagues (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null check (char_length(name) between 1 and 30),
  owner uuid not null references auth.users (id) on delete cascade,
  -- pl. {"who": ["kozepes", "nehez"], "tr": true}
  modes jsonb not null default '{"who": ["konnyu", "kozepes", "nehez", "hardcore"], "tr": true}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.league_members (
  league_id uuid not null references public.leagues (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (league_id, user_id)
);
create index if not exists league_members_user on public.league_members (user_id);

alter table public.leagues enable row level security;
alter table public.league_members enable row level security;
-- közvetlenül csak olvasni lehet (a saját bajnokságaidat), írni az alábbi függvényekkel
revoke all on public.leagues, public.league_members from anon, authenticated;
grant select on public.leagues, public.league_members to authenticated;

create or replace function public.is_league_member(p_league uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.league_members where league_id = p_league and user_id = auth.uid());
$$;

drop policy if exists "members read league" on public.leagues;
drop policy if exists "members read members" on public.league_members;
create policy "members read league" on public.leagues
  for select to authenticated using (public.is_league_member(id));
create policy "members read members" on public.league_members
  for select to authenticated using (public.is_league_member(league_id));

-- modes ellenőrzése: csak ismert szintek, legalább egy játék
create or replace function public.league_modes_ok(m jsonb)
returns boolean language sql immutable as $$
  select jsonb_typeof(m) = 'object'
    and jsonb_typeof(coalesce(m->'who', '[]'::jsonb)) = 'array'
    and not exists (select 1 from jsonb_array_elements_text(coalesce(m->'who', '[]'::jsonb)) x where x not in ('konnyu', 'kozepes', 'nehez', 'hardcore'))
    and (jsonb_array_length(coalesce(m->'who', '[]'::jsonb)) > 0 or coalesce((m->>'tr')::boolean, false));
$$;

create or replace function public.create_league(p_name text, p_modes jsonb)
returns table (id uuid, code text) language plpgsql security definer set search_path = public as $$
declare
  v_code text; v_id uuid; abc text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; i int;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  p_name := btrim(coalesce(p_name, ''));
  if char_length(p_name) < 1 or char_length(p_name) > 30 then raise exception 'bad name'; end if;
  if not public.league_modes_ok(p_modes) then raise exception 'bad modes'; end if;
  if (select count(*) from public.leagues l where l.owner = auth.uid()) >= 20 then raise exception 'too many'; end if;
  loop
    v_code := '';
    for i in 1..6 loop v_code := v_code || substr(abc, 1 + floor(random() * length(abc))::int, 1); end loop;
    exit when not exists (select 1 from public.leagues l where l.code = v_code);
  end loop;
  insert into public.leagues (code, name, owner, modes) values (v_code, p_name, auth.uid(), p_modes) returning leagues.id into v_id;
  insert into public.league_members (league_id, user_id) values (v_id, auth.uid());
  return query select v_id, v_code;
end $$;

-- meghívó előnézet: kóddal bárki (bejelentkezve) láthatja a nevet, a játékokat és a létszámot
create or replace function public.league_preview(p_code text)
returns table (id uuid, name text, modes jsonb, members int, joined boolean) language sql stable security definer set search_path = public as $$
  select l.id, l.name, l.modes,
    (select count(*)::int from public.league_members m where m.league_id = l.id),
    exists (select 1 from public.league_members m where m.league_id = l.id and m.user_id = auth.uid())
  from public.leagues l where l.code = upper(btrim(p_code)) and auth.uid() is not null;
$$;

create or replace function public.join_league(p_code text)
returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select l.id into v_id from public.leagues l where l.code = upper(btrim(p_code));
  if v_id is null then raise exception 'no such league'; end if;
  if (select count(*) from public.league_members m where m.league_id = v_id) >= 100 then raise exception 'full'; end if;
  insert into public.league_members (league_id, user_id) values (v_id, auth.uid()) on conflict do nothing;
  return v_id;
end $$;

-- kilépés; ha az utolsó tag is kilép, a bajnokság törlődik
create or replace function public.leave_league(p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  delete from public.league_members where league_id = p_id and user_id = auth.uid();
  if not exists (select 1 from public.league_members where league_id = p_id) then
    delete from public.leagues where id = p_id;
  elsif (select owner from public.leagues where id = p_id) = auth.uid() then
    update public.leagues set owner = (select user_id from public.league_members where league_id = p_id order by joined_at limit 1) where id = p_id;
  end if;
end $$;

-- név és játékok módosítása (csak a létrehozó)
create or replace function public.update_league(p_id uuid, p_name text, p_modes jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  p_name := btrim(coalesce(p_name, ''));
  if char_length(p_name) < 1 or char_length(p_name) > 30 then raise exception 'bad name'; end if;
  if not public.league_modes_ok(p_modes) then raise exception 'bad modes'; end if;
  update public.leagues set name = p_name, modes = p_modes where id = p_id and owner = auth.uid();
  if not found then raise exception 'not owner'; end if;
end $$;

revoke all on function public.is_league_member(uuid) from public, anon;
revoke all on function public.create_league(text, jsonb) from public, anon;
revoke all on function public.league_preview(text) from public, anon;
revoke all on function public.join_league(text) from public, anon;
revoke all on function public.leave_league(uuid) from public, anon;
revoke all on function public.update_league(uuid, text, jsonb) from public, anon;
grant execute on function public.is_league_member(uuid) to authenticated;
grant execute on function public.create_league(text, jsonb) to authenticated;
grant execute on function public.league_preview(text) to authenticated;
grant execute on function public.join_league(text) to authenticated;
grant execute on function public.leave_league(uuid) to authenticated;
grant execute on function public.update_league(uuid, text, jsonb) to authenticated;

-- bajnokság törlése (csak a létrehozó); a tagságok a cascade miatt törlődnek, a pontok a players.days-ben maradnak
create or replace function public.delete_league(p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  delete from public.leagues where id = p_id and owner = auth.uid();
  if not found then raise exception 'not owner'; end if;
end $$;
revoke all on function public.delete_league(uuid) from public, anon;
grant execute on function public.delete_league(uuid) to authenticated;
