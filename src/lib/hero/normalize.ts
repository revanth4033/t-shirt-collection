import { defaultHeroExperience } from "@/data/doomsday-hero";
import { allowedHeroAssetValue } from "@/lib/storage/hero-assets";
import type { DoomsdayHeroSettings, HeroExperience } from "@/types/hero";

import { isValidTimeZone, zonedToUtcIso } from "./time";

/**
 * Stored 'hero' document → complete settings. Anything missing or invalid
 * falls back to the approved defaults, so a partial or damaged document can
 * never break the homepage.
 */

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const obj = (value: unknown) => (isObject(value) ? value : {});
const str = (value: unknown, fallback: string, max = 200) =>
  typeof value === "string" ? value.trim().slice(0, max) : fallback;
const bool = (value: unknown, fallback: boolean) => (typeof value === "boolean" ? value : fallback);

const POSITION = /^(100|\d{1,2})% (100|\d{1,2})%$/;
export const isValidPosition = (value: string) => POSITION.test(value);

export function normalizeDoomsday(raw: unknown): DoomsdayHeroSettings {
  const d = defaultHeroExperience.doomsday;
  const v = obj(raw);
  const disclaimer = obj(v.disclaimer);
  const countdown = obj(v.countdown);
  const video = obj(v.video);
  const position = obj(v.position);
  const logo = obj(v.logo);

  const date = str(countdown.date, d.countdown.date, 10);
  const time = str(countdown.time, d.countdown.time, 5);
  const zone = str(countdown.timeZone, d.countdown.timeZone, 64);
  const timeZone = isValidTimeZone(zone) ? zone : d.countdown.timeZone;
  const releaseAt = zonedToUtcIso(date, time, timeZone);

  const asset = (kind: "desktop" | "mobile" | "poster" | "logo", value: unknown, fallback: string | null) => {
    if (value === undefined) return fallback;
    const allowed = allowedHeroAssetValue(kind, value);
    return allowed === false ? fallback : allowed;
  };
  const logoPath = asset("logo", logo.path, null);
  const overlay = typeof v.overlay === "number" && Number.isFinite(v.overlay) ? Math.round(Math.min(60, Math.max(0, v.overlay))) : d.overlay;
  const desktopPosition = str(position.desktop, d.position.desktop, 9);
  const mobilePosition = str(position.mobile, d.position.mobile, 9);

  return {
    headline: str(v.headline, d.headline, 60) || d.headline,
    disclaimer: { text: str(disclaimer.text, d.disclaimer.text, 120), visible: bool(disclaimer.visible, d.disclaimer.visible) },
    countdown: {
      enabled: bool(countdown.enabled, d.countdown.enabled),
      ...(releaseAt ? { date, time, timeZone, releaseAt } : { date: d.countdown.date, time: d.countdown.time, timeZone: d.countdown.timeZone, releaseAt: d.countdown.releaseAt }),
      releasedMessage: str(countdown.releasedMessage, d.countdown.releasedMessage, 60) || d.countdown.releasedMessage,
    },
    logo: logoPath ? { path: logoPath, alt: str(logo.alt, "", 120) } : null,
    video: {
      enabled: bool(video.enabled, d.video.enabled),
      mobileEnabled: bool(video.mobileEnabled, d.video.mobileEnabled),
      desktop: asset("desktop", video.desktop, d.video.desktop),
      mobile: asset("mobile", video.mobile, d.video.mobile),
    },
    poster: asset("poster", v.poster, d.poster),
    position: {
      desktop: isValidPosition(desktopPosition) ? desktopPosition : d.position.desktop,
      mobile: isValidPosition(mobilePosition) ? mobilePosition : d.position.mobile,
    },
    overlay,
  };
}

export function normalizeHeroExperience(raw: unknown): HeroExperience {
  const v = obj(raw);
  return {
    activeVariant: v.activeVariant === "eclipse" || v.activeVariant === "doomsday" ? v.activeVariant : defaultHeroExperience.activeVariant,
    doomsday: normalizeDoomsday(v.doomsday),
  };
}
