import type { CSSProperties } from "react";
import type { Metadata } from "next";

import { ProductGrid } from "@/components/products/product-grid";
import { headlineFitEm } from "@/lib/collection-headline";
import { getActiveCollection, getSiteSettings } from "@/lib/data/content";
import { getPublishedProducts } from "@/lib/data/products";
import { formatPrice, formatSizeRange } from "@/lib/format";

export async function generateMetadata(): Promise<Metadata> {
  const [collection, products] = await Promise.all([getActiveCollection(), getPublishedProducts()]);
  const title = `The collection: ${products.length} designs`;
  return {
    title,
    description: collection.description,
    alternates: { canonical: "/collection" },
    openGraph: { title, description: collection.description, url: "/collection" },
  };
}

export default async function CollectionPage() {
  const [collection, settings, products] = await Promise.all([
    getActiveCollection(),
    getSiteSettings(),
    getPublishedProducts(),
  ]);

  const facts = [
    { label: "Designs", value: String(products.length) },
    { label: "Starting price", value: formatPrice(settings.defaultPrice, settings.defaultCurrency) },
    { label: "Sizes", value: formatSizeRange(settings.defaultSizes) },
    { label: "Colour", value: settings.defaultColour },
  ];
  const [firstLine, secondLine] = collection.headline;
  // Caps the type at what fits the column: unchanged for headlines that fit (see collection-headline.ts).
  const headlineFit = { "--headline-fit": headlineFitEm(collection.headline).toFixed(4) } as CSSProperties;

  return (
    <>
      <section
        aria-labelledby="collection-title"
        className="relative isolate overflow-hidden pt-(--spacing-header)"
      >
        {/* A quiet echo of the homepage eclipse: the same rim, cropped at the corner. */}
        <div
          aria-hidden
          className="absolute -top-[30vw] -right-[22vw] -z-10 aspect-square w-[60vw] max-w-[56rem] opacity-70 md:-top-[22vw] md:-right-[14vw] md:w-[44vw]"
        >
          <div className="absolute -inset-[14%] rounded-full bg-[radial-gradient(circle,rgb(24_37_26/0.9),transparent_65%)]" />
          <div className="eclipse-rim absolute inset-0 rounded-full" />
          <div className="absolute inset-[3px] rounded-full bg-[radial-gradient(circle_at_34%_30%,#141a14,#050605_58%)]" />
        </div>

        <div className="container-site grid gap-10 pt-16 pb-14 md:pt-24 lg:grid-cols-12 lg:items-end lg:gap-10 lg:pb-20">
          <div className="@container lg:col-span-7">
            <p className="flex items-center gap-3 text-xs font-semibold tracking-[0.3em] text-ash uppercase">
              <span aria-hidden className="size-1.5 bg-signal" />
              {collection.name}
            </p>
            <h1
              id="collection-title"
              className="mt-8 font-condensed text-[length:min(clamp(4.5rem,13vw,12.5rem),calc(100cqi/var(--headline-fit,1)))] leading-[0.84] text-bone"
              style={headlineFit}
            >
              {firstLine}
              {secondLine ? (
                <>
                  {" "}
                  <span className="block pl-[0.6em]">{secondLine}</span>
                </>
              ) : null}
            </h1>
          </div>

          <div className="lg:col-span-5 lg:pb-3">
            <p className="max-w-copy text-base text-bone/85 md:text-lg">{collection.description}</p>
            <dl className="mt-8 grid grid-cols-2 gap-y-5 border-t border-line pt-6 sm:grid-cols-4">
              {facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="text-xs text-ash">{fact.label}</dt>
                  <dd className="mt-1 font-condensed text-3xl text-bone">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section aria-label="All designs" className="border-t border-line pt-14 pb-section md:pt-20">
        <div className="container-site">
          <ProductGrid products={products} layout="staggered-3" priorityCount={3} headingLevel="h2" />
        </div>
      </section>
    </>
  );
}
