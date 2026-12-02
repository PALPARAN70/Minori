-- Minori database schema. Run once in Supabase: SQL Editor > New query > paste > Run.
-- Every row belongs to one user, and row-level security lets users see and change only their own rows.

create table if not exists public.saved_texts (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  script     text not null check (script in ('hiragana', 'katakana', 'kanji')),
  title      text not null check (char_length(title) between 1 and 200),
  tag        text not null check (char_length(tag) between 1 and 50),
  words      jsonb not null check (jsonb_typeof(words) = 'array' and jsonb_array_length(words) between 1 and 600),
  source     jsonb,
  created_at timestamptz not null default now()
);
create index if not exists saved_texts_user_script_idx on public.saved_texts (user_id, script, created_at desc);

-- text_key is "<script>:<story id>" for built-in stories and "<script>:text:<saved_texts.id>" for your own texts.
create table if not exists public.attempts (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  script     text not null check (script in ('hiragana', 'katakana', 'kanji')),
  text_key   text not null check (char_length(text_key) between 1 and 200),
  title      text not null check (char_length(title) between 1 and 200),
  mode       text not null check (mode in ('word', 'char')),
  score      integer not null check (score >= 0),
  total      integer not null check (total > 0),
  pct        integer generated always as (round(score::numeric * 100 / total)) stored,
  created_at timestamptz not null default now(),
  check (score <= total)
);
create index if not exists attempts_user_key_idx on public.attempts (user_id, text_key, created_at);

-- Added after the first release: the answers of each attempt, so it can be reviewed later. Safe to re-run.
alter table public.attempts add column if not exists detail jsonb;
do $$ begin
  alter table public.attempts add constraint attempts_detail_size check (detail is null or pg_column_size(detail) < 200000);
exception when duplicate_object then null;
end $$;

alter table public.saved_texts enable row level security;
alter table public.attempts enable row level security;

drop policy if exists "saved_texts: own rows" on public.saved_texts;
create policy "saved_texts: own rows" on public.saved_texts
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "attempts: own rows" on public.attempts;
create policy "attempts: own rows" on public.attempts
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Signed-out visitors get nothing from these tables.
revoke all on public.saved_texts, public.attempts from anon;

-- Lets a signed-in user delete their own account. Their saved texts and attempts go with it (on delete cascade above).
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from auth.users where id = (select auth.uid());
end;
$$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
