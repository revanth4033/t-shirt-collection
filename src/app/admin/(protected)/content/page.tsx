import type { Metadata } from "next";
import { Suspense } from "react";

import { ContentEditor } from "@/components/admin/content-editor";
import { LoadError, Notice, PageHeader } from "@/components/admin/ui";
import { getCollectionForAdmin } from "@/lib/admin/collection";
import { attempt } from "@/lib/admin/db";
import { listProducts } from "@/lib/admin/products";
import { getHomepageForAdmin, getSiteSettingsForAdmin } from "@/lib/admin/settings";

export const metadata: Metadata = { title: "Homepage content" };

export default function ContentPage() {
  return (
    <div className="max-w-5xl space-y-8">
      <PageHeader
        title="Homepage content"
        description="Edit the words and images on the homepage, and the words at the top of the collection page. Each section saves on its own."
      />
      <Suspense
        fallback={
          <div aria-busy="true" aria-label="Loading content" className="h-[40rem] border border-line bg-coal/60" />
        }
      >
        <Editor />
      </Suspense>
    </div>
  );
}

async function Editor() {
  const loaded = await attempt(
    () => Promise.all([getHomepageForAdmin(), getSiteSettingsForAdmin(), listProducts({}), getCollectionForAdmin()]),
    "Couldn't load homepage content.",
  );
  if (!loaded.ok) return <LoadError message={loaded.error} />;
  const [{ content, saved }, { settings }, products, collection] = loaded.data;
  return (
    <div className="space-y-6">
      {saved ? null : (
        <Notice tone="info">Showing the website&apos;s original copy. Saving a section stores it in the CMS.</Notice>
      )}
      <ContentEditor
        content={content}
        settings={settings}
        collection={collection}
        products={products.map(({ id, name, productCode, isPublished, isFeatured }) => ({
          id,
          name,
          productCode,
          isPublished,
          isFeatured,
        }))}
      />
    </div>
  );
}
