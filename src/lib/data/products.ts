import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { mapProductRow, PRODUCT_COLUMNS, toDisplayProduct, type ProductRow } from "@/lib/db/products";
import { SLUG_PATTERN } from "@/lib/slug";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import type { Product } from "@/types/product";

import { CACHE_TAGS } from "./cache-tags";

/**
 * Public product data, read from Supabase (products table).
 *
 * - Reads run as the anonymous role, so RLS only ever returns published
 *   products; every query also filters on is_published explicitly.
 * - Results are cached ('use cache') and tagged. The CMS calls updateTag()
 *   after each product change, so edits appear on the next request. The
 *   'hours' profile is a safety net for changes made outside the CMS.
 * - Failures throw PublicDataError and are never cached.
 */

export class PublicDataError extends Error {
  constructor(message = "Product data is temporarily unavailable.") {
    super(message);
    this.name = "PublicDataError";
  }
}

export async function getPublishedProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.products);

  const { data, error } = await createPublicSupabaseClient()
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("is_published", true)
    .order("created_at", { ascending: true })
    .returns<ProductRow[]>();

  if (error) throw new PublicDataError();
  return data.map((row) => toDisplayProduct(mapProductRow(row)));
}

export async function getFeaturedProducts(): Promise<Product[]> {
  const published = await getPublishedProducts();
  return published.filter((product) => product.isFeatured);
}

/** A published product by slug, or null for unknown slugs, drafts and unpublished products. */
export async function getPublishedProductBySlug(slug: string): Promise<Product | null> {
  "use cache";
  cacheLife("hours");
  // Invalid slugs (including the reserved 404 slug) can never match a product:
  // answer before tagging, so product edits don't expire the 404 page.
  if (!SLUG_PATTERN.test(slug)) return null;
  cacheTag(CACHE_TAGS.products, CACHE_TAGS.product(slug));

  const { data, error } = await createPublicSupabaseClient()
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle<ProductRow>();

  if (error) throw new PublicDataError();
  return data ? toDisplayProduct(mapProductRow(data)) : null;
}

/**
 * Other published products to show after a product: the designs that follow it
 * in collection order, wrapping around, so every product gets a different set.
 * Returns fewer than `limit` when the collection is small.
 */
export async function getRelatedProducts(slug: string, limit = 3): Promise<Product[]> {
  const published = await getPublishedProducts();
  const index = published.findIndex((product) => product.slug === slug);
  if (index === -1) return published.slice(0, limit);
  const following = [...published.slice(index + 1), ...published.slice(0, index)];
  return following.slice(0, limit);
}
