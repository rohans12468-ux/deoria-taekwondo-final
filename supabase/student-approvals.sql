-- Run once in Supabase SQL Editor after student-portal.sql.
create table if not exists public.student_signup_requests (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  full_name text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null
);
create index if not exists student_signup_requests_status_date_idx
  on public.student_signup_requests(status, created_at desc);

alter table public.student_signup_requests enable row level security;

drop policy if exists "Anyone can submit a pending student registration" on public.student_signup_requests;
create policy "Anyone can submit a pending student registration" on public.student_signup_requests
  for insert to anon, authenticated
  with check (status = 'pending' and reviewed_at is null and reviewed_by is null);

drop policy if exists "Admins manage student registration requests" on public.student_signup_requests;
create policy "Admins manage student registration requests" on public.student_signup_requests
  for all to authenticated
  using (public.is_site_admin())
  with check (public.is_site_admin());

drop policy if exists "Students can read their own registration request" on public.student_signup_requests;
create policy "Students can read their own registration request" on public.student_signup_requests
  for select to authenticated
  using (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));

grant insert (email, full_name) on public.student_signup_requests to anon, authenticated;
grant select, update on public.student_signup_requests to authenticated;

create or replace function public.approve_student_signup_request(p_request_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  signup_request public.student_signup_requests%rowtype;
begin
  if not public.is_site_admin() then
    raise exception 'Admin access required';
  end if;

  select * into signup_request
  from public.student_signup_requests
  where id = p_request_id
  for update;

  if not found then
    raise exception 'Student registration request not found';
  end if;
  if signup_request.status <> 'pending' then
    raise exception 'This registration request has already been reviewed';
  end if;

  insert into public.student_profiles (email, full_name)
  values (lower(signup_request.email), signup_request.full_name)
  on conflict ((lower(email))) do nothing;

  update public.student_signup_requests
  set status = 'approved', reviewed_at = now(), reviewed_by = auth.uid()
  where id = p_request_id;
end;
$$;

revoke all on function public.approve_student_signup_request(uuid) from public;
grant execute on function public.approve_student_signup_request(uuid) to authenticated;
