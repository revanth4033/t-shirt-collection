"use server";

import { revalidatePath, updateTag } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { CmsDataError } from "@/lib/admin/db";
import { updateHeroExperience } from "@/lib/admin/hero-write";
import { fail, text, type ActionResult, type FieldErrors } from "@/lib/admin/validation";
import { CACHE_TAGS } from "@/lib/data/cache-tags";
import { isValidPosition, normalizeHeroExperience } from "@/lib/hero/normalize";
import { isValidTimeZone, zonedToUtcIso } from "@/lib/hero/time";
import { allowedHeroAssetValue, type HeroAssetKind } from "@/lib/storage/hero-assets";
import type { HeroExperience } from "@/types/hero";

export interface HeroSaveResult extends ActionResult {
  /** The settings as saved, when ok. */
  saved?: HeroExperience;
}

const obj = (value: unknown): Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : {};

/**
 * Saves every Hero Experience setting at once (the page edits one draft and
 * previews it before publishing). Validates everything here; the database
 * RLS (is_admin) and the upload verification are the final say.
 */
export async function saveHeroExperience(input: unknown): Promise<HeroSaveResult> {
  const errors: FieldErrors = {};
  const v = obj(input);
  const d = obj(v.doomsday);
  const disclaimer = obj(d.disclaimer);
  const countdown = obj(d.countdown);
  const video = obj(d.video);
  const position = obj(d.position);
  const logoInput = obj(d.logo);

  const activeVariant = v.activeVariant;
  if (activeVariant !== "doomsday" && activeVariant !== "eclipse") errors.activeVariant = "Choose which hero to show.";

  const headline = text(d.headline, 60);
  if (!headline) errors.headline = "Enter a headline (up to 60 characters).";

  const disclaimerText = text(disclaimer.text, 120);
  const disclaimerVisible = disclaimer.visible === true;
  if (disclaimerVisible && !disclaimerText) errors.disclaimer = "Enter the disclaimer, or turn it off.";

  const date = text(countdown.date, 10);
  const time = text(countdown.time, 5);
  const timeZone = text(countdown.timeZone, 64);
  const releasedMessage = text(countdown.releasedMessage, 60);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) errors.countdownDate = "Choose the release date.";
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) errors.countdownTime = "Enter the time as HH:MM (24-hour).";
  if (!isValidTimeZone(timeZone)) errors.timeZone = "Choose a valid time zone, like Asia/Kolkata.";
  const releaseAt = zonedToUtcIso(date, time, timeZone);
  if (!releaseAt && !errors.countdownDate && !errors.countdownTime && !errors.timeZone) errors.countdownDate = "That date doesn't exist.";
  if (!releasedMessage) errors.releasedMessage = "Enter the message shown once the countdown ends.";

  const asset = (kind: HeroAssetKind, value: unknown) => {
    const allowed = allowedHeroAssetValue(kind, value);
    if (allowed === false) errors[kind] = "Upload this file again.";
    return allowed || null;
  };
  const desktop = asset("desktop", video.desktop);
  const mobile = asset("mobile", video.mobile);
  const poster = asset("poster", d.poster);
  const logoPath = asset("logo", logoInput.path);
  const logoAlt = text(logoInput.alt, 120);
  if (logoPath && !logoAlt) errors.logoAlt = "Describe the logo for screen readers, e.g. the film title.";

  const videoEnabled = video.enabled === true;
  if (videoEnabled && !desktop && !mobile) errors.video = "Upload a video, or turn the background video off.";

  const desktopPosition = text(position.desktop, 9);
  const mobilePosition = text(position.mobile, 9);
  if (!isValidPosition(desktopPosition)) errors.positionDesktop = "Use two percentages, like 50% 30%.";
  if (!isValidPosition(mobilePosition)) errors.positionMobile = "Use two percentages, like 50% 20%.";

  const overlay = typeof d.overlay === "number" && Number.isInteger(d.overlay) ? d.overlay : NaN;
  if (!(overlay >= 0 && overlay <= 60)) errors.overlay = "Choose a darkening between 0% and 60%.";

  if (Object.keys(errors).length) return fail("Some settings need attention.", errors);

  const next: HeroExperience = {
    activeVariant: activeVariant as HeroExperience["activeVariant"],
    doomsday: {
      headline,
      disclaimer: { text: disclaimerText, visible: disclaimerVisible },
      countdown: { enabled: countdown.enabled === true, date, time, timeZone, releaseAt: releaseAt!, releasedMessage },
      logo: logoPath ? { path: logoPath, alt: logoAlt } : null,
      video: { enabled: videoEnabled, mobileEnabled: video.mobileEnabled === true, desktop, mobile },
      poster,
      position: { desktop: desktopPosition, mobile: mobilePosition },
      overlay,
    },
  };

  try {
    const { fieldErrors } = await updateHeroExperience(next);
    if (Object.keys(fieldErrors).length) return fail("An upload couldn't be verified.", fieldErrors);
    revalidatePath("/admin", "layout");
    updateTag(CACHE_TAGS.hero);
    return { ok: true, message: "Hero saved. The homepage shows it from the next visit.", saved: normalizeHeroExperience(next) };
  } catch (error) {
    unstable_rethrow(error);
    return fail(error instanceof CmsDataError ? error.message : "Couldn't save. Try again.");
  }
}
