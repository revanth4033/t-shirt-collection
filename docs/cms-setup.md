# CMS setup (Phase 04)

The CMS needs two SQL files run once in Supabase. Do them in this order, after the Phase 03 admin setup (`docs/admin-setup.md`).

## 1. Create the CMS tables, security rules and image bucket

Supabase Dashboard → **SQL Editor** → **New query** → paste the whole file → **Run**:

```
supabase/migrations/20261210100000_create_cms_schema.sql
```

It creates:

| Object | Purpose |
|---|---|
| `public.is_admin()` | True only for an administrator whose session is still live (signed-out tokens fail) |
| `public.collections` | The drop's collection (one for now) |
| `public.products` | Every design, with image paths and gallery order |
| `public.site_settings` | Two JSON documents: `site` (settings) and `homepage` (homepage copy) |
| Storage bucket `product-images` | Product and homepage images; images only, max 5 MB |
| RLS policies | Visitors read published products, active collections and settings; only administrators write anything, including images |

It is safe to run again; nothing is duplicated.

## 2. Copy the current website content into the CMS

New query → paste and run:

```
supabase/setup/seed-cms-content.sql
```

It adds the 7 current designs (6 published, 1 draft), the collection, the site settings and the homepage copy. The last query should show `7 | 6 | 1 | 2`. Running it again never overwrites edits made in the CMS.

## 3. Use the CMS

```bash
npm run dev
```

Sign in at http://localhost:3000/admin.

| Page | What it does |
|---|---|
| `/admin/dashboard` | Product counts, default price, recently updated products, quick actions |
| `/admin/products` | Search, filter, publish/unpublish, feature, preview and delete |
| `/admin/products/new`, `/admin/products/<id>/edit` | Full product form with image uploads |
| `/admin/products/<id>/preview` | The product rendered with the website's own components (works for drafts) |
| `/admin/content` | Hero, announcement, featured designs, about, ordering steps, collection page, footer |
| `/admin/settings` | WhatsApp, Instagram, product defaults, delivery note and delivery box, website title and description |
| `/admin/hero` | Hero Experience: which homepage hero is live, and the Doomsday hero's videos, poster, logo, text, countdown and framing (see below) |

The public website reads these tables directly; changes appear on the next page load (see "How public pages stay up to date").

## Images

- Stored in the `product-images` bucket: `products/<product-id>/<kind>-<random>.<ext>` and `site/<kind>-<random>.<ext>`.
- Uploads go straight from the browser to Supabase Storage with the administrator's session; Storage RLS (`is_admin()`) decides.
- Replaced or removed images are deleted when you save. Deleting a product deletes its whole folder.
- The bucket is public-read so the website can show images. File names contain random IDs and visitors can't list the bucket, so unpublished images can't be found by browsing.

## Security model

1. **Proxy:** signed-out visitors can't reach any `/admin` page.
2. **Server:** every CMS page and Server Action calls `requireAdmin()` (Supabase Auth session, `admin_profiles` row, `ADMIN_EMAIL`).
3. **Database:** every write policy requires `public.is_admin()`, which also checks the session still exists in `auth.sessions`. A token copied before sign-out can no longer change anything.

## Product sizes

The default sizes are **S, M, L, XL, XXL, XXXL** (Website settings → Product defaults, also the database column default). New products start with them. XS is an optional extra an administrator can tick for an individual product or add to the defaults.

XXXL was originally stored as `3XL`. The app reads any stored `3XL` as XXXL (and saves it back as XXXL), so the two never appear side by side. The Phase 08 migration renames stored values (below).

## Phase 08: XXXL, announcement and delivery details

**Run once, after deploying the Phase 08 code:** `supabase/migrations/20261211120000_phase08_xxxl_size.sql` in the SQL Editor. It adds XXXL to every product (drafts included) and to the default sizes, renames any `3XL`, sets the column default, and updates the homepage ordering step "comes in S, M, L, XL and XXL." if that original sentence is still there. Nothing else changes, and every `updated_at` is kept. It is safe to run again. Read-only check queries are at the end of the file. Deploy the code first: older code drops `XXXL` when it reads or saves sizes.

SQL changes skip the CMS's cache refresh, so afterwards either redeploy, or save **Website settings → Product defaults**, **Homepage content → How to order** and any one product once (without changing anything). Otherwise pages pick up the change within the hour.

