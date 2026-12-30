-- DAILY YANG MARKET · SHEEP BOTTLE CLUB
-- Run this whole file in Supabase SQL Editor.
-- Then enable Anonymous Sign-Ins in Authentication -> Providers -> Anonymous.

create table if not exists public.sheep_bottles (
  id bigint generated always as identity primary key,
  author_id uuid not null references auth.users(id) on delete cascade,
  nickname text not null check (char_length(nickname) between 1 and 20),
  message text not null check (char_length(message) between 1 and 280),
  is_public boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists sheep_bottles_public_created_idx
  on public.sheep_bottles (is_public, created_at desc);

alter table public.sheep_bottles enable row level security;

-- No direct table reads or writes from the browser. Public interaction goes
-- through the two narrowly-scoped RPC functions below.
revoke all on public.sheep_bottles from anon, authenticated;
grant usage on schema public to anon, authenticated;

create or replace function public.pick_sheep_bottle()
returns table (id bigint, nickname text, message text, created_at timestamptz)
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if auth.uid() is null then
    raise exception 'anonymous sign-in required';
  end if;

  return query
    select b.id, b.nickname, b.message, b.created_at
    from public.sheep_bottles b
    where b.is_public = true
      and b.author_id <> auth.uid()
    order by random()
    limit 1;
end;
$$;

create or replace function public.send_sheep_bottle(p_nickname text, p_message text)
returns table (id bigint, created_at timestamptz)
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  new_id bigint;
  new_created_at timestamptz;
begin
  if auth.uid() is null then
    raise exception 'anonymous sign-in required';
  end if;
  if p_nickname is null or char_length(trim(p_nickname)) < 1 or char_length(trim(p_nickname)) > 20 then
    raise exception 'nickname must be 1 to 20 characters';
  end if;
  if p_message is null or char_length(trim(p_message)) < 1 or char_length(trim(p_message)) > 280 then
    raise exception 'message must be 1 to 280 characters';
  end if;

  if exists (
    select 1 from public.sheep_bottles b
    where b.author_id = auth.uid()
      and b.created_at > now() - interval '30 seconds'
  ) then
    raise exception 'rate limit: please wait before sending another bottle';
  end if;

  insert into public.sheep_bottles(author_id, nickname, message)
  values (auth.uid(), trim(p_nickname), trim(p_message))
  returning sheep_bottles.id, sheep_bottles.created_at
  into new_id, new_created_at;

  return query select new_id, new_created_at;
end;
$$;

revoke all on function public.pick_sheep_bottle() from public;
revoke all on function public.send_sheep_bottle(text, text) from public;
grant execute on function public.pick_sheep_bottle() to authenticated;
grant execute on function public.send_sheep_bottle(text, text) to authenticated;
