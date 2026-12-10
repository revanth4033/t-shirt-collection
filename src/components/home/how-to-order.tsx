import { MessageCircle } from "lucide-react";

import { ButtonLink } from "@/components/ui/button-link";
import { SectionHeading } from "@/components/ui/section-heading";
import type { OrderingContent } from "@/types/content";

/** The three-step enquiry journey. The last step (WhatsApp) carries the accent. */
export function HowToOrder({ content }: { content: OrderingContent }) {
  const lastIndex = content.steps.length - 1;

  return (
    <section aria-labelledby="order-title" className="bg-coal py-section">
      <div className="container-site">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <SectionHeading
            id="order-title"
            title={content.heading}
            description={content.description}
            className="lg:col-span-7"
          />
          <div className="lg:col-span-5 lg:text-right">
            <ButtonLink href="/collection" variant="outline">
              Browse the designs
            </ButtonLink>
          </div>
        </div>

        <ol className="mt-16 grid gap-10 md:mt-24 md:grid-cols-3 md:gap-8">
          {content.steps.map((step, index) => {
            const isFinal = index === lastIndex;
            return (
              <li
                key={step.title}
                className={`border-t pt-6 ${isFinal ? "border-signal" : "border-line-strong"}`}
              >
                <div className="flex items-center justify-between">
                  <span
                    aria-hidden
                    className={`font-condensed text-display-md ${isFinal ? "text-signal" : "text-moss"}`}
                  >
                    {index + 1}
                  </span>
                  {isFinal ? (
                    <MessageCircle aria-hidden className="text-signal" size={28} strokeWidth={1.5} />
                  ) : null}
                </div>
                <h3 className="mt-6 font-condensed text-display-sm text-bone">{step.title}</h3>
                <p className="mt-3 max-w-xs text-ash">{step.description}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
