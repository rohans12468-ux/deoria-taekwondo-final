-- Run this once in Supabase Dashboard > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.site_photos (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('gallery', 'poomsae', 'other')),
  image_url text not null,
  cloudinary_public_id text,
  title text not null default '',
  caption text not null default '',
  position integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  unique (category, image_url)
);

create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create or replace function public.is_site_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_site_admin() from public;
grant execute on function public.is_site_admin() to authenticated;

alter table public.admin_users enable row level security;
alter table public.site_photos enable row level security;
alter table public.site_settings enable row level security;

drop policy if exists "Admins can read their admin record" on public.admin_users;
create policy "Admins can read their admin record" on public.admin_users
  for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists "Admins can manage site photos" on public.site_photos;
create policy "Admins can manage site photos" on public.site_photos
  for all to authenticated using (public.is_site_admin())
  with check (public.is_site_admin());

drop policy if exists "Visitors can read published photos" on public.site_photos;
create policy "Visitors can read published photos" on public.site_photos
  for select to anon, authenticated using (is_published = true);

drop policy if exists "Admins can manage site settings" on public.site_settings;
create policy "Admins can manage site settings" on public.site_settings
  for all to authenticated using (public.is_site_admin())
  with check (public.is_site_admin());

drop policy if exists "Visitors can read homepage hero setting" on public.site_settings;
drop policy if exists "Visitors can read homepage settings" on public.site_settings;
create policy "Visitors can read homepage settings" on public.site_settings
  for select to anon, authenticated using (key in ('home_hero_image', 'about_slides', 'home_gallery_slides'));

grant usage on schema public to anon, authenticated;
grant select on public.site_photos, public.site_settings to anon, authenticated;
grant select on public.admin_users to authenticated;
grant insert, update, delete on public.site_photos, public.site_settings to authenticated;

-- Admin bootstrap: first create the admin's email/password account in
-- Authentication > Users, then replace the email below and run this insert.
-- It is intentionally not available as a public signup/API operation.
-- insert into public.admin_users (user_id)
-- select id from auth.users where lower(email) = lower('YOUR_ADMIN_EMAIL')
-- on conflict (user_id) do nothing;
