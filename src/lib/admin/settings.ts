import "server-only";

import { normalizeHomepageContent, normalizeSiteSettings } from "@/lib/content/normalize";
import { normalizeHeroExperience } from "@/lib/hero/normalize";
import type { HomepageContent, SiteSettings } from "@/types/content";
import type { HeroExperience } from "@/types/hero";

import { CmsDataError, describeDbError, getAdminClient } from "./db";

export type SettingsKey = "site" | "homepage" | "hero";

async function readSetting(key: SettingsKey) {
  const supabase = await getAdminClient();
  const { data, error } = await supabase
    .from("site_settings")
    .select("value, updated_at")
    .eq("key", key)
    .maybeSingle<{ value: unknown; updated_at: string }>();
  if (error) throw new CmsDataError(describeDbError(error));
  return data;
}

export async function getSiteSettingsForAdmin(): Promise<{ settings: SiteSettings; saved: boolean }> {
  const row = await readSetting("site");
  return { settings: normalizeSiteSettings(row?.value), saved: Boolean(row) };
}

export async function getHomepageForAdmin(): Promise<{ content: HomepageContent; saved: boolean }> {
  const row = await readSetting("homepage");
  return { content: normalizeHomepageContent(row?.value), saved: Boolean(row) };
}

export async function getHeroForAdmin(): Promise<{ experience: HeroExperience; saved: boolean; updatedAt: string | null }> {
  const row = await readSetting("hero");
  return { experience: normalizeHeroExperience(row?.value), saved: Boolean(row), updatedAt: row?.updated_at ?? null };
}
