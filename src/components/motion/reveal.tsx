"use client";

import { motion } from "motion/react";

import { duration, ease } from "@/lib/motion";

interface RevealProps {
  children: React.ReactNode;
  /** Seconds to wait after entering the viewport, for staggering siblings. */
  delay?: number;
  className?: string;
}

/** Fades and lifts its content once, when it first scrolls into view. */
export function Reveal({ children, delay = 0, className }: RevealProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: duration.slow, ease: ease.cinematic, delay }}
    >
      {children}
    </motion.div>
  );
}
