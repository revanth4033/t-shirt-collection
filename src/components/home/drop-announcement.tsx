import { ButtonLink } from "@/components/ui/button-link";
import type { AnnouncementContent } from "@/types/content";

/**
 * Homepage announcement, right after the hero (either variant) and before the
 * designs. A compact band of copy from the CMS: no timer, deadline or price
 * logic. The button is an outline so the hero's solid button stays the one
 * acid-green action on the first screens.
 */
export function DropAnnouncement({ content }: { content: AnnouncementContent }) {
  const showCta = content.cta.visible && content.cta.label.trim() && content.cta.href.trim();

  return (
    <section aria-labelledby="announcement-title" className="border-y border-line bg-forest/30">
      <div className="container-site grid gap-8 py-14 md:py-16 lg:grid-cols-12 lg:items-end lg:gap-10">
        <div className="lg:col-span-7">
          {content.eyebrow.trim() ? (
            <p className="flex items-center gap-3 text-xs font-semibold tracking-[0.3em] text-ash uppercase">
              <span aria-hidden className="size-1.5 shrink-0 bg-signal" />
              {content.eyebrow}
            </p>
          ) : null}
          <h2 id="announcement-title" className="mt-5 font-condensed text-display-lg text-bone first:mt-0">
            {content.headline}
          </h2>
        </div>

        {content.text.trim() || showCta ? (
          <div className="lg:col-span-5 lg:pb-2">
            {content.text.trim() ? <p className="max-w-copy text-base text-bone/85 md:text-lg">{content.text}</p> : null}
            {showCta ? (
              <ButtonLink href={content.cta.href} variant="outline" className={content.text.trim() ? "mt-6" : ""}>
                {content.cta.label}
              </ButtonLink>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
