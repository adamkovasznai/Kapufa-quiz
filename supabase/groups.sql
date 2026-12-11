-- Kapufa – csoportos chat (2026-12-11). A Supabase SQL Editorban futtasd; többször is futtatható.
create table if not exists public.chat_groups (
  id uuid primary key default gen_random_uuid(),
  name text check (name is null or char_length(name) between 1 and 40),
  created_by uuid not null default auth.uid(),
  created_at timestamptz not null default now()
);
create table if not exists public.chat_members (
  group_id uuid not null references public.chat_groups (id) on delete cascade,
  user_id uuid not null,
  last_read timestamptz not null default now(),
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);
create index if not exists chat_members_user on public.chat_members (user_id);
create table if not exists public.group_messages (
  id bigint generated always as identity primary key,
  group_id uuid not null references public.chat_groups (id) on delete cascade,
  from_id uuid not null default auth.uid(),
  body text not null check (char_length(btrim(body)) between 1 and 500),
  created_at timestamptz not null default now()
);
create index if not exists group_messages_g on public.group_messages (group_id, created_at desc);

alter table public.chat_groups enable row level security;
alter table public.chat_members enable row level security;
alter table public.group_messages enable row level security;

create or replace function public.is_chat_member(p_group uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.chat_members where group_id = p_group and user_id = auth.uid());
$$;

drop policy if exists "cg read" on public.chat_groups;
create policy "cg read" on public.chat_groups for select to authenticated using (public.is_chat_member(id));
drop policy if exists "cm read" on public.chat_members;
create policy "cm read" on public.chat_members for select to authenticated using (public.is_chat_member(group_id));
drop policy if exists "cm read mark" on public.chat_members;
create policy "cm read mark" on public.chat_members for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "cm leave" on public.chat_members;
create policy "cm leave" on public.chat_members for delete to authenticated using (user_id = auth.uid());
drop policy if exists "gm read" on public.group_messages;
create policy "gm read" on public.group_messages for select to authenticated using (public.is_chat_member(group_id));
drop policy if exists "gm send" on public.group_messages;
create policy "gm send" on public.group_messages for insert to authenticated with check (from_id = auth.uid() and public.is_chat_member(group_id));

revoke all on public.chat_groups, public.chat_members, public.group_messages from anon, authenticated;
grant select on public.chat_groups, public.chat_members, public.group_messages to authenticated;
grant insert on public.group_messages to authenticated;
grant update (last_read) on public.chat_members to authenticated;
grant delete on public.chat_members to authenticated;
grant select on public.chat_groups, public.chat_members, public.group_messages to service_role;

-- csoport létrehozása: te + a kiválasztott játékosok (2–30 másik, csak létező játékosok)
create or replace function public.create_chat_group(p_name text, p_members uuid[])
returns uuid language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_n int;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  p_name := nullif(btrim(coalesce(p_name, '')), '');
  if p_name is not null and char_length(p_name) > 40 then raise exception 'bad name'; end if;
  select count(distinct m) into v_n from unnest(p_members) m join public.players p on p.id = m where m <> auth.uid();
  if v_n < 2 or v_n > 30 then raise exception 'bad members'; end if;
  insert into public.chat_groups (name, created_by) values (p_name, auth.uid()) returning id into v_id;
  insert into public.chat_members (group_id, user_id) values (v_id, auth.uid());
  insert into public.chat_members (group_id, user_id)
    select distinct v_id, m from unnest(p_members) m join public.players p on p.id = m where m <> auth.uid();
  return v_id;
end $$;
revoke all on function public.create_chat_group(text, uuid[]) from public, anon;
grant execute on function public.create_chat_group(text, uuid[]) to authenticated;

-- élő frissítés
do $$ begin
  begin alter publication supabase_realtime add table public.group_messages; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.chat_members; exception when duplicate_object then null; end;
end $$;
