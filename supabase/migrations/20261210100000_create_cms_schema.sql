-- Phase 04: CMS schema, admin check with session revocation, RLS and storage.
-- Run once in the Supabase SQL Editor AFTER 20261209120000_create_admin_profiles.sql.
-- Safe to re-run: statements are idempotent.

-- ===========================================================================
-- 1. Admin check (includes Phase 03 "fix E": revoked sessions are rejected)
-- ===========================================================================
-- True only when the caller
--   * has an admin_profiles row with role 'admin', AND
--   * presents a JWT whose session still exists in auth.sessions and has not
--     reached its not_after time. Signing out deletes the session, so a
--     copied access token stops working for writes immediately instead of
--     at token expiry.
-- SECURITY DEFINER so it can read auth.sessions; search_path is pinned.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_profiles as ap
    where ap.id = (select auth.uid())
      and ap.role = 'admin'
  )
  and exists (
    select 1
    from auth.sessions as s
    where s.id = nullif((select auth.jwt()) ->> 'session_id', '')::uuid
      and s.user_id = (select auth.uid())
      and (s.not_after is null or s.not_after > now())
  );
$$;

revoke all on function public.is_admin() from public;
revoke all on function public.is_admin() from anon;
grant execute on function public.is_admin() to authenticated;

comment on function public.is_admin() is
  'Caller is an administrator with a live (not signed-out) session. Used by every CMS write policy.';

-- ===========================================================================
-- 2. updated_at maintenance
-- ===========================================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ===========================================================================
-- 3. Collections
-- ===========================================================================
create table if not exists public.collections (
  id          uuid        primary key default gen_random_uuid(),
  name        text        not null check (char_length(name) between 1 and 120),
  slug        text        not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text        not null default '',
  is_active   boolean     not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

drop trigger if exists collections_set_updated_at on public.collections;
create trigger collections_set_updated_at
  before update on public.collections
  for each row execute function public.set_updated_at();

-- ===========================================================================
-- 4. Products
-- ===========================================================================
create table if not exists public.products (
  id                uuid          primary key default gen_random_uuid(),
  collection_id     uuid          references public.collections (id) on delete set null,
  product_code      text          not null unique check (product_code ~ '^[A-Z0-9][A-Z0-9-]{1,31}$'),
  name              text          not null check (char_length(name) between 1 and 120),
  slug              text          not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 120),
  short_description text          not null default '' check (char_length(short_description) <= 300),
  description       text          not null default '' check (char_length(description) <= 5000),
  price             numeric(10,2) not null default 699 check (price >= 0 and price <= 1000000),
  currency          text          not null default 'INR' check (currency in ('INR')),
  sizes             text[]        not null default array['S','M','L','XL','XXL'],
  colours           text[]        not null default array['Black'],
  -- Image values are Storage object paths inside the product-images bucket
  -- (e.g. products/<id>/front-<uuid>.webp) or site-relative paths for the
  -- original placeholder artwork (e.g. /images/products/dms-001/front.svg).
  front_image       text,
  back_image        text,
  artwork_image     text,
  -- Additional images, in display order.
  gallery_images    text[]        not null default '{}',
  editorial_label   text          check (editorial_label is null or char_length(editorial_label) <= 40),
  is_featured       boolean       not null default false,
  is_published      boolean       not null default false,
  created_at        timestamptz   not null default now(),
  updated_at        timestamptz   not null default now(),

  constraint products_sizes_not_empty   check (cardinality(sizes) >= 1),
  constraint products_colours_not_empty check (cardinality(colours) >= 1),
  constraint products_gallery_limit     check (cardinality(gallery_images) <= 12),
  -- A product can't go live without its main image.
  constraint products_published_needs_front check (not is_published or front_image is not null)
);

