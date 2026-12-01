-- supabase/schema.sql
--
-- Purpose: everything the Exotic Fruit Store needs in its Supabase Postgres
-- database: the `fruits1` table, the admin list, Row Level Security (who may
-- read or change what), the `fruit-images` storage bucket. (The starting
-- fruit data is in seed.sql.)
--
-- How to use: open your Supabase project -> SQL Editor -> New query, paste
-- this whole file and click Run. It is safe to run once on a fresh project.
-- (It is NOT run automatically by the app.) The starting fruits are in
-- supabase/seed.sql: run this file first, then that one.

-- ---------------------------------------------------------------------------
-- 1. The fruits1 table (one row per fruit).
-- ---------------------------------------------------------------------------
create table public.fruits1 (
  -- Unique number for each fruit; Postgres assigns it automatically.
  id bigint generated always as identity primary key,
  -- Display name, e.g. 'Dragon Fruit'. Required.
  name text not null,
  -- Country or region the fruit comes from.
  origin text not null default '',
  -- Short taste/appearance text shown on the front page card.
  description text not null default '',
  -- Longer product text shown on the product page.
  details text not null default '',
  -- Image location: a site path like '/fruits/mango.svg' now, or a Supabase
  -- Storage URL once the admin panel uploads images.
  image_url text not null default '',
  -- Price in US dollars (4.50 = $4.50). Can never be negative.
  price numeric(8, 2) not null default 0 check (price >= 0),
  -- Whether the fruit can currently be bought.
  in_stock boolean not null default true,
  -- How many are in stock. 0 means the fruit shows as Out of stock even when
  -- `in_stock` above is true. Can never be negative.
  quantity integer not null default 0 check (quantity >= 0),
  -- Archived fruits are hidden from the store but kept so they can be restored.
  archived boolean not null default false,
  -- When the row was created / last changed (kept up to date by a trigger).
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Function + trigger that stamp `updated_at` every time a fruit is edited.
create function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger fruits1_set_updated_at
before update on public.fruits1
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 2. The admins list: which signed-in users may change fruits.
--    After creating your admin user (Authentication -> Users -> Add user),
--    add them with the INSERT at the bottom of this file.
-- ---------------------------------------------------------------------------
create table public.admins (
  -- Points at the user in Supabase Auth; deleting the user removes the row.
  user_id uuid primary key references auth.users (id) on delete cascade
);

-- Helper used by the security rules below: true when the person making the
-- request is signed in AND listed in `admins`.
-- `security definer` lets it read `admins` even though that table is locked.
create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------------------------------------------------------------------------
-- 3. Row Level Security: turn it on, then allow only what we want.
-- ---------------------------------------------------------------------------
alter table public.fruits1 enable row level security;
alter table public.admins enable row level security;

-- Anyone (including visitors who are not signed in) may READ fruits that are
-- not archived; admins may also read archived ones (to restore them).
create policy "Anyone can read non-archived fruits"
  on public.fruits1 for select
  using (not archived or public.is_admin());

-- Only admins may add, change or delete fruits.
create policy "Admins can insert fruits"
  on public.fruits1 for insert
  to authenticated
  with check (public.is_admin());

create policy "Admins can update fruits"
  on public.fruits1 for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete fruits"
  on public.fruits1 for delete
  to authenticated
  using (public.is_admin());

-- `admins` has no policies on purpose: nobody can read or edit it through the
-- app. Only you, in the SQL Editor, can add or remove admins.

-- ---------------------------------------------------------------------------
-- 4. Storage bucket for fruit pictures (used by the Phase 2 admin panel).
-- ---------------------------------------------------------------------------
-- Public bucket: pictures can be viewed by anyone via their URL.
-- `on conflict do nothing` skips this if the bucket already exists (Supabase
-- does not allow deleting buckets with SQL, so a re-run keeps the old one).
insert into storage.buckets (id, name, public)
values ('fruit-images', 'fruit-images', true)
on conflict (id) do nothing;

-- Only admins may upload, replace or delete pictures in that bucket.
create policy "Admins can upload fruit images"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'fruit-images' and public.is_admin());

create policy "Admins can update fruit images"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'fruit-images' and public.is_admin());

create policy "Admins can delete fruit images"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'fruit-images' and public.is_admin());

-- ---------------------------------------------------------------------------
-- 5. LATER (Phase 2): make your admin user an admin.
--    1) Authentication -> Users -> Add user (email + password).
--    2) Replace the email below with that user's email, uncomment, and run.
-- ---------------------------------------------------------------------------
-- insert into public.admins (user_id)
-- select id from auth.users where email = 'your-admin-email@example.com';
