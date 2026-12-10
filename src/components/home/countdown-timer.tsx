"use client";

import { useSyncExternalStore } from "react";

import { getCountdown, pad } from "@/lib/countdown";

/**
 * The current time in whole seconds, as an external store. Each tick is
 * scheduled for the next second boundary and every render reads the real
 * clock, so the countdown never drifts, even after the tab sleeps.
 */
function subscribe(onTick: () => void) {
  let timer = 0;
  const schedule = () => {
    timer = window.setTimeout(() => {
      onTick();
      schedule();
    }, 1000 - (Date.now() % 1000) + 10);
  };
  const onVisible = () => document.visibilityState === "visible" && onTick();
  schedule();
  document.addEventListener("visibilitychange", onVisible);
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", onVisible);
  };
}
const nowInSeconds = () => Math.floor(Date.now() / 1000);
/** No clock on the server: the first render shows neutral placeholders, so hydration always matches. */
const noTimeYet = () => null;

const UNITS = ["Days", "Hours", "Minutes", "Seconds"] as const;

interface CountdownTimerProps {
  /** ISO 8601 instant, e.g. "2026-12-16T18:30:00.000Z" (17 Dec 2026, 00:00 IST). */
  target: string;
  releasedMessage: string;
}

export function CountdownTimer({ target, releasedMessage }: CountdownTimerProps) {
  const now = useSyncExternalStore(subscribe, nowInSeconds, noTimeYet);
  const parts = now === null ? null : getCountdown(Date.parse(target), now * 1000);

  if (parts?.done) {
    return (
      <p className="flex min-h-[1.25em] items-center justify-center text-[clamp(2.375rem,5.28vw,4.75rem)] leading-none font-extrabold tracking-[0.01em] text-bone uppercase [font-stretch:112%]">
        {releasedMessage}
      </p>
    );
  }

  const values = parts ? [parts.days, parts.hours, parts.minutes, parts.seconds].map(pad) : ["--", "--", "--", "--"];

  return (
    <div
      role="timer"
      className="flex items-start justify-center text-[clamp(2.375rem,5.28vw,4.75rem)] text-bone [font-stretch:112%]"
    >
      {UNITS.map((unit, index) => (
        <div key={unit} className="contents">
          {index > 0 ? (
            <span aria-hidden className="mx-[0.17em] text-[0.84em] leading-none font-extrabold text-bone/35">
              :
            </span>
          ) : null}
          <span className="flex w-[1.42em] flex-col items-center">
            <span className="leading-none font-extrabold tracking-[0.01em] tabular-nums">{values[index]}</span>
            <span className="mt-[0.08em] text-[clamp(0.5rem,0.7vw,0.625rem)] font-semibold tracking-[0.22em] text-ash uppercase [font-stretch:100%]">
              {unit}
            </span>
          </span>
        </div>
      ))}
    </div>
  );
}
