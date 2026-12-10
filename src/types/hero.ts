/** Which homepage hero is live. Stored once, in the 'hero' settings document. */
export type HeroVariant = "doomsday" | "eclipse";

/**
 * Asset values are either a Storage object path in the hero-assets bucket
 * (e.g. "doomsday/desktop/hero-<uuid>.mp4") or one of the site's bundled
 * defaults (e.g. "/videos/doomsday-hero-desktop.mp4"). Null: not set.
 */
export interface DoomsdayHeroSettings {
  headline: string;
  disclaimer: { text: string; visible: boolean };
  countdown: {
    enabled: boolean;
    /** Local date and time in `timeZone`, as entered: "2026-12-17", "00:00". */
    date: string;
    time: string;
    /** IANA time zone, e.g. "Asia/Kolkata". */
    timeZone: string;
    /** The same moment as an ISO 8601 UTC timestamp, computed when saved. */
    releaseAt: string;
    /** Shown instead of the countdown once it reaches zero. */
    releasedMessage: string;
  };
  logo: { path: string; alt: string } | null;
  video: {
    /** False: the poster only, no video is loaded anywhere. */
    enabled: boolean;
    /** False: phones (760px and narrower) show the poster and load no video. */
    mobileEnabled: boolean;
    desktop: string | null;
    /** Null: phones use the desktop video. */
    mobile: string | null;
  };
  poster: string | null;
  /** CSS object-position values, e.g. "50% 30%". */
  position: { desktop: string; mobile: string };
  /** Extra darkening over the footage, 0 to 60 (%). 0 is the approved look. */
  overlay: number;
}

export interface HeroExperience {
  activeVariant: HeroVariant;
  doomsday: DoomsdayHeroSettings;
}