**New CMS settings** (no new tables or keys; stored in the existing JSON documents, with defaults used until first saved):

| Setting | Where to edit | Stored in | Shown |
|---|---|---|---|
| Announcement: show/hide, small label, headline, supporting text, optional button (show/hide, label, destination) | Homepage content → Announcement | `site_settings.homepage` → `announcement` | Homepage, between the hero (either version) and the designs. Copy only: no timer, deadline or price logic. |
| Delivery charges note: show/hide, text | Website settings → Delivery charges note | `site_settings.site` → `deliveryNote` | Product pages and the admin product preview, under the price |
| Delivery information: show/hide, heading, headline, exactly two place/details rows | Website settings → Delivery information | `site_settings.site` → `deliveryInfo` | Product pages and the admin product preview, inside "How ordering works" |

Saving the announcement refreshes the `homepage` cache tag; saving either delivery setting refreshes `site-settings`. The WhatsApp order message is unchanged and never mentions delivery charges.

## Phase 09: Collection page

**Run once, BEFORE deploying the Phase 09 code:** `supabase/migrations/20261211180000_phase09_collection_headline.sql` in the SQL Editor. It adds `collections.headline` (empty by default, limited to 60 characters). No row, policy, grant or trigger changes, and every `updated_at` is kept. It is safe to run again. Read-only check queries are at the end of the file. Run it first because the new code reads the column: deployed without it, `/collection` shows the original copy and the admin panel can't load.

**Homepage content → Collection page** edits the words at the top of `/collection`. All three are saved together in one update of the active collection row (the first active one by creation date, the same row the page shows). Its `id`, `slug` and `is_active` are never changed, and no row is created:

| Field | Column | Notes |
|---|---|---|
| Small label | `collections.name` | Only on `/collection`. The header and footer name is `site_settings.site` → `collectionName`, a separate value. |
| Headline | `collections.headline` | One or two lines (the second indented), up to 12 characters a line. About 7 show at full size on every screen; a longer line is set smaller so it never overflows. |
| Description | `collections.description` | Also the page's search and social sharing description. |

Empty values show the original copy. Saving refreshes the `collections` cache tag, so the page and its metadata update on the next request. Designs, price, sizes and colour on that page still come from the products and Website settings → Product defaults.

## Known follow-ups

- **Copyright text appears in two places.** It's editable in Homepage content → Footer and in Website settings → Website information. Both edit the same stored value, but a page that was already open shows the old text until it's reloaded.
- **Abandoned uploads.** Images uploaded while creating a product that is never saved stay in Storage under `products/<id>/`. Saved products clean up replaced images, and deleting a product removes its folder; a cleanup for never-saved folders is still to do.

## How public pages stay up to date

- **Reads:** `src/lib/data/*` queries Supabase with a session-less client (anonymous role), so RLS returns published products only, even for a signed-in administrator. Results are cached with `'use cache'` and tagged: `products`, `product:<slug>`, `homepage`, `site-settings`, `hero`, `collections`.
- **Writes:** every CMS Server Action calls `updateTag()` for the data it changed, so the next visitor gets fresh data. Product changes expire the product lists and the product's page (old and new slug); homepage sections expire `homepage`; settings and the footer expire `site-settings`; Hero Experience saves expire `hero`.
- **Safety net:** cached data also revalidates hourly (`cacheLife("hours")`), which covers edits made directly in Supabase.
- **Builds always read fresh data:** the public Supabase client sends its requests with `cache: "no-store"` (`src/lib/supabase/public.ts`). Caching happens only in the `'use cache'` functions above. Without it, Next.js also kept each response in `.next/cache/fetch-cache` for 15 minutes and a following `next build` (including one on a host that restores the build cache, such as Vercel) reused that copy instead of querying Supabase.
- **Failures:** if Supabase can't be reached, settings and homepage copy fall back to the original content (`src/data/fallback-content.ts`), the homepage still renders, and collection or product pages show a branded "try again" page. Failed reads are never cached.
- **Build:** `next build` reads the published products to prerender their pages, so it needs the Supabase environment variables.
- **Hosting note:** cached pages are sent with `Cache-Control: s-maxage=3600, stale-while-revalidate=82800`. On Vercel the CDN consumes both directives and browsers receive `public, max-age=0, must-revalidate`. If the site were ever served by `next start` with no CDN in front, browsers would see `stale-while-revalidate` directly; in local testing that made Chrome hold repeated prefetch requests for several seconds. Put a CDN in front, or drop the hourly `cacheLife` safety net, in that case.

