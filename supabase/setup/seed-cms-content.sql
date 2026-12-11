-- One-time seed: copies the current website content (Phases 01-02 mock data)
-- into the CMS tables so the admin starts with real records.
-- Run in the Supabase SQL Editor AFTER 20261210100000_create_cms_schema.sql.
--
-- Safe to re-run: existing rows are never overwritten (on conflict do nothing),
-- so edits made in the CMS are kept.
-- Product images point at the placeholder artwork shipped with the website
-- (/images/products/...); replace them in the CMS with real photos.

begin;

insert into public.collections (name, slug, description, is_active)
values (
  'The Doomsday Drop',
  'doomsday-drop',
  'Every design is original artwork printed on a black tee. Open one to see the front, the back and the artwork up close, then message us on WhatsApp to order.',
  true
)
on conflict (slug) do nothing;

insert into public.products
  (product_code, slug, name, short_description, description, editorial_label,
   is_featured, is_published, front_image, back_image, artwork_image, created_at)
values
  ('DMS-001', 'not-ready', 'Not Ready', 'The line that started the drop, set in heavy condensed type.', 'A typographic chest print built around the drop''s opening line. Stacked condensed letters with a single green rule underneath.', 'Lead design', true, true, '/images/products/dms-001/front.svg', '/images/products/dms-001/back.svg', '/images/products/dms-001/artwork.svg', '2026-12-01T10:00:00Z'::timestamptz),
  ('DMS-002', 'eclipse-rite', 'Eclipse Rite', 'A dark disc with a burning edge, the moment before the light goes.', 'Concentric rings around a black eclipse, its rim catching the last of the light. Printed large across the chest.', null, true, true, '/images/products/dms-002/front.svg', '/images/products/dms-002/back.svg', '/images/products/dms-002/artwork.svg', '2026-12-01T11:00:00Z'::timestamptz),
  ('DMS-003', 'last-light', 'Last Light', 'A low sun sinking through bands of fading horizon.', 'A framed sunset broken into horizontal bands that brighten towards the ground. Quiet, square and graphic.', null, false, true, '/images/products/dms-003/front.svg', '/images/products/dms-003/back.svg', '/images/products/dms-003/artwork.svg', '2026-12-02T09:00:00Z'::timestamptz),
  ('DMS-004', 'fault-line', 'Fault Line', 'The ground splits. A single jagged line across the chest.', 'A seismic line running edge to edge under a condensed title, with two still horizons beneath it.', 'Back print', true, true, '/images/products/dms-004/front.svg', '/images/products/dms-004/back.svg', '/images/products/dms-004/artwork.svg', '2026-12-02T10:00:00Z'::timestamptz),
  ('DMS-005', 'sigil-26', 'Sigil 26', 'A nested diamond mark for the year everything changed.', 'Two nested diamonds crossed by a faint axis, with the year marked at the centre. A sign more than a picture.', null, true, true, '/images/products/dms-005/front.svg', '/images/products/dms-005/back.svg', '/images/products/dms-005/artwork.svg', '2026-12-03T09:00:00Z'::timestamptz),
  ('DMS-006', 'signal-lost', 'Signal Lost', 'A grid going dark, one block at a time.', 'A seven-by-seven grid with cells dropping out towards one corner, where a single green frame holds on.', null, false, true, '/images/products/dms-006/front.svg', '/images/products/dms-006/back.svg', '/images/products/dms-006/artwork.svg', '2026-12-03T10:00:00Z'::timestamptz),
  ('DMS-007', 'aftermath', 'Aftermath', 'A radiating mark for what comes after.', 'A solid core with lines breaking outward. In progress.', null, true, false, '/images/products/dms-007/front.svg', '/images/products/dms-007/back.svg', '/images/products/dms-007/artwork.svg', '2026-12-04T09:00:00Z'::timestamptz)
on conflict do nothing;

-- Attach every product without a collection to the default collection.
update public.products
set collection_id = (select id from public.collections where slug = 'doomsday-drop')
where collection_id is null;

insert into public.site_settings (key, value)
values
  ('site', '{"siteTitle": "The Doomsday Drop", "siteDescription": "A limited drop of original black T-shirts inspired by the arrival of a new era. Browse the designs and order on WhatsApp.", "collectionName": "The Doomsday Drop", "whatsappNumber": "", "instagramUrl": "https://www.instagram.com/", "defaultCurrency": "INR", "defaultPrice": 699, "defaultSizes": ["S", "M", "L", "XL", "XXL", "XXXL"], "defaultColour": "Black", "footerDescription": "A limited run of original T-shirt designs. Every piece is ordered directly over WhatsApp.", "copyrightText": "© 2026 The Doomsday Drop. Independent fan merchandise, not affiliated with Marvel or Disney."}'::jsonb),
  ('homepage', '{"hero": {"eyebrow": "A limited edition drop", "headlineLines": ["The world", "is not", "ready."], "description": "A collection inspired by the arrival of a new era. Designed for those who stand their ground.", "ctaLabel": "Explore the collection", "ctaHref": "/collection", "backgroundImage": null}, "featured": {"heading": "The designs", "description": "Original artwork, each printed on a black tee. Pick the one that says what you would rather not.", "viewAllLabel": "View every design"}, "about": {"statement": "Drawn once. Printed in black. Made for the night everything changes.", "paragraphs": ["This drop is a short run of T-shirts built around one idea: a new era arriving, and the people who hold their ground when it does.", "Every design is original artwork made for this collection. No borrowed logos and no reprinted posters, only the mood of the moment, worn."], "image": null}, "ordering": {"heading": "How to order", "description": "No cart and no checkout. You talk to us directly and we sort the rest.", "steps": [{"title": "Explore the collection", "description": "Look through the designs and open the one you want for a closer view."}, {"title": "Choose your design and size", "description": "Every tee is black and comes in S, M, L, XL, XXL and XXXL."}, {"title": "Message us on WhatsApp", "description": "Send the pre-filled message and we will confirm your order in the chat."}]}}'::jsonb)
on conflict (key) do nothing;

commit;

-- Check: expect 7 products (6 published), 1 collection, 2 settings rows.
select
  (select count(*) from public.products)                    as products,
  (select count(*) from public.products where is_published) as published,
  (select count(*) from public.collections)                 as collections,
  (select count(*) from public.site_settings)               as settings_rows;
