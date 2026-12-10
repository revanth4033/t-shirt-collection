"use client";

import { MotionConfig } from "motion/react";

/**
 * Honours the visitor's reduced-motion setting for every Motion animation:
 * transforms are skipped, opacity fades still run.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
