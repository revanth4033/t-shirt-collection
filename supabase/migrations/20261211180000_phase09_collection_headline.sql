-- ===========================================================================
-- Phase 09: Collection page headline
--
-- Adds collections.headline: the large /collection headline, one or two lines
-- joined by a newline. Empty ('') means "use the original copy" (Every /
-- design.), so the live page looks the same until the headline is saved in
-- Admin -> Homepage Content -> Collection page.
--
-- Additive and idempotent: safe to run more than once.
--   - No existing row, column, policy, grant or trigger changes. Adding a
--     column with a constant default doesn't rewrite or UPDATE rows, so the
--     updated_at trigger doesn't fire and every updated_at stays as it is.
--   - Existing table-level grants and row-level security already cover the
--     new column: visitors read it on active collections, admins write it.
--
-- ORDER: run this BEFORE deploying the Phase 09 code, which reads the column.
-- (Code deployed first would fall back to the original copy and the admin
-- panel would show a load error until this runs.)
-- ===========================================================================

begin;

alter table public.collections
  add column if not exists headline text not null default '';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'collections_headline_length'
      and conrelid = 'public.collections'::regclass
  ) then
    alter table public.collections
      add constraint collections_headline_length check (char_length(headline) <= 60);
  end if;
end
$$;

comment on column public.collections.headline is
  'The /collection headline: one or two lines joined by a newline. Empty means the original copy. Edited in Admin -> Homepage Content -> Collection page.';

commit;

-- ---------------------------------------------------------------------------
-- Read-only checks (run separately; SELECT only)
-- ---------------------------------------------------------------------------
-- Before: note each row's updated_at.
--   select id, slug, name, is_active, updated_at from public.collections order by created_at;
--
-- After:
--   -- the column, its default and constraint
--   select column_name, data_type, is_nullable, column_default
--   from information_schema.columns
--   where table_schema = 'public' and table_name = 'collections' and column_name = 'headline';
--   select conname, pg_get_constraintdef(oid) from pg_constraint
--   where conrelid = 'public.collections'::regclass and conname = 'collections_headline_length';
--
--   -- rows unchanged apart from the new empty headline (updated_at as before)
--   select id, slug, name, is_active, headline = '' as headline_empty, updated_at
--   from public.collections order by created_at;
--
--   -- the trigger is still enabled (expect O)
--   select tgname, tgenabled from pg_trigger where tgname = 'collections_set_updated_at';
