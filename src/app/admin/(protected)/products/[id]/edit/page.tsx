import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, Eye } from "lucide-react";

import { ProductForm } from "@/components/admin/product-form";
import { buttonClass, LoadError, PageHeader, StatusBadge } from "@/components/admin/ui";
import { attempt } from "@/lib/admin/db";
import { getProduct } from "@/lib/admin/products";

export const metadata: Metadata = { title: "Edit product" };

export default function EditProductPage({ params, searchParams }: PageProps<"/admin/products/[id]/edit">) {
  return (
    <div className="space-y-8">
      <Link href="/admin/products" className={`${buttonClass.ghost} -ml-2.5`}>
        <ArrowLeft aria-hidden size={14} /> Products
      </Link>
      <Suspense fallback={<div aria-busy="true" className="h-96 border border-line bg-coal/60" />}>
        <EditProduct params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function EditProduct({ params, searchParams }: PageProps<"/admin/products/[id]/edit">) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const loaded = await attempt(() => getProduct(id), "Couldn't load this product.");
  if (!loaded.ok) return <LoadError message={loaded.error} />;
  const product = loaded.data;
  if (!product) notFound();

  const notice =
    query.created === "published" ? "Product created and published." : query.created === "draft" ? "Product created as a draft." : undefined;

  return (
    <div className="space-y-8">
      <PageHeader
        title={product.name}
        description={
          <span className="flex flex-wrap items-center gap-3">
            <span>{product.productCode}</span>
            <StatusBadge published={product.isPublished} />
          </span>
        }
        actions={
          <Link href={`/admin/products/${product.id}/preview`} className={buttonClass.secondary}>
            <Eye aria-hidden size={16} /> Preview
          </Link>
        }
      />
      <ProductForm mode="update" initial={product} notice={notice} />
    </div>
  );
}
