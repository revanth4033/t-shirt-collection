-- Admin profiles: which Supabase Auth users may administer the site.
-- Run once in the Supabase SQL Editor (or with `supabase db push`).
-- Safe to re-run: every statement is idempotent.

create table if not exists public.admin_profiles (
  id          uuid        primary key references auth.users (id) on delete cascade,
  email       text        not null,
  role        text        not null default 'admin',
  created_at  timestamptz not null default now(),

  constraint admin_profiles_email_key       unique (email),
  -- Store emails in one canonical form so the unique constraint can't be bypassed by case.
  constraint admin_profiles_email_lowercase check (email = lower(email)),
  constraint admin_profiles_role_check      check (role in ('admin'))
);

comment on table public.admin_profiles is
  'Site administrators. Rows are created only by a trusted operator (SQL Editor); never through the API.';

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.admin_profiles enable row level security;

-- Table privileges: anonymous visitors get nothing; signed-in users may only
-- read (and RLS narrows that to their own row). No role reachable through the
-- API can insert, update or delete, so nobody can grant themselves admin.
revoke all on table public.admin_profiles from anon;
revoke all on table public.admin_profiles from authenticated;
grant select on table public.admin_profiles to authenticated;

drop policy if exists "Users can read their own admin profile" on public.admin_profiles;
create policy "Users can read their own admin profile"
  on public.admin_profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

-- Deliberately no INSERT, UPDATE or DELETE policies: with RLS enabled, those
-- operations are denied for every API role. The SQL Editor (postgres role)
-- bypasses RLS and is the only way to manage administrators.
