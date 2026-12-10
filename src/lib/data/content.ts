import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { fallbackCollection } from "@/data/fallback-content";
import { normalizeHomepageContent, normalizeSiteSettings } from "@/lib/content/normalize";
import { normalizeHeroExperience } from "@/lib/hero/normalize";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import type { Collection, HomepageContent, SiteSettings } from "@/types/content";
import type { HeroExperience } from "@/types/hero";

import { CACHE_TAGS } from "./cache-tags";

/**
 * Public settings, homepage content and collection, read from Supabase.
 * Cached and tagged like product data. If Supabase can't be reached the site
 * renders with fallback content instead of failing; fallbacks are not cached,
 * so the real content returns as soon as the database answers again.
 */

async function fetchSettingsDocument(key: "site" | "homepage" | "hero"): Promise<unknown> {
  "use cache";
  cacheLife("hours");
  cacheTag(key === "site" ? CACHE_TAGS.siteSettings : key === "homepage" ? CACHE_TAGS.homepage : CACHE_TAGS.hero);

  const { data, error } = await createPublicSupabaseClient()
    .from("site_settings")
    .select("value")
    .eq("key", key)
    .maybeSingle<{ value: unknown }>();
  if (error) throw new Error(`site_settings.${key} unavailable`);
  return data?.value ?? null;
}

async function withFallback<T>(load: () => Promise<T>, fallback: () => T): Promise<T> {
  try {
    return await load();
  } catch (error) {
    unstable_rethrow(error);
    return fallback();
  }
}

export async function getSiteSettings(): Promise<SiteSettings> {
  return withFallback(
    async () => normalizeSiteSettings(await fetchSettingsDocument("site")),
    () => normalizeSiteSettings(null),
  );
}

export async function getHomepageContent(): Promise<HomepageContent> {
  return withFallback(
    async () => normalizeHomepageContent(await fetchSettingsDocument("homepage")),
    () => normalizeHomepageContent(null),
  );
}

/** Hero Experience settings (Admin → Hero Experience); the approved defaults until saved. */
export async function getHeroExperience(): Promise<HeroExperience> {
  return withFallback(
    async () => normalizeHeroExperience(await fetchSettingsDocument("hero")),
    () => normalizeHeroExperience(null),
  );
}

async function fetchActiveCollection(): Promise<Collection | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.collections);

  const { data, error } = await createPublicSupabaseClient()
    .from("collections")
    .select("id, name, slug, description, is_active")
    .eq("is_active", true)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle<{ id: string; name: string; slug: string; description: string; is_active: boolean }>();
  if (error) throw new Error("collections unavailable");
  return data
    ? { id: data.id, name: data.name, slug: data.slug, description: data.description || fallbackCollection.description, isActive: data.is_active }
    : null;
}

/** The active collection shown on /collection. */
export async function getActiveCollection(): Promise<Collection> {
  return withFallback(async () => (await fetchActiveCollection()) ?? fallbackCollection, () => fallbackCollection);
}
