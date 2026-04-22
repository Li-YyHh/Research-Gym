-- Research Gym Supabase schema
-- Run this in Supabase Dashboard > SQL Editor.

create table if not exists public.papers (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.daily_logs (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  paper_id text,
  log_date date,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.papers enable row level security;
alter table public.daily_logs enable row level security;
alter table public.user_settings enable row level security;

drop policy if exists "Users can read own papers" on public.papers;
create policy "Users can read own papers"
on public.papers for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Users can insert own papers" on public.papers;
create policy "Users can insert own papers"
on public.papers for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Users can update own papers" on public.papers;
create policy "Users can update own papers"
on public.papers for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users can delete own papers" on public.papers;
create policy "Users can delete own papers"
on public.papers for delete
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Users can read own daily logs" on public.daily_logs;
create policy "Users can read own daily logs"
on public.daily_logs for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Users can insert own daily logs" on public.daily_logs;
create policy "Users can insert own daily logs"
on public.daily_logs for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Users can update own daily logs" on public.daily_logs;
create policy "Users can update own daily logs"
on public.daily_logs for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Users can delete own daily logs" on public.daily_logs;
create policy "Users can delete own daily logs"
on public.daily_logs for delete
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Users can read own settings" on public.user_settings;
create policy "Users can read own settings"
on public.user_settings for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Users can insert own settings" on public.user_settings;
create policy "Users can insert own settings"
on public.user_settings for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Users can update own settings" on public.user_settings;
create policy "Users can update own settings"
on public.user_settings for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
