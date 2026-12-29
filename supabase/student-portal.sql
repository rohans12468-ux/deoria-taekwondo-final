-- Run once in the Supabase SQL Editor after schema.sql.
create extension if not exists pgcrypto;

create table if not exists public.student_profiles (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  full_name text not null,
  student_code text,
  belt_rank text not null default 'White Belt',
  joined_on date,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists student_profiles_email_lower_uq on public.student_profiles (lower(email));
create unique index if not exists student_profiles_code_uq on public.student_profiles (student_code) where student_code is not null and student_code <> '';

create table if not exists public.student_attendance (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.student_profiles(id) on delete cascade,
  attendance_date date not null default current_date,
  status text not null check (status in ('present', 'absent', 'late', 'excused')),
  session_name text not null default 'Training',
  coach_note text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists student_attendance_student_date_idx on public.student_attendance(student_id, attendance_date desc);

create table if not exists public.student_belt_history (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.student_profiles(id) on delete cascade,
  belt_rank text not null,
  awarded_on date not null default current_date,
  certificate_reference text not null default '',
  coach_note text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists student_belt_history_student_date_idx on public.student_belt_history(student_id, awarded_on desc);

create table if not exists public.student_performance (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.student_profiles(id) on delete cascade,
  recorded_on date not null default current_date,
  category text not null check (category in ('technique', 'poomsae', 'sparring', 'fitness', 'competition', 'other')),
  score numeric(5,2),
  summary text not null default '',
  coach_note text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists student_performance_student_date_idx on public.student_performance(student_id, recorded_on desc);

alter table public.student_profiles enable row level security;
alter table public.student_attendance enable row level security;
alter table public.student_belt_history enable row level security;
alter table public.student_performance enable row level security;

drop policy if exists "Admins manage student profiles" on public.student_profiles;
create policy "Admins manage student profiles" on public.student_profiles
  for all to authenticated using (public.is_site_admin()) with check (public.is_site_admin());
drop policy if exists "Students read their own profile" on public.student_profiles;
create policy "Students read their own profile" on public.student_profiles
  for select to authenticated using (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));

drop policy if exists "Admins manage student attendance" on public.student_attendance;
create policy "Admins manage student attendance" on public.student_attendance
  for all to authenticated using (public.is_site_admin()) with check (public.is_site_admin());
drop policy if exists "Students read their own attendance" on public.student_attendance;
create policy "Students read their own attendance" on public.student_attendance
  for select to authenticated using (
    exists (select 1 from public.student_profiles p where p.id = student_id and lower(p.email) = lower(coalesce(auth.jwt() ->> 'email', '')))
  );

drop policy if exists "Admins manage student belt history" on public.student_belt_history;
create policy "Admins manage student belt history" on public.student_belt_history
  for all to authenticated using (public.is_site_admin()) with check (public.is_site_admin());
drop policy if exists "Students read their own belt history" on public.student_belt_history;
create policy "Students read their own belt history" on public.student_belt_history
  for select to authenticated using (
    exists (select 1 from public.student_profiles p where p.id = student_id and lower(p.email) = lower(coalesce(auth.jwt() ->> 'email', '')))
  );

drop policy if exists "Admins manage student performance" on public.student_performance;
create policy "Admins manage student performance" on public.student_performance
  for all to authenticated using (public.is_site_admin()) with check (public.is_site_admin());
drop policy if exists "Students read their own performance" on public.student_performance;
create policy "Students read their own performance" on public.student_performance
  for select to authenticated using (
    exists (select 1 from public.student_profiles p where p.id = student_id and lower(p.email) = lower(coalesce(auth.jwt() ->> 'email', '')))
  );

grant select on public.student_profiles, public.student_attendance, public.student_belt_history, public.student_performance to authenticated;
grant insert, update, delete on public.student_profiles, public.student_attendance, public.student_belt_history, public.student_performance to authenticated;
