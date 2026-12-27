-- Run in Supabase Dashboard > SQL Editor.
-- After running this setup, add the UUIDs of the two owner accounts to
-- public.site_admins. See README.md for the short allowlist query.

create table if not exists public.portfolio_works (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 1 and 80),
  category text not null check (category in ('Blouses', 'Dresses', 'Maggam work', 'Other tailoring')),
  image_path text not null unique,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.customer_reviews (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 60),
  rating integer not null check (rating between 1 and 5),
  message text not null check (char_length(btrim(message)) between 1 and 500),
  created_at timestamptz not null default now()
);

create table if not exists public.site_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  added_at timestamptz not null default now()
);

alter table public.portfolio_works enable row level security;
alter table public.customer_reviews enable row level security;
alter table public.site_admins enable row level security;

revoke all on table public.site_admins from anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select on public.portfolio_works to anon;
grant select, insert, delete on public.portfolio_works to authenticated;
grant select, insert on public.customer_reviews to anon;
grant select, delete on public.customer_reviews to authenticated;

create or replace function public.is_site_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.site_admins where user_id = auth.uid()
  );
$$;

revoke all on function public.is_site_admin() from public, anon;
grant execute on function public.is_site_admin() to authenticated;

drop policy if exists "Public can read published work" on public.portfolio_works;
create policy "Public can read published work"
  on public.portfolio_works for select to anon, authenticated
  using (is_published = true);

drop policy if exists "Owner can read all work" on public.portfolio_works;
create policy "Owner can read all work"
  on public.portfolio_works for select to authenticated
  using (public.is_site_admin());

drop policy if exists "Owner can publish work" on public.portfolio_works;
create policy "Owner can publish work"
  on public.portfolio_works for insert to authenticated
  with check (public.is_site_admin());

drop policy if exists "Owner can remove work" on public.portfolio_works;
create policy "Owner can remove work"
  on public.portfolio_works for delete to authenticated
  using (public.is_site_admin());

drop policy if exists "Public can read reviews" on public.customer_reviews;
create policy "Public can read reviews"
  on public.customer_reviews for select to anon, authenticated
  using (true);

drop policy if exists "Anyone can submit a review" on public.customer_reviews;
create policy "Anyone can submit a review"
  on public.customer_reviews for insert to anon, authenticated
  with check (
    char_length(btrim(name)) between 1 and 60
    and rating between 1 and 5
    and char_length(btrim(message)) between 1 and 500
  );

drop policy if exists "Owner can remove reviews" on public.customer_reviews;
create policy "Owner can remove reviews"
  on public.customer_reviews for delete to authenticated
  using (public.is_site_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('kiran-fashions-works', 'kiran-fashions-works', true, 10485760,
        array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Owner can upload work photos" on storage.objects;
create policy "Owner can upload work photos"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'kiran-fashions-works' and public.is_site_admin());

drop policy if exists "Owner can remove work photos" on storage.objects;
create policy "Owner can remove work photos"
  on storage.objects for delete to authenticated
  using (bucket_id = 'kiran-fashions-works' and public.is_site_admin());

drop policy if exists "Owner can read work photo objects" on storage.objects;
create policy "Owner can read work photo objects"
  on storage.objects for select to authenticated
  using (bucket_id = 'kiran-fashions-works' and public.is_site_admin());
