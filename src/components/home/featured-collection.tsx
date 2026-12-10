import { ProductGrid } from "@/components/products/product-grid";
import { ButtonLink } from "@/components/ui/button-link";
import { SectionHeading } from "@/components/ui/section-heading";
import type { FeaturedContent } from "@/types/content";
import type { Product } from "@/types/product";

interface FeaturedCollectionProps {
  content: FeaturedContent;
  products: Product[];
  totalPublished: number;
}

export function FeaturedCollection({ content, products, totalPublished }: FeaturedCollectionProps) {
  return (
    <section id="collection" aria-labelledby="collection-title" className="py-section">
      <div className="container-site grid gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-[calc(var(--spacing-header)+3rem)]">
            <SectionHeading id="collection-title" title={content.heading} description={content.description} />
            <p className="mt-8 text-sm text-ash">
              Showing {products.length} of {totalPublished} designs
            </p>
            <ButtonLink href="/collection" variant="outline" className="mt-4">
              {content.viewAllLabel}
            </ButtonLink>
          </div>
        </div>

        <div className="lg:col-span-8">
          <ProductGrid products={products} />
        </div>
      </div>
    </section>
  );
}