## Hero Experience (Phase 07B)

**Setup:** run `supabase/migrations/20261210180000_hero_experience.sql` once in the SQL Editor. It allows the `hero` row in `site_settings` and creates the public `hero-assets` bucket (25 MB per file; MP4, JPEG, PNG and WebP only) with admin-only upload, read-listing and delete policies. Product-image policies are not touched. There is deliberately no update policy, so an uploaded file can never be overwritten.

**Admin → Hero Experience** (`/admin/hero`) edits one draft and publishes it with **Save and publish**:

| Section | Settings |
|---|---|
| Hero version | Doomsday cinematic hero or the original Eclipse hero. Each keeps its own content; the Eclipse hero is still edited in Homepage content. |
| Preview | Desktop (1440 × 900) or mobile (390 × 844). Shows unsaved changes; runs in an admin-only page (`/admin/hero-preview`) and never touches the live site. |
| Background video and poster | Desktop MP4 (> 760px) and mobile MP4 (≤ 760px), 25 MB each; poster JPG/PNG/WebP, 5 MB. Each visitor downloads one video only. |
| Film logo | PNG or WebP, 5 MB, plus a description for screen readers. It fits the reserved slot, uncropped; without a logo the slot stays empty. |
| Headline and disclaimer | Headline (60 characters); disclaimer text (120) and a show/hide switch. |
| Countdown | Show/hide, date, time (24-hour), IANA time zone (default 17 Dec 2026, 00:00, Asia/Kolkata), and the message shown once it ends. The moment is stored as a UTC timestamp, so every visitor counts to the same instant. |
| Video playback | Video on/off, phone video on/off (off: phones get the poster only), desktop and mobile framing (object-position), extra darkening 0–60% (0% is the approved look). |

**Files:**
- Stored as `hero-assets/doomsday/{desktop,mobile,poster,logo}/<kind>-<uuid>.<ext>`. Every upload gets a new name, so a replacement is a new URL and no cache can serve the old file.
- Uploads go from the browser to Storage with the admin's session, with progress and cancel. The browser checks the type, size and that the file can be decoded, and warns about unusual dimensions or a logo with no transparency.
- **Save** re-checks every newly referenced upload on the server (it must exist, with an allowed type and size for its slot) before writing anything.
- After a successful save, files the save stopped using are deleted. So are uploads never saved for over an hour.
- Uploads replaced, removed or discarded before saving are deleted at once. The previous live file is never deleted before the new settings are saved.

**Defaults:** with no `hero` row (or if Supabase is unreachable) the site shows the approved hero from `src/data/doomsday-hero.ts`, using the bundled `/videos/doomsday-hero-*.mp4` and `/images/doomsday/hero-poster.jpg`. **Use built-in file** in the admin switches a slot back to the bundled file.

**Known limit:** the bucket's MIME list applies to the whole bucket, so Storage itself would accept MP4 bytes at a `.png` logo path. The save-time verification refuses to publish such a file, so it can never appear on the site.

## Product 404s

`/products/<slug>` returns a real HTTP 404 for unknown, draft and unpublished products. `src/proxy.ts` asks Supabase, as an anonymous visitor, whether the requested slug is published, on every request to a product URL, and rewrites misses to `/missing-product`, a page that calls `notFound()` before rendering anything, so it is a real 404 every time it is built or refreshed.

- **No cache in Proxy, by design:** a product returns 404 the moment it is unpublished and 200 the moment it is published. Proxy can't use the tag-invalidated cache the pages use (`use cache` has no effect in Proxy), so any cache there would delay unpublishing.
- **Cost:** one small Supabase query (at most one row) per request to a product URL, including the browser's background prefetches of product links. It adds about 0.1 s per product request. The page data itself stays cached as described above.
- **If Supabase is unreachable** (or takes over 5 seconds), Proxy lets the request through and the page answers from its cached data, or shows its not-found or "try again" page.
