import Image from "next/image";
import Link from "next/link";

import { formatPrice } from "@/lib/format";
import type { Product } from "@/types/product";

interface ProductCardProps {
  product: Product;
  /** Load eagerly when the card is likely to be above the fold. */
  priority?: boolean;
  /** Heading level for the product name, so the page outline stays correct. */
  headingLevel?: "h2" | "h3";
}

const imageSizes = "(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw";

/** Product card. Hovering or focusing shows the back of the tee when one exists. */
export function ProductCard({ product, priority = false, headingLevel = "h3" }: ProductCardProps) {
  const { backImage } = product;
  const Heading = headingLevel;

  return (
    <article>
      <Link href={`/products/${product.slug}`} className="group block outline-offset-4">
        <div className="relative aspect-4/5 overflow-hidden bg-coal shadow-lift">
          <div
            aria-hidden
            className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_42%,rgb(24_37_26/0.9),transparent_75%)] transition-opacity duration-(--duration-slow) group-hover:opacity-60"
          />
          <Image
            src={product.frontImage.src}
            alt={product.frontImage.alt}
            fill
            priority={priority}
            sizes={imageSizes}
            className={`object-contain p-[6%] transition-[opacity,scale] duration-(--duration-slow) ease-cinematic group-hover:scale-[1.03] ${
              backImage ? "group-hover:opacity-0 group-focus-visible:opacity-0" : ""
            }`}
          />
          {backImage ? (
            <Image
              src={backImage.src}
              alt={backImage.alt}
              fill
              sizes={imageSizes}
              className="scale-[0.98] object-contain p-[6%] opacity-0 transition-[opacity,scale] duration-(--duration-slow) ease-cinematic group-hover:scale-[1.03] group-hover:opacity-100 group-focus-visible:opacity-100"
            />
          ) : null}
          {product.editorialLabel ? (
            <p className="absolute top-4 left-4 bg-void/80 px-2.5 py-1 text-xs font-medium text-bone">
              {product.editorialLabel}
            </p>
          ) : null}
        </div>

        <div className="mt-5 flex items-start justify-between gap-4">
          <div>
            <Heading className="font-condensed text-display-sm text-bone transition-colors group-hover:text-signal">
              {product.name}
            </Heading>
            <p className="mt-2 text-xs text-ash">{product.productCode}</p>
          </div>
          <div className="text-right">
            <p className="font-condensed text-display-sm text-bone">
              {formatPrice(product.price, product.currency)}
            </p>
            <p className="mt-2 text-xs text-ash underline decoration-line-strong underline-offset-4 transition-colors group-hover:text-bone group-hover:decoration-signal">
              View product
            </p>
          </div>
        </div>
      </Link>
    </article>
  );
}
