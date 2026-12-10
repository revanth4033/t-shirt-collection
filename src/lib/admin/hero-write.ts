import "server-only";

import { normalizeHeroExperience } from "@/lib/hero/normalize";
import { checkHeroFile, HERO_ASSET_RULES, HERO_BUCKET, isHeroStoragePath, type HeroAssetKind } from "@/lib/storage/hero-assets";
import type { HeroExperience } from "@/types/hero";

import { CmsDataError, describeDbError, getAdminClient } from "./db";

type Client = Awaited<ReturnType<typeof getAdminClient>>;

/** Uploads not saved within this time are treated as abandoned and removed on the next save. */
const ABANDONED_AFTER_MS = 60 * 60 * 1000;

const KINDS: HeroAssetKind[] = ["desktop", "mobile", "poster", "logo"];

function assetsOf(experience: HeroExperience): Record<HeroAssetKind, string | null> {
  const d = experience.doomsday;
  return { desktop: d.video.desktop, mobile: d.video.mobile, poster: d.poster, logo: d.logo?.path ?? null };
}

/**
 * Server-side check of a newly referenced upload: it must exist in the
 * bucket, be non-empty, within this asset's size limit and of an allowed
 * type. (The browser checked too; this is the check that can't be bypassed.)
 */
async function verifyUpload(supabase: Client, kind: HeroAssetKind, path: string): Promise<string | null> {
  const { data, error } = await supabase.storage.from(HERO_BUCKET).info(path);
  if (error || !data) return "That upload couldn't be found. Upload the file again.";
  return checkHeroFile(kind, { type: data.contentType ?? "", size: data.size ?? 0 });
}

/**
 * Saves the Hero Experience document. Newly referenced uploads are verified
 * first; only after the save succeeds are files removed: the ones this save
 * stopped using, and abandoned uploads (never saved, over an hour old).
 * The previous working files are never touched before the new ones are saved.
 * Returns field errors for uploads that failed verification.
 */
export async function updateHeroExperience(next: HeroExperience): Promise<{ fieldErrors: Record<string, string> }> {
  const supabase = await getAdminClient();
  const { data: row, error: readError } = await supabase.from("site_settings").select("value").eq("key", "hero").maybeSingle<{ value: unknown }>();
  if (readError) throw new CmsDataError(describeDbError(readError));
  const before = assetsOf(normalizeHeroExperience(row?.value));
  const after = assetsOf(next);

  const fieldErrors: Record<string, string> = {};
  for (const kind of KINDS) {
    const path = after[kind];
    if (path && path !== before[kind] && isHeroStoragePath(path)) {
      const problem = await verifyUpload(supabase, kind, path);
      if (problem) fieldErrors[kind] = problem;
    }
  }
  if (Object.keys(fieldErrors).length) return { fieldErrors };

  const { data, error } = await supabase.from("site_settings").upsert({ key: "hero", value: next }, { onConflict: "key" }).select("key");
  if (error) throw new CmsDataError(describeDbError(error));
  if (!data?.length) throw new CmsDataError("The database refused the change. Your session may have ended: sign in again.");

  // Cleanup (best effort: a failure only leaves an unused file behind).
  const keep = new Set(Object.values(after).filter((path): path is string => Boolean(path)));
  const replaced = Object.values(before).filter((path): path is string => Boolean(path) && isHeroStoragePath(path!) && !keep.has(path!));
  const abandoned: string[] = [];
  const cutoff = Date.now() - ABANDONED_AFTER_MS;
  for (const kind of KINDS) {
    const folder = HERO_ASSET_RULES[kind].folder;
    const { data: files } = await supabase.storage.from(HERO_BUCKET).list(folder, { limit: 100 });
    for (const file of files ?? []) {
      const path = `${folder}/${file.name}`;
      const created = file.created_at ? Date.parse(file.created_at) : Date.now();
      if (file.id && !keep.has(path) && created < cutoff) abandoned.push(path);
    }
  }
  const remove = [...new Set([...replaced, ...abandoned])];
  if (remove.length) await supabase.storage.from(HERO_BUCKET).remove(remove);
  return { fieldErrors: {} };
}
