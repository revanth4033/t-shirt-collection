"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import type { DoomsdayHeroView } from "@/lib/hero/resolve";

/** Widths at or below this use the portrait cut. Matches the max-[760px] position classes in doomsday-hero.tsx. */
export const MOBILE_VIDEO_MAX_WIDTH = 760;

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const PHONE = `(max-width: ${MOBILE_VIDEO_MAX_WIDTH}px)`;

function subscribe(onChange: () => void) {
  const queries = [window.matchMedia(REDUCED_MOTION), window.matchMedia(PHONE)];
  for (const query of queries) query.addEventListener("change", onChange);
  return () => {
    for (const query of queries) query.removeEventListener("change", onChange);
  };
}
/** Motion allowed, and the visitor hasn't asked to save data. */
const motionAllowed = () =>
  !window.matchMedia(REDUCED_MOTION).matches &&
  !(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
const isPhone = () => window.matchMedia(PHONE).matches;
/** The server never renders the video: the poster is always the first paint. */
const notOnServer = () => false;

interface HeroVideoProps {
  video: NonNullable<DoomsdayHeroView["backdrop"]["video"]>;
  className: string;
}

/**
 * Muted, looping background footage over the poster. Added only in the
 * browser, only when motion is welcome (and, on phones, when the CMS allows
 * phone video), and only one cut is fetched (the <source> media query picks
 * it). It stays invisible until frames are actually playing, so a slow load,
 * a failed file or blocked autoplay all simply leave the poster showing.
 */
export function HeroVideo({ video, className }: HeroVideoProps) {
  // Phones get no video at all when the CMS turns phone video off (poster only).
  const allowed = useSyncExternalStore(subscribe, () => motionAllowed() && (video.mobileEnabled || !isPhone()), notOnServer);
  const [playing, setPlaying] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!allowed || !element) return;
    // Muted must be set as a property before play() for autoplay to be allowed everywhere.
    element.muted = true;
    element.defaultMuted = true;
    let retry: (() => void) | null = null;
    const start = () => {
      element.play().catch(() => {
        // Autoplay blocked (e.g. low-power mode): keep the poster, try again on the first touch or click.
        if (retry) return;
        retry = () => void element.play().catch(() => {});
        window.addEventListener("pointerdown", retry, { once: true });
      });
    };
    start();
    return () => {
      if (retry) window.removeEventListener("pointerdown", retry);
    };
  }, [allowed]);

  if (!allowed) return null;

  return (
    <video
      ref={ref}
      aria-hidden
      tabIndex={-1}
      muted
      loop
      autoPlay
      playsInline
      preload="auto"
      disablePictureInPicture
      disableRemotePlayback
      onPlaying={() => setPlaying(true)}
      className={`${className} transition-opacity duration-700 ${playing ? "opacity-100" : "opacity-0"}`}
    >
      {video.mobile ? <source src={video.mobile} type="video/mp4" media={`(max-width: ${MOBILE_VIDEO_MAX_WIDTH}px)`} /> : null}
      <source src={video.desktop} type="video/mp4" />
    </video>
  );
}
