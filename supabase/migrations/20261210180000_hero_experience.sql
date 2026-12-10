-- Phase 07B: Hero Experience (Doomsday cinematic hero CMS).
-- Run once in the Supabase SQL Editor AFTER 20261210100000_create_cms_schema.sql.
-- Safe to re-run: every statement is idempotent. Nothing is dropped or deleted
-- except one CHECK constraint, which is re-created wider (all rows still pass).
--
-- What it does
--   1. Allows a third site_settings document, key 'hero', holding the active
--      hero version and the Doomsday hero settings. No new table or column;
--      reads and writes use the existing site_settings RLS policies
--      (public read, admin-only write through public.is_admin()).
--   2. Creates the public 'hero-assets' Storage bucket (videos, poster, logo),
--      separate from 'product-images', with admin-only upload and delete.
--
-- The existing 'site' and 'homepage' documents, products and the
-- product-images bucket and its policies are not touched.

-- ===========================================================================
-- 1. site_settings: allow the 'hero' document
-- ===========================================================================
do $$
declare
  existing text;
begin
  select conname into existing
  from pg_constraint
  where conrelid = 'public.site_settings'::regclass
    and contype = 'c'
    and pg_get_constraintdef(oid) ilike '%(key = any%';
  if existing is not null then
    execute format('alter table public.site_settings drop constraint %I', existing);
  end if;
end $$;

alter table public.site_settings
  add constraint site_settings_key_check check (key in ('site', 'homepage', 'hero'));

-- ===========================================================================
-- 2. Storage: hero-assets bucket
-- ===========================================================================
-- Public bucket: the homepage plays these files by URL. Anonymous visitors get
-- no list permission. Every upload gets a new, unique name, so files can be
-- cached for a year and a replacement never serves a stale copy.
-- Bucket-wide limits: 25 MB per file; MP4 video, JPEG, PNG and WebP only.
-- (The app limits poster and logo images to 5 MB and checks it again when
-- saving; Storage policies can't see a file's size at upload time.)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'hero-assets',
  'hero-assets',
  true,
  26214400,
  array['video/mp4', 'image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Admins (live session) can list and read object metadata: needed to verify
-- an upload before saving it and to delete replaced files.
drop policy if exists "Admins can read hero assets" on storage.objects;
create policy "Admins can read hero assets"
  on storage.objects for select to authenticated
  using (bucket_id = 'hero-assets' and (select public.is_admin()));

-- Admins can upload new files, only into the expected folders with the
-- expected extensions:
--   doomsday/desktop/<name>.mp4   doomsday/mobile/<name>.mp4
--   doomsday/poster/<name>.jpg|.png|.webp
--   doomsday/logo/<name>.png|.webp
drop policy if exists "Admins can upload hero assets" on storage.objects;
create policy "Admins can upload hero assets"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'hero-assets'
    and (select public.is_admin())
    and (
      name ~ '^doomsday/(desktop|mobile)/[a-z0-9-]{1,80}\.mp4$'
      or name ~ '^doomsday/poster/[a-z0-9-]{1,80}\.(jpg|png|webp)$'
      or name ~ '^doomsday/logo/[a-z0-9-]{1,80}\.(png|webp)$'
    )
  );

-- No update policy on purpose: files are never overwritten in place
-- (a replacement is a new file), so nobody can modify an existing asset.

-- Admins can delete hero assets (replaced, removed or abandoned files).
drop policy if exists "Admins can delete hero assets" on storage.objects;
create policy "Admins can delete hero assets"
  on storage.objects for delete to authenticated
  using (bucket_id = 'hero-assets' and (select public.is_admin()));

-- ===========================================================================
-- 3. Check (optional): run after the statements above
-- ===========================================================================
-- select pg_get_constraintdef(oid) from pg_constraint
--   where conrelid = 'public.site_settings'::regclass and conname = 'site_settings_key_check';
-- select id, public, file_size_limit, allowed_mime_types from storage.buckets where id = 'hero-assets';
-- select policyname, cmd from pg_policies
--   where schemaname = 'storage' and tablename = 'objects' and policyname ilike '%hero assets%';
