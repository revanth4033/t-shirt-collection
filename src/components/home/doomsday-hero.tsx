import Image from "next/image";

import { CountdownTimer } from "@/components/home/countdown-timer";
import type { HeroFact } from "@/components/home/hero";
import { HeroVideo } from "@/components/home/hero-video";
import { ButtonLink } from "@/components/ui/button-link";
import type { DoomsdayHeroView } from "@/lib/hero/resolve";

interface DoomsdayHeroProps {
  /** Resolved CMS settings (Admin → Hero Experience). */
  content: DoomsdayHeroView;
  /** The site's existing hero call to action (label and destination from the CMS). */
  cta: { label: string; href: string };
  facts: HeroFact[];
}

const rise = (delay: number) => ({ animationDelay: `${delay}s` });

/**
 * Cinematic hero: looping film footage behind a centred stack of film logo,
 * headline, live countdown and the site's call to action, all anchored to
 * the bottom of the first screen.
 */
export function DoomsdayHero({ content, cta, facts }: DoomsdayHeroProps) {
  const { logo, backdrop, countdown } = content;

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[max(34rem,90svh)] flex-col justify-end overflow-hidden bg-[#050706] pt-(--spacing-header) md:min-h-svh"
    >
      <Backdrop backdrop={backdrop} overlay={content.overlay} />

      {content.disclaimer ? (
        <p className="absolute inset-x-0 top-(--spacing-header) px-4 py-2 text-center text-[9px] font-semibold tracking-[0.06em] text-balance text-bone/55 uppercase [text-shadow:0_1px_6px_rgb(0_0_0/0.7)] sm:text-[10px] sm:tracking-[0.14em]">
          {content.disclaimer}
        </p>
      ) : null}

      <div className="container-site flex flex-col items-center pt-10 pb-12 text-center md:pb-14">
        {/*
          The logo's place is always reserved at the same size, so the layout
          never moves. Empty until a logo is supplied, letting the footage show
          through; a logo of any proportions fits inside it, uncropped.
        */}
        <div
          aria-hidden={logo ? undefined : true}
          className="doomsday-rise relative aspect-[750/299] w-[clamp(13.75rem,26vw,23.375rem)]"
          style={rise(0.1)}
        >
          {logo ? (
            <Image
              src={logo.src}
              alt={logo.alt}
              fill
              preload
              sizes="(min-width: 900px) 26vw, 220px"
              className="object-contain drop-shadow-[0_6px_30px_rgb(0_0_0/0.6)]"
            />
          ) : null}
        </div>

        <h1
          id="hero-title"
          className="doomsday-rise mt-[clamp(1.25rem,1.6vw,1.4rem)] text-[clamp(0.8125rem,1.11vw,1rem)] font-extrabold tracking-[0.18em] text-bone uppercase [font-stretch:112%]"
          style={rise(0.25)}
        >
          {content.headline}
        </h1>

        {countdown ? (
          <div className="doomsday-rise mt-2.5" style={rise(0.4)}>
            <CountdownTimer target={countdown.target} releasedMessage={countdown.releasedMessage} />
          </div>
        ) : null}

        <div className="doomsday-rise mt-7 flex flex-wrap justify-center gap-2.5" style={rise(0.55)}>
          <ButtonLink href={cta.href} size="lg">
            {cta.label}
          </ButtonLink>
        </div>

        {facts.length ? (
          <p
            className="doomsday-rise mt-5 text-xs font-medium text-bone/80 [text-shadow:0_1px_8px_rgb(0_0_0/0.6)]"
            style={rise(0.7)}
          >
            {facts.map((fact, index) => (
              <span key={fact.label}>
                {index > 0 ? <span aria-hidden className="mx-2 text-bone/40">·</span> : null}
                <span className="text-ash">{fact.label}</span> {fact.value}
              </span>
            ))}
          </p>
        ) : null}
      </div>
    </section>
  );
}

/** Object-position per breakpoint, from the content (760px: the mobile cut's breakpoint, see hero-video.tsx). */
const FRAMING = "object-cover object-[var(--frame-desktop)] max-[760px]:object-[var(--frame-mobile)]";

/**
 * Footage behind everything: the poster as the first paint (and the fallback),
 * the video fading in over it once playing, then the reference's shading,
 * light at the top and solid black at the floor, for readable text. An
 * optional extra darkening (CMS "overlay") sits on top; 0 is the approved look.
 */
function Backdrop({ backdrop, overlay }: { backdrop: DoomsdayHeroView["backdrop"]; overlay: number }) {
  const framing = { "--frame-desktop": backdrop.position.desktop, "--frame-mobile": backdrop.position.mobile } as React.CSSProperties;

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10" style={framing}>
      {backdrop.poster ? <Image src={backdrop.poster} alt="" fill preload sizes="100vw" className={FRAMING} /> : null}
      {backdrop.video ? (
        <HeroVideo
          key={`${backdrop.video.desktop}|${backdrop.video.mobile}|${backdrop.video.mobileEnabled}`}
          video={backdrop.video}
          className={`absolute inset-0 size-full ${FRAMING}`}
        />
      ) : null}
      {overlay > 0 ? <div className="absolute inset-0 bg-void" style={{ opacity: overlay }} /> : null}
      {/* A soft band under the navigation and disclaimer, like the reference's band behind its disclaimer. */}
      <div className="absolute inset-x-0 top-0 h-[calc(var(--spacing-header)+3.5rem)] bg-[linear-gradient(to_bottom,rgb(5_7_6/0.55),transparent)]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(5_7_6/0.35)_0%,rgb(5_7_6/0)_25%,rgb(5_7_6/0.1)_50%,rgb(5_7_6/0.88)_80%,var(--color-void)_100%)]" />
    </div>
  );
}
