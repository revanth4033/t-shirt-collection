import { DoomsdayHero } from "@/components/home/doomsday-hero";
import { Hero as EclipseHero, type HeroFact } from "@/components/home/hero";
import { toDoomsdayHeroView } from "@/lib/hero/resolve";
import type { HeroContent } from "@/types/content";
import type { HeroExperience } from "@/types/hero";

interface HeroRendererProps {
  /** The Eclipse hero's CMS content. The Doomsday hero takes its call to action from it. */
  content: HeroContent;
  facts: HeroFact[];
  /** Hero Experience settings: which hero is live, and the Doomsday hero's settings. */
  experience: HeroExperience;
}

/**
 * The homepage hero chosen in Admin → Hero Experience. Both heroes keep their
 * own saved content, so switching never changes or loses either one.
 */
export function HeroRenderer({ content, facts, experience }: HeroRendererProps) {
  if (experience.activeVariant === "eclipse") return <EclipseHero content={content} facts={facts} />;
  return (
    <DoomsdayHero
      content={toDoomsdayHeroView(experience.doomsday)}
      cta={{ label: content.ctaLabel, href: content.ctaHref }}
      facts={facts}
    />
  );
}
