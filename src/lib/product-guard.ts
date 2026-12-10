import { NextResponse, type NextRequest } from "next/server";

import { MISSING_PRODUCT_PATH } from "@/lib/data/cache-tags";
import { SLUG_PATTERN } from "@/lib/slug";
import { getSupabaseConfig } from "@/lib/supabase/config";

/**
 * Proxy check for /products/<slug>, so unknown products get a real HTTP 404.
 *
 * With Cache Components a page starts streaming (status 200) before it can
 * call notFound(), so the slug must be checked before rendering. Unknown,
 * draft and unpublished slugs are rewritten to /missing-product, whose page
 * calls notFound() before rendering anything: same branded page, true 404.
 *
 * Every request asks Supabase, as the anonymous role (RLS: no drafts), whether
 * this one slug is published. Nothing is cached here, so a product returns 404
 * the moment it is unpublished and 200 the moment it is published. (Proxy
 * can't use the tag-invalidated cache the pages use: `use cache` has no effect
 * in Proxy.) If Supabase can't be reached, requests pass through and the page
 * handles it.
 */

const LOOKUP_TIMEOUT_MS = 5_000;

/** true / false, or null when it couldn't be determined. */
async function isPublishedSlug(slug: string): Promise<boolean | null> {
  if (!SLUG_PATTERN.test(slug)) return false;
  const config = getSupabaseConfig();
  if (!config) return null;
  try {
    const query = `select=slug&slug=eq.${encodeURIComponent(slug)}&is_published=eq.true&limit=1`;
    const response = await fetch(`${config.url}/rest/v1/products?${query}`, {
      headers: { apikey: config.publishableKey, Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS),
    });
    if (!response.ok) return null;
    const rows = (await response.json()) as { slug: string }[];
    return rows.length > 0;
  } catch {
    return null;
  }
}

export async function guardProductRoute(request: NextRequest) {
  const raw = request.nextUrl.pathname.slice("/products/".length);
  let slug: string;
  try {
    slug = decodeURIComponent(raw);
  } catch {
    slug = "";
  }
  const published = await isPublishedSlug(slug);
  if (published === false) {
    const url = request.nextUrl.clone();
    url.pathname = MISSING_PRODUCT_PATH;
    return NextResponse.rewrite(url);
  }
  return NextResponse.next();
}
