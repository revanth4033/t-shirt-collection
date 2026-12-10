import { Reveal } from "@/components/motion/reveal";
import { EmptyState } from "@/components/ui/empty-state";
import type { Product } from "@/types/product";

import { ProductCard } from "./product-card";

/**
 * - `staggered-2`: two columns, the second pushed down (homepage featured).
 * - `staggered-3`: three columns on desktop with the middle column pushed down;
 *    falls back to the two-column stagger on tablets (collection page).
 * - `row`: a swipeable rail on phones, an even three-column row from tablet up
 *    (related products).
 */
type GridLayout = "staggered-2" | "staggered-3" | "row";

const layouts: Record<GridLayout, { list: string; item?: string }> = {
  "staggered-2": {
    list: "sm:grid-cols-2 lg:gap-x-10 lg:gap-y-20 sm:pb-24 lg:pb-40",
    item: "sm:even:translate-y-24 lg:even:translate-y-40",
  },
  "staggered-3": {
    list: "sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-10 lg:gap-y-24 sm:pb-24 lg:pb-32",
    item: "sm:max-lg:even:translate-y-24 lg:[&:nth-child(3n+2)]:translate-y-32",
  },
  row: {
    list:
      "max-md:flex max-md:snap-x max-md:snap-mandatory max-md:overflow-x-auto max-md:-mx-(--spacing-gutter) max-md:px-(--spacing-gutter) max-md:scroll-px-(--spacing-gutter) max-md:pb-4 md:grid-cols-3 lg:gap-x-10",
    item: "max-md:w-[78%] max-md:max-w-80 max-md:shrink-0 max-md:snap-start",
  },
};

interface ProductGridProps {
  products: Product[];
  layout?: GridLayout;
  /** Number of leading cards to load eagerly (above-the-fold images). */
  priorityCount?: number;
  /** Heading level for card titles, so the page outline stays correct. */
  headingLevel?: "h2" | "h3";
}

/** Renders any number of products; layout never depends on the count. */
export function ProductGrid({
  products,
  layout = "staggered-2",
  priorityCount = 0,
  headingLevel = "h3",
}: ProductGridProps) {
  if (products.length === 0) {
    return (
      <EmptyState
        title="The designs are on their way"
        description="Nothing is published yet. New designs appear here as soon as they drop."
        action={{ label: "Back to the homepage", href: "/" }}
      />
    );
  }

  const { list, item } = layouts[layout];
  const columns = layout === "staggered-2" ? 2 : 3;

  return (
    <ul className={`grid grid-cols-1 gap-x-6 gap-y-14 ${list}`}>
      {products.map((product, index) => (
        <li key={product.id} className={item}>
          <Reveal delay={(index % columns) * 0.1}>
            <ProductCard
              product={product}
              priority={index < priorityCount}
              headingLevel={headingLevel}
            />
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
