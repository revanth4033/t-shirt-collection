import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, ExternalLink, Pencil } from "lucide-react";

import { buttonClass, LoadError, Notice } from "@/components/admin/ui";
import { DeliveryNote } from "@/components/products/delivery";
import { OrderPanel } from "@/components/products/order-panel";
import { OrderingNotes } from "@/components/products/ordering-notes";
import { ProductGallery } from "@/components/products/product-gallery";
import { attempt } from "@/lib/admin/db";
import { getProduct } from "@/lib/admin/products";
import { getSiteSettings } from "@/lib/data/content";
import { toDisplayProduct } from "@/lib/db/products";
import { formatPrice, formatSizeRange } from "@/lib/format";
import { getProductImages } from "@/lib/product-images";

export const metadata: Metadata = { title: "Preview product" };

/** Shows a product (draft or published) with the same components the public product page uses. */
export default function PreviewProductPage({ params }: PageProps<"/admin/products/[id]/preview">) {
  return (
    <Suspense fallback={<div aria-busy="true" className="h-96 border border-line bg-coal/60" />}>
      <Preview params={params} />
    </Suspense>
  );
}

async function Preview({ params }: Pick<PageProps<"/admin/products/[id]/preview">, "params">) {
  const { id } = await params;
  const loaded = await attempt(() => getProduct(id), "Couldn't load this product.");
  if (!loaded.ok) return <LoadError message={loaded.error} />;
  const stored = loaded.data;
  if (!stored) notFound();
  const product = toDisplayProduct(stored);
  const price = formatPrice(product.price, product.currency);
  const settings = await getSiteSettings();

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/products" className={`${buttonClass.ghost} -ml-2.5`}>
          <ArrowLeft aria-hidden size={14} /> Products
        </Link>
        <div className="flex flex-wrap gap-2">
          {stored.isPublished ? (
            <a href={`/products/${product.slug}`} target="_blank" rel="noopener noreferrer" className={buttonClass.secondary}>
              <ExternalLink aria-hidden size={16} /> Open on website
            </a>
          ) : null}
          <Link href={`/admin/products/${product.id}/edit`} className={buttonClass.primary}>
            <Pencil aria-hidden size={16} /> Edit
          </Link>
        </div>
      </div>

      <Notice tone="info">
        {stored.isPublished
          ? "Preview of the product page. The public website switches to CMS data in the next phase."
          : "Draft preview. This product isn't visible on the website until it's published."}
      </Notice>

      <div className="grid gap-10 border border-line p-5 sm:p-8 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <ProductGallery productName={product.name} images={getProductImages(product)} />
        </div>
        <div className="space-y-6 xl:col-span-5">
          <div>
            <p className="flex items-center gap-3 text-xs text-ash">
              <span>{product.productCode}</span>
              {product.editorialLabel ? <span className="border border-line-strong px-2 py-0.5 text-bone">{product.editorialLabel}</span> : null}
            </p>
            <h1 className="mt-3 font-condensed text-display-md break-words text-bone">{product.name}</h1>
            <p className="mt-4 text-bone/85">{product.shortDescription}</p>
            <p className="mt-5 font-condensed text-display-md text-bone">{price}</p>
            <DeliveryNote note={settings.deliveryNote} />
          </div>
          <div className="border-t border-line pt-6">
            <OrderPanel
              sizes={product.sizes}
              product={{ name: product.name, productCode: product.productCode, slug: product.slug, colour: product.colours.join(", ") || settings.defaultColour, price }}
              whatsappNumber={settings.whatsappNumber}
            />
          </div>
          <dl className="grid grid-cols-3 border-t border-line pt-5">
            <div>
              <dt className="text-xs text-ash">Colour</dt>
              <dd className="mt-1 font-condensed text-2xl text-bone">{product.colours.join(", ")}</dd>
            </div>
            <div>
              <dt className="text-xs text-ash">Sizes</dt>
              <dd className="mt-1 font-condensed text-2xl text-bone">{formatSizeRange(product.sizes)}</dd>
            </div>
            <div>
              <dt className="text-xs text-ash">Price</dt>
              <dd className="mt-1 font-condensed text-2xl text-bone">{price}</dd>
            </div>
          </dl>
          {product.description ? (
            <div className="border-t border-line pt-5">
              <h2 className="text-sm text-ash">About this design</h2>
              <p className="mt-2 text-bone/85">{product.description}</p>
            </div>
          ) : null}
          <div className="border-t border-line pt-5">
            <OrderingNotes deliveryInfo={settings.deliveryInfo} />
          </div>
        </div>
      </div>
    </div>
  );
}
