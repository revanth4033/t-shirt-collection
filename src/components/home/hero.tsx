"use client";

import { motion } from "motion/react";
import Image from "next/image";

import { ButtonLink } from "@/components/ui/button-link";
import { duration, ease } from "@/lib/motion";
import type { HeroContent } from "@/types/content";

export interface HeroFact {
  label: string;
  value: string;
}

interface HeroProps {
  content: HeroContent;
  facts: HeroFact[];
}

/** Horizontal offset per headline line: the middle line steps in across the eclipse. */
const lineOffsets = ["", "pl-[12vw] lg:pl-[24%]", ""];

const LINE_DELAY = 0.35;
const LINE_STAGGER = 0.14;

export function Hero({ content, facts }: HeroProps) {
  const settleDelay = LINE_DELAY + LINE_STAGGER * content.headlineLines.length + 0.2;

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-svh flex-col overflow-hidden pt-(--spacing-header)"
    >
      {/* Atmosphere: forest light behind the eclipse, fading to black at the floor. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-20 bg-[radial-gradient(ellipse_70%_60%_at_78%_38%,rgb(24_37_26/0.95),transparent_70%),linear-gradient(to_bottom,transparent_55%,var(--color-void))]"
      />

      {content.backgroundImage ? null : <Eclipse className={ECLIPSE_BACKDROP} />}

      <div className="container-site flex flex-1 flex-col">
        <motion.p
          className="mt-8 flex items-center gap-3 text-xs font-semibold tracking-[0.3em] text-ash uppercase md:mt-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: duration.slow, delay: 0.15 }}
        >
          <span aria-hidden className="size-1.5 bg-signal" />
          {content.eyebrow}
        </motion.p>

        <h1
          id="hero-title"
          className="mt-auto pt-10 pb-10 font-condensed text-display-xl text-bone md:pb-14"
        >
          {content.headlineLines.map((line, index) => (
            <span key={line} className={`block overflow-hidden pb-[0.04em] ${lineOffsets[index] ?? ""}`}>
              <motion.span
                className="block"
                initial={{ y: "105%" }}
                animate={{ y: "0%" }}
                transition={{
                  duration: duration.epic,
                  ease: ease.cinematic,
                  delay: LINE_DELAY + LINE_STAGGER * index,
                }}
              >
                {line}
              </motion.span>
              {index < content.headlineLines.length - 1 ? " " : null}
            </span>
          ))}
        </h1>

        {/*
          With a CMS image, the eclipse becomes its frame. One element, two
          placements: below lg it sits under the headline in the page flow;
          from lg it returns to the eclipse's place on the right.
        */}
        {content.backgroundImage ? (
          <Eclipse className={ECLIPSE_FRAMED} image={content.backgroundImage} />
        ) : null}
      </div>

      <motion.div
        className="border-t border-line"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: duration.slow, delay: settleDelay }}
      >
        <div className="container-site grid gap-8 py-8 md:grid-cols-12 md:items-center md:gap-6 md:py-10">
          <p className="max-w-sm text-base text-bone/85 md:col-span-5 md:text-lg lg:col-span-4">
            {content.description}
          </p>

          <div className="md:col-span-7 lg:col-span-4">
            <ButtonLink href={content.ctaHref} size="lg" className="w-full sm:w-auto">
              {content.ctaLabel}
            </ButtonLink>
          </div>

          <dl className="grid grid-cols-3 border-t border-line pt-6 md:col-span-12 md:border-t-0 md:pt-0 lg:col-span-4 lg:border-l lg:pl-8">
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt className="text-xs text-ash">{fact.label}</dt>
                <dd className="mt-1 font-condensed text-3xl text-bone">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </motion.div>
    </section>
  );
}

/**
 * Desktop (lg+) placement, shared by both variants. The diameter is 90% of the
 * original min(84svh,56vw). The left edge stays where it was (104vw minus the
 * original diameter), so the headline still crosses the circle; the right
 * edge therefore sits just inside the viewport. Centred vertically, which
 * keeps the top edge clear of the navigation.
 */
const ECLIPSE_DESKTOP =
  "lg:top-1/2 lg:right-[calc(min(8.4svh,5.6vw)_-_4vw)] lg:w-[min(75.6svh,50.4vw)] lg:-translate-y-1/2";

/** Without an image: behind the headline at every width. */
const ECLIPSE_BACKDROP = `absolute top-[11%] -right-[38vw] -z-10 w-[118vw] sm:top-[8%] sm:-right-[22vw] sm:w-[88vw] ${ECLIPSE_DESKTOP}`;

/**
 * With an image: under the headline (never overlapping it) below lg, scaled
 * to the viewport's width and height so the description and CTA still reach
 * the first screen on a typical phone; from lg, the shared desktop placement.
 */
const ECLIPSE_FRAMED = `relative mb-8 ml-auto w-[min(64vw,28svh,26rem)] sm:mb-12 lg:absolute lg:-z-10 lg:mb-0 lg:ml-0 ${ECLIPSE_DESKTOP}`;

/**
 * Original abstract focal point: a black disc with a thin rim of green light,
 * like the instant before a total eclipse. Pure CSS when there is no image;
 * with a CMS image, the image fills the disc inside the same rim.
 */
function Eclipse({ className, image = null }: { className: string; image?: string | null }) {
  return (
    <div aria-hidden className={`pointer-events-none aspect-square ${className}`}>
      <motion.div
        className="absolute -inset-[12%] rounded-full bg-[radial-gradient(circle,rgb(102_140_50/0.22),transparent_62%)]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 2.4, ease: ease.outSoft, delay: 0.6 }}
      />
      {/* Rim light, with a blurred copy for glow */}
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0, rotate: -50 }}
        animate={{ opacity: 1, rotate: 0 }}
        transition={{ duration: 2.6, ease: ease.cinematic, delay: 0.5 }}
      >
        <div className="eclipse-rim absolute inset-0 rounded-full blur-xl" />
        <div className="eclipse-rim absolute inset-0 rounded-full" />
      </motion.div>
      {image ? (
        <motion.div
          className="absolute inset-[3px] overflow-hidden rounded-full bg-coal"
          initial={{ scale: 0.96 }}
          animate={{ scale: 1 }}
          transition={{ duration: 2.4, ease: ease.cinematic }}
        >
          <Image
            src={image}
            alt=""
            fill
            preload
            sizes="(min-width: 1024px) 56vw, 78vw"
            className="object-cover object-center"
          />
          {/* The eclipse's own shading over the image: lit upper-left, falling into shadow. */}
          <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_34%_30%,transparent_45%,rgb(5_6_5/0.55))] shadow-[inset_-30px_-40px_80px_rgb(0_0_0/0.8)]" />
        </motion.div>
      ) : (
        <motion.div
          className="absolute inset-[3px] rounded-full bg-[radial-gradient(circle_at_34%_30%,#141a14,#050605_58%)] shadow-[inset_-30px_-40px_80px_rgb(0_0_0/0.8)]"
          initial={{ scale: 0.96 }}
          animate={{ scale: 1 }}
          transition={{ duration: 2.4, ease: ease.cinematic }}
        />
      )}
    </div>
  );
}
