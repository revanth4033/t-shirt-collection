-- Phase 08: XXXL becomes a standard size.
--
-- Run once in the Supabase SQL Editor, AFTER the Phase 08 application code is
-- deployed. (Older code drops "XXXL" when it reads or saves sizes; the new
-- code reads it, and also reads any legacy "3XL" as "XXXL".)
--
-- Safe to re-run: every change is guarded, so a second run changes nothing.
-- One transaction: if any statement fails, nothing is changed.
--
-- What it changes, and nothing else:
--   1. products.sizes column default -> S, M, L, XL, XXL, XXXL.
--   2. products.sizes on every product (published and drafts): legacy "3XL"
--      becomes "XXXL", "XXXL" is added, duplicates are removed and the list is
--      put in display order. Every other size (including XS) is kept. No
--      other column changes: names, codes, prices, images, publication and
--      featured status are untouched.
--   3. site_settings 'site' document: defaultSizes gets "XXXL" (legacy "3XL"
--      renamed). Every other setting in the document is kept as it is.
--   4. site_settings 'homepage' document: the ordering step sentence
--      "comes in S, M, L, XL and XXL." becomes "comes in S, M, L, XL, XXL and
--      XXXL.", only if that exact original sentence is still there.
--
-- updated_at: the tables' updated_at triggers are switched off for the
-- duration of this transaction only, so these bulk changes keep every row's
-- existing timestamp (the admin's "last updated" dates stay meaningful). The
-- triggers are switched back on before COMMIT; if anything fails, the
-- rollback restores them too (DDL is transactional in PostgreSQL).
--
-- Display order (must match ALL_SIZES in src/types/product.ts):
--   XS, S, M, L, XL, XXL, XXXL

-- ===========================================================================
-- 0. Optional read-only check BEFORE running (select only, changes nothing)
-- ===========================================================================
-- select product_code, is_published, sizes, updated_at from public.products order by product_code;
-- select value->'defaultSizes' as default_sizes, updated_at from public.site_settings where key = 'site';
-- select value->'ordering'->'steps' as ordering_steps from public.site_settings where key = 'homepage';

begin;

alter table public.products      disable trigger products_set_updated_at;
alter table public.site_settings disable trigger site_settings_set_updated_at;

-- ===========================================================================
-- 1. Column default for new rows (the app always sends sizes explicitly;
--    this covers SQL inserts and the seed script).
-- ===========================================================================
alter table public.products
  alter column sizes set default array['S', 'M', 'L', 'XL', 'XXL', 'XXXL'];

-- ===========================================================================
-- 2. Every product: add XXXL, rename legacy 3XL, de-duplicate, display order.
--    Only the sizes column is written, and only on rows that still need it.
-- ===========================================================================
update public.products as p
set sizes = (
  select array_agg(n.size order by array_position(array['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'], n.size), n.size)
  from (
    select distinct case when s = '3XL' then 'XXXL' else s end as size
    from unnest(p.sizes || array['XXXL']) as s
  ) as n
)
where not (p.sizes @> array['XXXL'])
   or p.sizes && array['3XL'];

-- ===========================================================================
-- 3. Default sizes in the 'site' document (Website settings -> Product
--    defaults). jsonb_set replaces only the defaultSizes key.
-- ===========================================================================
update public.site_settings
set value = jsonb_set(
  value,
  '{defaultSizes}',
  (
    select to_jsonb(array_agg(n.size order by array_position(array['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'], n.size), n.size))
    from (
      select case when s = '3XL' then 'XXXL' else s end as size
      from jsonb_array_elements_text(value -> 'defaultSizes') as s
      union
      select 'XXXL'
    ) as n
  )
)
where key = 'site'
  and jsonb_typeof(value -> 'defaultSizes') = 'array'
  and (not (value -> 'defaultSizes' @> '["XXXL"]'::jsonb) or value -> 'defaultSizes' @> '["3XL"]'::jsonb);

-- ===========================================================================
-- 4. Homepage ordering step copy, only where the original sentence remains
--    (an administrator's own wording is never overwritten).
-- ===========================================================================
update public.site_settings
set value = replace(value::text, 'comes in S, M, L, XL and XXL.', 'comes in S, M, L, XL, XXL and XXXL.')::jsonb
where key = 'homepage'
  and value::text like '%comes in S, M, L, XL and XXL.%';

alter table public.products      enable trigger products_set_updated_at;
alter table public.site_settings enable trigger site_settings_set_updated_at;

commit;

-- ===========================================================================
-- 5. Read-only verification AFTER running (select only, changes nothing)
-- ===========================================================================
-- Every product has XXXL, none has 3XL (expect 0 rows):
-- select product_code, sizes from public.products
--   where not (sizes @> array['XXXL']) or sizes && array['3XL'];
--
-- Full list (sizes in display order; prices, status and updated_at unchanged):
-- select product_code, is_published, price, sizes, updated_at from public.products order by product_code;
--
-- Default sizes (expect ["S", "M", "L", "XL", "XXL", "XXXL"] unless XS was a default too):
-- select value->'defaultSizes' as default_sizes, updated_at from public.site_settings where key = 'site';
--
-- Ordering copy (step 2 should read "... comes in S, M, L, XL, XXL and XXXL."):
-- select value->'ordering'->'steps' as ordering_steps from public.site_settings where key = 'homepage';
--
-- Column default and triggers back on (expect tgenabled = 'O' for both):
-- select column_default from information_schema.columns
--   where table_schema = 'public' and table_name = 'products' and column_name = 'sizes';
-- select tgname, tgenabled from pg_trigger
--   where tgname in ('products_set_updated_at', 'site_settings_set_updated_at');
