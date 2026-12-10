"use client";

import { useEffect, useState } from "react";

import type { HeroFact } from "@/components/home/hero";
import { HeroRenderer } from "@/components/home/hero-renderer";
import { normalizeHeroExperience } from "@/lib/hero/normalize";
import { PREVIEW_DRAFT, PREVIEW_READY } from "@/lib/hero/preview-protocol";
import type { HeroContent } from "@/types/content";
import type { HeroExperience } from "@/types/hero";

interface HeroPreviewFrameProps {
  initial: HeroExperience;
  content: HeroContent;
  facts: HeroFact[];
  header: React.ReactNode;
}

/**
 * Inside the editor's preview iframe: renders the homepage hero from the
 * editor's unsaved draft (sent by postMessage from the same origin). It only
 * displays; nothing here can save. Clicks are disabled so the frame never
 * navigates away.
 */
export function HeroPreviewFrame({ initial, content, facts, header }: HeroPreviewFrameProps) {
  const [experience, setExperience] = useState(initial);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== window.parent) return;
      if (event.data?.type === PREVIEW_DRAFT) setExperience(normalizeHeroExperience(event.data.draft));
    };
    window.addEventListener("message", onMessage);
    if (window.parent !== window) window.parent.postMessage({ type: PREVIEW_READY }, window.location.origin);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  return (
    <div inert className="min-h-dvh">
      {header}
      <main>
        <HeroRenderer content={content} facts={facts} experience={experience} />
      </main>
    </div>
  );
}