create index if not exists products_published_created_idx on public.products (is_published, created_at);
create index if not exists products_updated_idx           on public.products (updated_at desc);
create index if not exists products_collection_idx        on public.products (collection_id);

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- ===========================================================================
-- 5. Site settings and homepage content (key -> JSON document)
-- ===========================================================================
create table if not exists public.site_settings (
  id         uuid        primary key default gen_random_uuid(),
  key        text        not null unique check (key in ('site', 'homepage')),
  value      jsonb       not null default '{}'::jsonb check (jsonb_typeof(value) = 'object'),
  updated_at timestamptz not null default now()
);

drop trigger if exists site_settings_set_updated_at on public.site_settings;
create trigger site_settings_set_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

-- ===========================================================================
-- 6. Row Level Security
-- ===========================================================================
alter table public.collections   enable row level security;
alter table public.products      enable row level security;
alter table public.site_settings enable row level security;

-- Table privileges: start from nothing, then grant exactly what RLS refines.
revoke all on table public.collections, public.products, public.site_settings from anon, authenticated;
grant select on table public.collections, public.products, public.site_settings to anon, authenticated;
grant insert, update, delete on table public.collections, public.products, public.site_settings to authenticated;

-- Collections
drop policy if exists "Public can read active collections" on public.collections;
create policy "Public can read active collections"
  on public.collections for select to anon, authenticated
  using (is_active);

drop policy if exists "Admins can read all collections" on public.collections;
create policy "Admins can read all collections"
  on public.collections for select to authenticated
  using ((select public.is_admin()));

drop policy if exists "Admins can insert collections" on public.collections;
create policy "Admins can insert collections"
  on public.collections for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins can update collections" on public.collections;
create policy "Admins can update collections"
  on public.collections for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "Admins can delete collections" on public.collections;
create policy "Admins can delete collections"
  on public.collections for delete to authenticated
  using ((select public.is_admin()));

-- Products: visitors see published products only; drafts are admin-only.
drop policy if exists "Public can read published products" on public.products;
create policy "Public can read published products"
  on public.products for select to anon, authenticated
  using (is_published);

drop policy if exists "Admins can read all products" on public.products;
create policy "Admins can read all products"
  on public.products for select to authenticated
  using ((select public.is_admin()));

drop policy if exists "Admins can insert products" on public.products;
create policy "Admins can insert products"
  on public.products for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins can update products" on public.products;
create policy "Admins can update products"
  on public.products for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "Admins can delete products" on public.products;
create policy "Admins can delete products"
  on public.products for delete to authenticated
  using ((select public.is_admin()));

-- Site settings: public content (shown on the website), admin-only writes.
drop policy if exists "Public can read site settings" on public.site_settings;
create policy "Public can read site settings"
  on public.site_settings for select to anon, authenticated
  using (true);

drop policy if exists "Admins can insert site settings" on public.site_settings;
create policy "Admins can insert site settings"
  on public.site_settings for insert to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins can update site settings" on public.site_settings;
create policy "Admins can update site settings"
  on public.site_settings for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "Admins can delete site settings" on public.site_settings;
create policy "Admins can delete site settings"
  on public.site_settings for delete to authenticated
  using ((select public.is_admin()));

-- ===========================================================================
-- 7. Storage: product-images bucket
-- ===========================================================================
-- Public bucket: images are served by URL (needed for the public website).
-- Object names contain random UUIDs, and anonymous visitors get no list
-- permission, so unpublished images can't be discovered.
-- Images only, max 5 MB each.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Only administrators (with a live session) can list, upload, replace or delete.
drop policy if exists "Admins can read product images" on storage.objects;
create policy "Admins can read product images"
  on storage.objects for select to authenticated
  using (bucket_id = 'product-images' and (select public.is_admin()));

drop policy if exists "Admins can upload product images" on storage.objects;
create policy "Admins can upload product images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and (select public.is_admin()));

drop policy if exists "Admins can update product images" on storage.objects;
create policy "Admins can update product images"
  on storage.objects for update to authenticated
  using (bucket_id = 'product-images' and (select public.is_admin()))
  with check (bucket_id = 'product-images' and (select public.is_admin()));

drop policy if exists "Admins can delete product images" on storage.objects;
create policy "Admins can delete product images"
  on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and (select public.is_admin()));
