-- ============================================================================
-- Attendance Hub — Supabase PostgreSQL Schema + Row-Level Security (RLS)
-- ============================================================================
-- Optional production blueprint if you migrate from the local Prisma/SQLite
-- setup to Supabase PostgreSQL + Supabase Phone Auth (Twilio/MSG91/MessageBird).
--
-- Enable Phone Auth in Supabase Dashboard:
--   Authentication → Providers → Phone → Enable Phone provider
--   Configure SMS provider (Twilio, MSG91 via SMS Hook, or Vonage).
-- ============================================================================

create extension if not exists "pgcrypto";

create type public.attendance_role as enum ('MEMBER', 'ADMIN');
create type public.attendance_status as enum ('PRESENT', 'LATE', 'HALF_DAY', 'ABSENT', 'PENDING');

create table if not exists public.shifts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text not null unique,
  start_time text not null,            -- e.g. '09:00'
  end_time text not null,              -- e.g. '18:00'
  grace_minutes int not null default 15,
  half_day_hours numeric(4,2) not null default 4.00,
  timezone text not null default 'Asia/Kolkata',
  require_qr_code boolean not null default false,
  qr_session_code text,
  require_geofence boolean not null default false,
  geofence_lat double precision,
  geofence_lng double precision,
  geofence_radius_meters int not null default 250,
  is_active boolean not null default true,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  phone_e164 text not null unique,
  display_name text not null,
  department text not null default 'Operations',
  batch text not null default '2026-A',
  designation text not null default 'Team Member',
  role public.attendance_role not null default 'MEMBER',
  default_shift_id uuid references public.shifts (id) on delete set null,
  notify_check_in_reminder boolean not null default true,
  notify_late_alert boolean not null default true,
  notify_weekly_summary boolean not null default true,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.attendance_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  shift_id uuid not null references public.shifts (id) on delete restrict,
  date_key date not null,
  check_in_at timestamptz,
  check_out_at timestamptz,
  duration_minutes int,
  status public.attendance_status not null default 'PENDING',
  verified_by_qr boolean not null default false,
  verified_by_geo boolean not null default false,
  check_in_lat double precision,
  check_in_lng double precision,
  distance_meters int,
  notes text,
  is_manual_override boolean not null default false,
  override_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, shift_id, date_key)
);

create table if not exists public.attendance_audit_logs (
  id uuid primary key default gen_random_uuid(),
  record_id uuid not null references public.attendance_records (id) on delete cascade,
  actor_id uuid not null references public.profiles (id) on delete restrict,
  action text not null,
  previous_json jsonb not null,
  next_json jsonb not null,
  reason text not null,
  created_at timestamptz not null default now()
);

-- Helper function: is current authenticated user an ADMIN?
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'ADMIN' and is_active = true
  );
$$;

alter table public.shifts enable row level security;
alter table public.profiles enable row level security;
alter table public.attendance_records enable row level security;
alter table public.attendance_audit_logs enable row level security;

-- Shifts: any authenticated user can read active shifts; admins manage all
create policy "shifts_select_authenticated"
  on public.shifts for select to authenticated
  using (is_active = true or public.is_admin());

create policy "shifts_admin_all"
  on public.shifts for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Profiles: members read/update own profile (role protected via trigger/API)
create policy "profiles_select_own_or_admin"
  on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());

create policy "profiles_update_own"
  on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid() and role = (select role from public.profiles where id = auth.uid()));

create policy "profiles_admin_all"
  on public.profiles for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Attendance records: members see & create own; admins manage all
create policy "attendance_select_own_or_admin"
  on public.attendance_records for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

create policy "attendance_insert_own"
  on public.attendance_records for insert to authenticated
  with check (user_id = auth.uid());

create policy "attendance_update_own_checkout"
  on public.attendance_records for update to authenticated
  using (user_id = auth.uid() and is_manual_override = false)
  with check (user_id = auth.uid() and is_manual_override = false);

create policy "attendance_admin_all"
  on public.attendance_records for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Audit logs: admin-only read/write
create policy "audit_admin_all"
  on public.attendance_audit_logs for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create index if not exists idx_records_date_status on public.attendance_records (date_key, status);
create index if not exists idx_records_user_date on public.attendance_records (user_id, date_key);
create index if not exists idx_audit_record on public.attendance_audit_logs (record_id, created_at desc);
