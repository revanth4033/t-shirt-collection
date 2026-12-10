import { heroAssetUrl } from "@/lib/storage/hero-assets";
import type { DoomsdayHeroSettings } from "@/types/hero";

/** What the Doomsday hero renders: settings with asset paths resolved to URLs. */
export interface DoomsdayHeroView {
  headline: string;
  disclaimer: string | null;
  countdown: { target: string; releasedMessage: string } | null;
  logo: { src: string; alt: string } | null;
  backdrop: {
    poster: string | null;
    /** Null when video is off or no video file is set. */
    video: { desktop: string; mobile: string | null; mobileEnabled: boolean } | null;
    position: { desktop: string; mobile: string };
  };
  /** Extra darkening, 0 to 0.6. */
  overlay: number;
}

export function toDoomsdayHeroView(settings: DoomsdayHeroSettings): DoomsdayHeroView {
  const { video } = settings;
  const desktopVideo = video.desktop ?? video.mobile;
  return {
    headline: settings.headline,
    disclaimer: settings.disclaimer.visible && settings.disclaimer.text ? settings.disclaimer.text : null,
    countdown: settings.countdown.enabled
      ? { target: settings.countdown.releaseAt, releasedMessage: settings.countdown.releasedMessage }
      : null,
    logo: settings.logo ? { src: heroAssetUrl(settings.logo.path), alt: settings.logo.alt } : null,
    backdrop: {
      poster: settings.poster ? heroAssetUrl(settings.poster) : null,
      video:
        video.enabled && desktopVideo
          ? {
              desktop: heroAssetUrl(desktopVideo),
              mobile: video.mobile && video.desktop ? heroAssetUrl(video.mobile) : null,
              mobileEnabled: video.mobileEnabled,
            }
          : null,
      position: settings.position,
    },
    overlay: settings.overlay / 100,
  };
}
