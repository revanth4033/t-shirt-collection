import Image from "next/image";

import type { AboutContent } from "@/types/content";
import type { ProductImage } from "@/types/product";

interface DropIntroProps {
  content: AboutContent;
  /** Image beside the statement (CMS image, or a featured design's artwork); omitted when neither exists. */
  artwork: { image: ProductImage; caption: string | null } | null;
}

export function DropIntro({ content, artwork }: DropIntroProps) {
  return (
    <section id="about" aria-labelledby="about-title" className="border-t border-line py-section">
      <div className="container-site grid gap-12 md:grid-cols-12 md:gap-10">
        {artwork ? (
          <figure className="md:col-span-5 lg:col-span-4">
            <div className="relative aspect-square overflow-hidden bg-coal">
              <Image
                src={artwork.image.src}
                alt={artwork.image.alt}
                fill
                sizes="(min-width: 768px) 35vw, 100vw"
                className="scale-110 object-cover"
              />
            </div>
            {artwork.caption ? <figcaption className="mt-3 text-xs text-ash">{artwork.caption}</figcaption> : null}
          </figure>
        ) : null}

        <div className={artwork ? "md:col-span-7 lg:col-start-6" : "md:col-span-12"}>
          <h2 id="about-title" className="sr-only">
            About the drop
          </h2>
          <p className="font-condensed text-display-md text-bone">{content.statement}</p>
          <div className="mt-10 grid gap-6 text-ash md:mt-14 lg:grid-cols-2 lg:gap-10">
            {content.paragraphs.map((paragraph) => (
              <p key={paragraph} className="max-w-copy">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
