import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus, Search } from "lucide-react";

import { ProductsTable } from "@/components/admin/products-table";
import { buttonClass, inputClass, LoadError, PageHeader } from "@/components/admin/ui";
import { attempt } from "@/lib/admin/db";
import { listProducts, parseFilter, type ProductFilter } from "@/lib/admin/products";

export const metadata: Metadata = { title: "Products" };

const FILTERS: { value: ProductFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "published", label: "Published" },
  { value: "draft", label: "Drafts" },
  { value: "featured", label: "Featured" },
];

export default function ProductsPage({ searchParams }: PageProps<"/admin/products">) {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Products"
        description="Every design in the drop, published or draft."
        actions={
          <Link href="/admin/products/new" className={buttonClass.primary}>
            <Plus aria-hidden size={16} /> Add product
          </Link>
        }
      />
      <Suspense
        fallback={<div aria-busy="true" aria-label="Loading products" className="h-80 border border-line bg-coal/60" />}
      >
        <ProductList searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function ProductList({ searchParams }: Pick<PageProps<"/admin/products">, "searchParams">) {
  const params = await searchParams;
  const search = typeof params.q === "string" ? params.q : "";
  const filter = parseFilter(params.status);

  const loaded = await attempt(() => listProducts({ search, filter }), "Something went wrong loading products.");
  const products = loaded.ok ? loaded.data : [];
  const content: React.ReactNode = !loaded.ok ? (
    <LoadError message={loaded.error} />
  ) : products.length > 0 ? (
    <ProductsTable products={products} />
  ) : search || filter !== "all" ? (
    <div className="border border-line px-6 py-12 text-center">
      <p className="font-medium text-bone">No products match</p>
      <p className="mt-1 text-sm text-ash">Try another search, or show all products.</p>
      <Link href="/admin/products" className={`${buttonClass.secondary} mt-5`}>
        Clear search and filters
      </Link>
    </div>
  ) : (
    <div className="border border-line px-6 py-12 text-center">
      <p className="font-medium text-bone">No products yet</p>
      <p className="mt-1 text-sm text-ash">Add the first design to start building the collection.</p>
      <Link href="/admin/products/new" className={`${buttonClass.primary} mt-5`}>
        <Plus aria-hidden size={16} /> Add product
      </Link>
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <nav aria-label="Filter products" className="flex flex-wrap gap-1">
          {FILTERS.map(({ value, label }) => {
            const query = new URLSearchParams({
              ...(search ? { q: search } : {}),
              ...(value !== "all" ? { status: value } : {}),
            });
            const active = value === filter;
            return (
              <Link
                key={value}
                href={`/admin/products${query.size ? `?${query}` : ""}`}
                aria-current={active ? "page" : undefined}
                className={`h-9 px-3 text-sm leading-9 transition-colors ${active ? "bg-forest/70 text-bone shadow-[inset_0_-2px_0_var(--color-signal)]" : "text-ash hover:bg-forest/40 hover:text-bone"}`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <form role="search" action="/admin/products" className="flex w-full gap-2 sm:w-auto">
          {filter !== "all" ? <input type="hidden" name="status" value={filter} /> : null}
          <label htmlFor="product-search" className="sr-only">
            Search by name or product code
          </label>
          <input
            id="product-search"
            name="q"
            type="search"
            defaultValue={search}
            placeholder="Search name or code"
            className={`${inputClass} sm:w-64`}
          />
          <button type="submit" className={buttonClass.secondary} aria-label="Search">
            <Search aria-hidden size={16} />
          </button>
        </form>
      </div>
      {content}
    </div>
  );
}
