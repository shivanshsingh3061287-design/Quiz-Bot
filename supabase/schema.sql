-- ============================================================================
-- QUIZ BOT — POSTGRESQL SCHEMA & ROW-LEVEL SECURITY (RLS)
-- Run in Supabase SQL Editor or via `supabase db push`
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. PROFILES (Linked to auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'student' check (role in ('student', 'pro', 'admin')),
  preferred_language text not null default 'en' check (preferred_language in ('en', 'hi', 'hinglish')),
  theme text not null default 'light' check (theme in ('light', 'dark')),
  cbt_sessions_used integer not null default 0 check (cbt_sessions_used >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

create policy "Users can update own profile preferences"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Prevent authenticated clients from tampering with role or cbt_sessions_used
create or replace function public.protect_profile_sensitive_columns()
returns trigger
language plpgsql
security definer
as $$
begin
  if current_setting('request.jwt.claim.role', true) is distinct from 'service_role' then
    new.role := old.role;
    new.cbt_sessions_used := old.cbt_sessions_used;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_protect_profile_sensitive_columns on public.profiles;
create trigger trg_protect_profile_sensitive_columns
  before update on public.profiles
  for each row
  execute function public.protect_profile_sensitive_columns();

-- Auto-create profile row on user signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(coalesce(new.email, ''), '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 2. QUESTIONS (Publicly readable stem & options ONLY — zero answer keys)
-- ----------------------------------------------------------------------------
create table if not exists public.questions (
  id text primary key,
  exam text not null,
  class_level text not null,
  subject text not null,
  chapter text not null,
  syllabus_version text not null,
  difficulty text not null check (difficulty in ('Foundation', 'Standard', 'Advanced')),
  type text not null default 'mcq' check (type in ('mcq', 'numerical')),
  question text not null,
  options jsonb,
  expected_time_sec integer not null default 60 check (expected_time_sec >= 15),
  source text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_questions_exam_subject_chapter
  on public.questions (exam, subject, chapter);

alter table public.questions enable row level security;

create policy "Public read access to question stems"
  on public.questions for select
  to anon, authenticated
  using (true);

-- ----------------------------------------------------------------------------
-- 3. QUESTION KEYS (LOCKED — ZERO direct client SELECT/WRITE access)
--    Only Supabase Edge Functions using SUPABASE_SERVICE_ROLE_KEY can read this.
-- ----------------------------------------------------------------------------
create table if not exists public.question_keys (
  question_id text primary key references public.questions(id) on delete cascade,
  correct_index smallint check (correct_index between 0 and 3),
  numerical_answer numeric,
  hint text not null,
  explanation text not null
);

alter table public.question_keys enable row level security;

revoke all on public.question_keys from anon, authenticated;
-- Intentionally NO SELECT/INSERT/UPDATE/DELETE policies for anon or authenticated.

-- ----------------------------------------------------------------------------
-- 4. TEST ATTEMPTS (Per-user history, server-verified grading)
-- ----------------------------------------------------------------------------
create table if not exists public.test_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  exam_id text not null,
  title text not null,
  mode text not null check (mode in ('practice', 'cbt')),
  status text not null default 'in_progress' check (status in ('in_progress', 'submitted')),
  question_ids text[] not null,
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  allocated_seconds integer not null,
  time_spent_sec integer,
  score numeric(8,2),
  max_score numeric(8,2),
  accuracy integer,
  correct_count integer,
  wrong_count integer,
  unattempted_count integer,
  proctor_violations integer not null default 0,
  violation_logs jsonb not null default '[]'::jsonb,
  responses jsonb not null default '{}'::jsonb,
  chapter_breakdown jsonb not null default '[]'::jsonb
);

create index if not exists idx_test_attempts_user_submitted
  on public.test_attempts (user_id, submitted_at desc);

alter table public.test_attempts enable row level security;

create policy "Users can view own test attempts"
  on public.test_attempts for select
  to authenticated
  using (auth.uid() = user_id);

-- Practice attempts may be recorded by authenticated users; CBT attempts are
-- created and graded strictly by Edge Functions using service_role.
create policy "Users can insert own practice attempts"
  on public.test_attempts for insert
  to authenticated
  with check (auth.uid() = user_id and mode = 'practice');
