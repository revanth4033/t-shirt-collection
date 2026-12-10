import "server-only";

import { normalizeHomepageContent, normalizeSiteSettings } from "@/lib/content/normalize";
import { IMAGE_BUCKET, isStoragePath } from "@/lib/storage/images";
import type { HomepageContent, SiteSettings } from "@/types/content";

import { CmsDataError, describeDbError, getAdminClient } from "./db";

type Client = Awaited<ReturnType<typeof getAdminClient>>;

async function read(supabase: Client, key: "site" | "homepage") {
  const { data, error } = await supabase.from("site_settings").select("value").eq("key", key).maybeSingle<{ value: unknown }>();
  if (error) throw new CmsDataError(describeDbError(error));
  return data?.value;
}

async function write(supabase: Client, key: "site" | "homepage", value: object) {
  const { data, error } = await supabase.from("site_settings").upsert({ key, value }, { onConflict: "key" }).select("key");
  if (error) throw new CmsDataError(describeDbError(error));
  if (!data?.length) throw new CmsDataError("The database refused the change. Your session may have ended: sign in again.");
}

/** Read-modify-write of the site settings document. */
export async function updateSiteSettings(change: (current: SiteSettings) => SiteSettings) {
  const supabase = await getAdminClient();
  const current = normalizeSiteSettings(await read(supabase, "site"));
  await write(supabase, "site", change(current));
}

/**
 * Read-modify-write of the homepage document. Returns Storage paths that the
 * change stopped referencing, after removing them from Storage.
 */
export async function updateHomepage(change: (current: HomepageContent) => HomepageContent) {
  const supabase = await getAdminClient();
  const current = normalizeHomepageContent(await read(supabase, "homepage"));
  const next = change(current);
  await write(supabase, "homepage", next);

  const before = [current.hero.backgroundImage, current.about.image];
  const after = new Set([next.hero.backgroundImage, next.about.image]);
  const orphaned = before.filter((path): path is string => Boolean(path) && isStoragePath(path!) && !after.has(path));
  if (orphaned.length) await supabase.storage.from(IMAGE_BUCKET).remove(orphaned);
}

/** Featured = exactly the given product ids. */
export async function setFeaturedProducts(ids: string[]) {
  const supabase = await getAdminClient();
  const list = `(${ids.join(",")})`;
  const clear = supabase.from("products").update({ is_featured: false }).eq("is_featured", true);
  const { error: clearError } = ids.length ? await clear.not("id", "in", list) : await clear;
  if (clearError) throw new CmsDataError(describeDbError(clearError));
  if (ids.length) {
    const { error } = await supabase.from("products").update({ is_featured: true }).in("id", ids);
    if (error) throw new CmsDataError(describeDbError(error));
  }
}
