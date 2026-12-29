-- Run once in Supabase Dashboard > SQL Editor to allow the public homepage
-- to read the admin-managed About Deoria slideshow from site_settings.
drop policy if exists "Visitors can read homepage hero setting" on public.site_settings;
drop policy if exists "Visitors can read homepage settings" on public.site_settings;
create policy "Visitors can read homepage settings" on public.site_settings
  for select to anon, authenticated
  using (key in ('home_hero_image', 'about_slides'));
