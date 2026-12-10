import type { HeroExperience } from "@/types/hero";

/**
 * Defaults for the Hero Experience: the approved Doomsday hero. Used until
 * settings are saved in the CMS (Admin → Hero Experience), and as the
 * fallback when Supabase can't be reached. The bundled footage lives in
 * /public/videos and /public/images/doomsday.
 */
export const defaultHeroExperience: HeroExperience = {
  activeVariant: "doomsday",
  doomsday: {
    headline: "Doomsday is coming",
    disclaimer: { text: "Unofficial fan project · Not affiliated with Marvel or Disney", visible: true },
    countdown: {
      enabled: true,
      date: "2026-12-17",
      time: "00:00",
      timeZone: "Asia/Kolkata",
      // 17 December 2026, 00:00:00 in Asia/Kolkata (UTC+05:30).
      releaseAt: "2026-12-16T18:30:00.000Z",
      releasedMessage: "Doomsday is here",
    },
    logo: null,
    video: {
      enabled: true,
      mobileEnabled: true,
      desktop: "/videos/doomsday-hero-desktop.mp4",
      mobile: "/videos/doomsday-hero-mobile.mp4",
    },
    poster: "/images/doomsday/hero-poster.jpg",
    position: { desktop: "50% 30%", mobile: "50% 20%" },
    overlay: 0,
  },
};

/** Bundled files the CMS may point at (besides uploads). */
export const BUNDLED_HERO_ASSETS = {
  desktop: ["/videos/doomsday-hero-desktop.mp4"],
  mobile: ["/videos/doomsday-hero-mobile.mp4"],
  poster: ["/images/doomsday/hero-poster.jpg"],
  logo: [] as string[],
} as const;
