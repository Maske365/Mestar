-- Meštar database. Paste into Supabase > SQL Editor and run once.
create table categories (slug text primary key, name_hr text not null, name_en text not null, sort int not null default 0);

create table specialists (
  id bigint generated always as identity primary key,
  name text not null,
  trades text[] not null,
  city text not null,
  county text not null,
  phone text, email text,
  source_url text not null,
  checked_on date not null,
  visible boolean not null default true   -- set false to honour a removal request
);

create table reviews (
  id bigint generated always as identity primary key,
  specialist_id bigint not null references specialists(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  reviewer_name text not null check (char_length(reviewer_name) between 2 and 40),
  rating int not null check (rating between 1 and 5),
  comment text not null check (char_length(comment) between 10 and 1500),
  photo_path text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now(),
  unique (specialist_id, user_id)          -- one review per person per specialist
);

create table admins (user_id uuid primary key references auth.users(id) on delete cascade);

create function is_admin() returns boolean language sql security definer stable set search_path = public
as $$ select exists (select 1 from admins where user_id = auth.uid()) $$;

alter table categories enable row level security;
alter table specialists enable row level security;
alter table reviews enable row level security;
alter table admins enable row level security;   -- no policies: not readable from the website

create policy "read categories" on categories for select using (true);
create policy "read specialists" on specialists for select using (visible or is_admin());
create policy "read reviews" on reviews for select using (status = 'approved' or user_id = auth.uid() or is_admin());
create policy "submit review" on reviews for insert to authenticated with check (
  user_id = auth.uid() and status = 'pending'
  and photo_path like auth.uid()::text || '/%'
  and exists (select 1 from storage.objects o where o.bucket_id = 'work-photos' and o.name = photo_path));
create policy "moderate reviews" on reviews for update to authenticated using (is_admin()) with check (is_admin());

-- Visitors never see reviewers' account ids, and can only set the fields of the form.
revoke all on reviews from anon, authenticated;
grant select (id, specialist_id, reviewer_name, rating, comment, photo_path, status, created_at) on reviews to anon, authenticated;
grant insert (specialist_id, reviewer_name, rating, comment, photo_path) on reviews to authenticated;
grant update (status) on reviews to authenticated;

create view specialist_ratings with (security_invoker = on) as
  select specialist_id, round(avg(rating), 1) as average, count(rating) as total
  from reviews where status = 'approved' group by specialist_id;
grant select on specialist_ratings to anon, authenticated;

-- Photos: private bucket, images only, max 5 MB.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('work-photos', 'work-photos', false, 5242880, array['image/jpeg','image/png','image/webp']);
create policy "upload own photo" on storage.objects for insert to authenticated
  with check (bucket_id = 'work-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "view approved photo" on storage.objects for select using (
  bucket_id = 'work-photos' and (public.is_admin()
    or (storage.foldername(name))[1] = auth.uid()::text
    or exists (select 1 from public.reviews r where r.photo_path = storage.objects.name and r.status = 'approved')));
