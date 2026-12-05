-- Daybook sync: run this once in Supabase → SQL Editor → New query → Run.
-- Safe to run again; it only creates what is missing.

-- 1. Every list, reminder and note is one row. Each person only ever sees their own rows.
create table if not exists public.items (
  user_id    uuid    not null default auth.uid() references auth.users(id) on delete cascade,
  id         text    not null,
  kind       text    not null check (kind in ('task', 'list', 'note')),
  data       jsonb   not null default '{}'::jsonb,
  updated_at bigint  not null,                       -- when the item was last edited (ms); the newest edit wins
  deleted    boolean not null default false,         -- deletions are kept as markers so other devices learn about them
  server_ts  timestamptz not null default now(),     -- set by the server; devices ask for "everything changed since"
  primary key (user_id, id)
);
create index if not exists items_user_server_ts on public.items (user_id, server_ts);

-- Keep the newest edit if two devices change the same item, and stamp every change with server time.
create or replace function public.items_before_write() returns trigger
language plpgsql as $$
begin
  if tg_op = 'UPDATE' and new.updated_at < old.updated_at then
    return null;                                     -- an older edit arrived late: keep what is there
  end if;
  new.server_ts := clock_timestamp();
  return new;
end $$;

drop trigger if exists items_before_write on public.items;
create trigger items_before_write before insert or update on public.items
  for each row execute function public.items_before_write();

alter table public.items enable row level security;
drop policy if exists "items: read own"   on public.items;
drop policy if exists "items: add own"    on public.items;
drop policy if exists "items: change own" on public.items;
drop policy if exists "items: delete own" on public.items;
create policy "items: read own"   on public.items for select to authenticated using ((select auth.uid()) = user_id);
create policy "items: add own"    on public.items for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "items: change own" on public.items for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "items: delete own" on public.items for delete to authenticated using ((select auth.uid()) = user_id);

-- 2. The secret link Apple Calendar uses to read your planned blocks.
create table if not exists public.feeds (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  token   text not null unique
);
alter table public.feeds enable row level security;
drop policy if exists "feeds: read own"   on public.feeds;
drop policy if exists "feeds: add own"    on public.feeds;
drop policy if exists "feeds: change own" on public.feeds;
create policy "feeds: read own"   on public.feeds for select to authenticated using ((select auth.uid()) = user_id);
create policy "feeds: add own"    on public.feeds for insert to authenticated with check ((select auth.uid()) = user_id and length(token) >= 32);
create policy "feeds: change own" on public.feeds for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id and length(token) >= 32);

-- 3. Live updates: other open devices hear about changes within a second or two.
do $$
begin
  if not exists (select 1 from pg_publication_tables
                 where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'items') then
    alter publication supabase_realtime add table public.items;
  end if;
end $$;
