import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { OrderPanel } from "@/components/products/order-panel";
import { ProductGallery } from "@/components/products/product-gallery";
import { ProductGrid } from "@/components/products/product-grid";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ButtonLink } from "@/components/ui/button-link";
import { getSiteSettings } from "@/lib/data/content";
import { PLACEHOLDER_PRODUCT_SLUG } from "@/lib/data/cache-tags";
import {
  getPublishedProductBySlug,
  getPublishedProducts,
  getRelatedProducts,
} from "@/lib/data/products";
import { formatPrice, formatSizeRange } from "@/lib/format";
import { getProductImages } from "@/lib/product-images";

/**
 * Prerender every published design. Designs published later render on their
 * first visit and are then cached. Unknown, draft and unpublished slugs never
 * reach this page: Proxy sends them to /missing-product, a real 404.
 */
export async function generateStaticParams() {
  const products = await getPublishedProducts();
  return products.length ? products.map((product) => ({ slug: product.slug })) : [{ slug: PLACEHOLDER_PRODUCT_SLUG }];
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getPublishedProductBySlug(slug);
  if (!product) return { title: "Design not found", robots: { index: false, follow: false } };

  const price = formatPrice(product.price, product.currency);
  const colour = product.colours.join(", ").toLowerCase();
  const description = `${product.shortDescription} ${price}, ${colour}, sizes ${formatSizeRange(product.sizes)}.`;
  const url = `/products/${product.slug}`;
  return {
    title: product.name,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: product.name,
      description,
      url,
      images: [{ url: product.frontImage.src, alt: product.frontImage.alt }],
    },
  };
}

/**
 * The slug is read inside Suspense so every product link shares one prefetched
 * shell and navigation stays instant. Published designs are prerendered in
 * full, so direct visits get complete HTML.
 *
 * Unknown, draft and unpublished slugs never reach this page: Proxy rewrites
 * them to /missing-product. notFound() below is a safety net for when Proxy
 * can't reach Supabase and lets the request through.
 */
export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  return (
    <Suspense fallback={<ProductPageSkeleton />}>
      <ProductDetail params={params} />
    </Suspense>
  );
}

async function ProductDetail({ params }: Pick<PageProps<"/products/[slug]">, "params">) {
  const { slug } = await params;
  const product = await getPublishedProductBySlug(slug);
  if (!product) notFound();

  const [related, settings] = await Promise.all([getRelatedProducts(product.slug), getSiteSettings()]);
  const price = formatPrice(product.price, product.currency);

  const details = [
    { label: "Colour", value: product.colours.join(", ") },
    { label: "Sizes", value: formatSizeRange(product.sizes) },
    { label: "Price", value: price },
  ];

  return (
    <>
      <article className="container-site pt-(--spacing-header)">
        <div className="pt-8 md:pt-10">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Collection", href: "/collection" },
              { label: product.name },
            ]}
          />
        </div>

        <div className="mt-8 grid gap-12 md:mt-10 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <ProductGallery productName={product.name} images={getProductImages(product)} />
          </div>

          <div className="lg:col-span-5 lg:pl-4 xl:pl-10">
            <div className="grid gap-12 md:grid-cols-2 md:gap-10 lg:sticky lg:top-[calc(var(--spacing-header)+2rem)] lg:grid-cols-1 lg:gap-0">
              <header>
                <p className="flex items-center gap-3 text-xs text-ash">
                  <span>{product.productCode}</span>
                  {product.editorialLabel ? (
                    <span className="border border-line-strong px-2 py-0.5 text-bone">
                      {product.editorialLabel}
                    </span>
                  ) : null}
                </p>
                <h1 className="mt-4 font-condensed text-display-lg text-bone">{product.name}</h1>
                <p className="mt-5 max-w-copy text-base text-bone/85 md:text-lg">
                  {product.shortDescription}
                </p>
                <p className="mt-6 font-condensed text-display-md text-bone">
                  {price}
                  <span className="sr-only"> ({product.currency})</span>
                </p>
              </header>

              <div className="lg:mt-10 lg:border-t lg:border-line lg:pt-8">
                <OrderPanel
                  sizes={product.sizes}
                  product={{
                    name: product.name,
                    productCode: product.productCode,
                    slug: product.slug,
                    colour: product.colours.join(", ") || settings.defaultColour,
                    price,
                  }}
                  whatsappNumber={settings.whatsappNumber}
                />

                <dl className="mt-10 grid grid-cols-3 border-t border-line pt-6">
                  {details.map((detail) => (
                    <div key={detail.label}>
                      <dt className="text-xs text-ash">{detail.label}</dt>
                      <dd className="mt-1 font-condensed text-2xl text-bone">{detail.value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-10 space-y-8 border-t border-line pt-8">
                  <section aria-labelledby="design-notes">
                    <h2 id="design-notes" className="text-sm text-ash">
                      About this design
                    </h2>
                    <p className="mt-2 max-w-copy text-bone/85">{product.description}</p>
                  </section>
                  <section aria-labelledby="ordering-notes">
                    <h2 id="ordering-notes" className="text-sm text-ash">
                      How ordering works
                    </h2>
                    <p className="mt-2 max-w-copy text-bone/85">
                      Choose your size and message us on WhatsApp with this design. We confirm
                      the order and delivery with you directly in the chat. There is no online
                      checkout.
                    </p>
                  </section>
                </div>
              </div>
            </div>
          </div>
        </div>
      </article>

      {related.length > 0 ? (
        <section aria-labelledby="related-title" className="mt-section border-t border-line py-section">
          <div className="container-site">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <h2 id="related-title" className="font-condensed text-display-lg text-bone">
                More from the drop
              </h2>
              <ButtonLink href="/collection" variant="outline">
                View every design
              </ButtonLink>
            </div>
            <div className="mt-14 md:mt-20">
              <ProductGrid products={related} layout="row" />
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}

/** Placeholder with the same proportions as the product layout, to avoid layout shift. */
function ProductPageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading design" className="container-site pt-(--spacing-header)">
      <div className="pt-8 md:pt-10">
        <div className="h-5 w-56 bg-coal" />
      </div>
      <div className="mt-8 grid gap-12 md:mt-10 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col gap-4 lg:col-span-7 lg:flex-row-reverse lg:gap-5">
          <div className="aspect-4/5 flex-1 bg-coal md:aspect-auto md:h-[clamp(28rem,min(calc(100svh-12rem),80vw),56rem)]" />
          <div className="hidden w-24 lg:block" />
        </div>
        <div className="space-y-5 lg:col-span-5 lg:pl-4 xl:pl-10">
          <div className="h-4 w-20 bg-coal" />
          <div className="h-24 w-3/4 bg-coal" />
          <div className="h-16 w-full bg-coal" />
          <div className="h-14 w-full bg-coal" />
        </div>
      </div>
    </div>
  );
}
