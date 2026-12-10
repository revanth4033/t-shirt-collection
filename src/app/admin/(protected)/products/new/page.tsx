import type { Metadata } from "next";
import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";

import { ProductForm } from "@/components/admin/product-form";
import { buttonClass, LoadError, PageHeader } from "@/components/admin/ui";
import { attempt } from "@/lib/admin/db";
import { getSiteSettingsForAdmin } from "@/lib/admin/settings";
import { requireAdmin } from "@/lib/auth/admin";

export const metadata: Metadata = { title: "Add product" };

export default function NewProductPage() {
  return (
    <div className="space-y-8">
      <Link href="/admin/products" className={`${buttonClass.ghost} -ml-2.5`}>
        <ArrowLeft aria-hidden size={14} /> Products
      </Link>
      <PageHeader title="Add product" description="New products start from your default price, sizes and colour." />
      <Suspense fallback={<div aria-busy="true" className="h-96 border border-line bg-coal/60" />}>
        <NewProduct />
      </Suspense>
    </div>
  );
}

async function NewProduct() {
  await requireAdmin();
  await io();
  // The id is chosen now so images can upload into the product's folder before it's saved.
  const id = crypto.randomUUID();
  const loaded = await attempt(getSiteSettingsForAdmin, "Couldn't load product defaults.");
  if (!loaded.ok) return <LoadError message={loaded.error} />;
  const { settings } = loaded.data;
  return (
    <ProductForm
      mode="create"
      initial={{
        id,
        name: "",
        productCode: "",
        slug: "",
        shortDescription: "",
        description: "",
        price: settings.defaultPrice,
        sizes: settings.defaultSizes,
        colours: [settings.defaultColour],
        editorialLabel: null,
        isFeatured: false,
        isPublished: false,
        frontImage: null,
        backImage: null,
        artworkImage: null,
        galleryImages: [],
      }}
    />
  );
}
