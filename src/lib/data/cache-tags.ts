/**
 * Cache tags for public website data. Public data functions tag their cached
 * results; CMS Server Actions call updateTag() with the same tags after a
 * change, so the next visitor gets fresh data immediately.
 */
export const CACHE_TAGS = {
  /** Every published-product list (homepage, collection, related, sitemap). */
  products: "products",
  /** One product page's data. */
  product: (slug: string) => `product:${slug}`,
  siteSettings: "site-settings",
  homepage: "homepage",
  /** Hero Experience: active hero and Doomsday hero settings. */
  hero: "hero",
  collections: "collections",
} as const;

/** Where Proxy sends unknown, draft and unpublished product URLs: a page that is always a real 404. */
export const MISSING_PRODUCT_PATH = "/missing-product";

/**
 * Placeholder for generateStaticParams when nothing is published yet (Cache
 * Components requires at least one param). Can never match a real slug.
 */
export const PLACEHOLDER_PRODUCT_SLUG = "__none__";
