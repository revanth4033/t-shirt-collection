export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  /** True once the target has been reached. Values never go below zero. */
  done: boolean;
}

/** Whole time left from `nowMs` until `targetMs`, clamped at zero. */
export function getCountdown(targetMs: number, nowMs: number): CountdownParts {
  const total = Math.max(0, Math.floor(targetMs / 1000) - Math.floor(nowMs / 1000));
  return {
    days: Math.floor(total / 86_400),
    hours: Math.floor((total % 86_400) / 3_600),
    minutes: Math.floor((total % 3_600) / 60),
    seconds: total % 60,
    done: total === 0,
  };
}

/** Two digits at least: 7 → "07", 123 → "123". */
export const pad = (value: number) => String(value).padStart(2, "0");
