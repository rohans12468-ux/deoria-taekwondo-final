-- Run once in Supabase SQL Editor after schema.sql.
create table if not exists public.site_videos (
  id uuid primary key default gen_random_uuid(),
  platform text not null check (platform in ('youtube', 'instagram')),
  source_url text not null unique,
  title text not null,
  description text not null default '',
  category text not null default 'training' check (category in ('training', 'competition')),
  position integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists site_videos_public_order_idx
  on public.site_videos(is_published, position, created_at desc);

alter table public.site_videos enable row level security;

drop policy if exists "Admins manage site videos" on public.site_videos;
create policy "Admins manage site videos" on public.site_videos
  for all to authenticated
  using (public.is_site_admin())
  with check (public.is_site_admin());

drop policy if exists "Visitors read published site videos" on public.site_videos;
create policy "Visitors read published site videos" on public.site_videos
  for select to anon, authenticated
  using (is_published = true);

grant select on public.site_videos to anon, authenticated;
grant insert, update, delete on public.site_videos to authenticated;

insert into public.site_videos (platform, source_url, title, description, category, position)
values
  ('youtube', 'https://www.youtube.com/watch?v=hJRttnp64LA', 'Match Study: Yang Hui Chan vs John Kent', 'International Kyorugi match footage published by Perfect Imperfection.', 'training', 1),
  ('youtube', 'https://www.youtube.com/watch?v=I0KGWROTB_Y', 'Satyam vs Shivam — Junior 55 kg Bout', 'Junior 55 kg taekwondo bout featuring Satyam and Shivam in Deoria.', 'competition', 2),
  ('youtube', 'https://www.youtube.com/watch?v=h6mc1cjHSnk', 'District Taekwondo Championship — Senior Division', 'Senior division championship bout in Deoria. Original video: Martial Artist Vivek.', 'competition', 3),
  ('youtube', 'https://www.youtube.com/watch?v=DVtMGnXgbfA', 'Abhishek Kumar vs Nikhil — PSS Bout', 'Taekwondo match footage from Deoria Stadium.', 'competition', 4),
  ('youtube', 'https://www.youtube.com/watch?v=DRdV5KFvjRE', 'TFI State Championship 2025–26 — Abhishek Kumar, Senior 58 kg', 'Senior 58 kg taekwondo bout between Deoria and Lucknow.', 'competition', 5),
  ('youtube', 'https://www.youtube.com/watch?v=iW4FQYlTPWo', 'TFI State Championship 2025–26 — Abhishek Kumar vs Naveen', 'Senior 58 kg bout at the TFI State Championship.', 'competition', 6)
on conflict (source_url) do nothing;
