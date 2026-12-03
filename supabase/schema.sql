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

-- Return one seed per missed reading, including attempts made before daily review existed.
-- Invoker security applies the caller's existing attempts policy to this view.
create or replace view public.daily_review_misses with (security_invoker = true) as
select distinct on (a.script, u->>'k', u->>'r')
  a.script, u->>'k' as k, u->>'r' as r, a.title, a.created_at
from public.attempts a
cross join lateral jsonb_array_elements(case when jsonb_typeof(a.detail) = 'array' then a.detail else '[]'::jsonb end) u
where a.user_id = (select auth.uid()) and u->>'ok' = 'false' and u ? 'k' and u ? 'r'
order by a.script, u->>'k', u->>'r', a.created_at desc, a.id;
revoke all on public.daily_review_misses from public, anon;
grant select on public.daily_review_misses to authenticated;

create table if not exists public.daily_review_rounds (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null,
  day date not null,
  answers jsonb not null check (jsonb_typeof(answers) = 'array' and jsonb_array_length(answers) between 1 and 5)
);
create index if not exists daily_review_rounds_user_idx on public.daily_review_rounds (user_id, id);
alter table public.daily_review_rounds enable row level security;
drop policy if exists "review rounds: own rows" on public.daily_review_rounds;
create policy "review rounds: own rows" on public.daily_review_rounds for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
revoke all on public.daily_review_rounds from public, anon;
grant select, insert on public.daily_review_rounds to authenticated;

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
