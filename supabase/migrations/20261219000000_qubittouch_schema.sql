-- QubitTouch Studio cloud schema (optional).
-- The app runs fully local today; apply this when moving accounts
-- and progress from localStorage to Supabase. Row level security
-- keeps every learner's rows private to that learner.

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  email text not null unique,
  role text not null default 'student' check (role in ('student', 'admin')),
  joined_at timestamptz not null default now()
);

create table if not exists public.progress (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  completed_modules text[] not null default '{}',
  module_scores jsonb not null default '{}',
  skills jsonb not null default '{}',
  assessment jsonb,
  roadmap text[] not null default '{}',
  puzzles_solved text[] not null default '{}',
  challenges_passed text[] not null default '{}',
  race_runs integer not null default 0,
  gate_usage jsonb not null default '{}',
  updated_at timestamptz not null default now()
);

create table if not exists public.activity (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  type text not null,
  detail text,
  created_at timestamptz not null default now()
);

create index if not exists activity_user_time_idx
  on public.activity (user_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.progress enable row level security;
alter table public.activity enable row level security;

create policy "own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "own progress" on public.progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own activity" on public.activity
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
