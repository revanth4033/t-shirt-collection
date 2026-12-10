import "server-only";

import { createClient } from "@supabase/supabase-js";

import { requireSupabaseConfig } from "./config";

/**
 * Supabase client for public website reads. It carries no session, so every
 * query runs as the anonymous role and RLS returns public data only (published
 * products, active collections, site settings), even if the visitor happens
 * to be a signed-in administrator. That also makes the results safe to cache
 * and share between visitors.
 *
 * Its requests are sent with `cache: "no-store"`. Caching belongs to the
 * `'use cache'` functions that call it (src/lib/data/*: hourly lifetime, tags
 * invalidated by admin saves). Without this, Next.js also stores each
 * response in its fetch cache (.next/cache/fetch-cache) for the default 15
 * minutes, and the next `next build` reuses that copy instead of asking
 * Supabase, so a deploy could ship CMS content up to 15 minutes old. Inside
 * a `'use cache'` function "no-store" only skips that extra copy; the
 * function's own caching is unchanged.
 */
const noStoreFetch: typeof fetch = (input, init) => fetch(input, { ...init, cache: "no-store" });

export function createPublicSupabaseClient() {
  const { url, publishableKey } = requireSupabaseConfig();
  return createClient(url, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: noStoreFetch },
  });
}
