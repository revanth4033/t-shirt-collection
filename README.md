# The Doomsday Drop

A cinematic showcase site for a limited T-shirt drop, with WhatsApp ordering and a Supabase-backed admin area. Full requirements: [`PRD.md`](./PRD.md).

## Run locally

```bash
npm install
cp .env.example .env.local   # then fill in the Supabase values and ADMIN_EMAIL
npm run dev                   # http://localhost:3000
```

Other scripts: `npm run lint`, `npx tsc --noEmit`, `npm run build && npm start`.

## Routes

| Route | Page |
|---|---|
| `/` | Homepage |
| `/collection` | Every published design; the label, headline and description are edited in Homepage content → Collection page |
| `/products/[slug]` | Product detail, prerendered for each published product |
| `/admin` | Admin sign in |
| `/admin/dashboard` | Admin overview: live product counts, recent updates, quick actions |
| `/admin/products` | Product list with search, filters, publish, feature, preview, delete |
| `/admin/products/new`, `/admin/products/[id]/edit` | Product form with image uploads |
| `/admin/products/[id]/preview` | Product rendered with the website's components (drafts too) |
| `/admin/content` | Homepage content: hero, announcement, featured, about, ordering steps, footer |
| `/admin/settings` | WhatsApp, Instagram, product defaults, delivery note and box, website information |
| `POST /admin/logout` | Sign out |

## Admin access

Admin sign-in uses Supabase Auth: see [`docs/admin-setup.md`](./docs/admin-setup.md). The CMS tables, security rules and image bucket: see [`docs/cms-setup.md`](./docs/cms-setup.md).

| Variable | Scope |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Public |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public (protected by RLS) |
| `ADMIN_EMAIL` | Server only |

## Structure

```text
src/
├── app/
│   ├── (public)/        public site: layout, homepage, collection/, products/[slug]/
│   ├── admin/           sign in (page.tsx, actions.ts), logout/route.ts, (protected)/dashboard
│   ├── layout.tsx       root html, fonts, metadata, motion settings
│   ├── not-found.tsx    branded 404
│   ├── robots.ts        indexing rules (/admin disallowed)
│   └── globals.css      design tokens (@theme) and global styles
├── components/
│   ├── admin/           login form, admin shell and nav, sign-out button
│   ├── home/            homepage sections
│   ├── layout/          site header, footer
│   ├── motion/          motion provider, scroll reveal
│   ├── products/        card, grid, gallery, size selector, order panel
│   └── ui/              button link, section heading, breadcrumbs, empty and 404 states
├── config/              site navigation and URL (site.ts), admin navigation (admin.ts)
├── data/fallback-content.ts  fallback copy, used only for fields missing in the CMS
├── lib/
│   ├── auth/admin.ts    server-side admin authorization (the only place access is decided)
│   ├── data/            public data access: Supabase, cached and tagged (see docs/cms-setup.md)
│   ├── supabase/        browser, server, proxy and public (session-less) clients; config
│   ├── product-guard.ts real 404s for unknown/draft product URLs (used by proxy.ts)
│   ├── format.ts        price and size formatting
│   ├── product-images.ts  ordered, labelled gallery images for a product
│   ├── motion.ts        animation timing tokens
│   └── whatsapp.ts      WhatsApp contact link
├── types/               Product, SiteSettings, HomepageContent, Collection
└── proxy.ts             /admin session handling; /products/<slug> 404 check
supabase/
├── migrations/          SQL migrations (admin_profiles; CMS schema, RLS and storage)
└── setup/               one-time SQL (register the administrator; seed CMS content)
public/images/products/<code>/   placeholder front, back and artwork images
```

Public pages read data only through `src/lib/data/*`, which queries Supabase as an anonymous visitor (RLS: published products only) and caches results until the CMS changes them.
