import type { Metadata } from "next";
import { Suspense } from "react";

import { HeroPreviewFrame } from "@/components/admin/hero-preview-frame";
import type { HeroFact } from "@/components/home/hero";
import { SiteHeader } from "@/components/layout/site-header";
import { requireAdmin } from "@/lib/auth/admin";
import { getHeroForAdmin } from "@/lib/admin/settings";
import { getHomepageContent, getSiteSettings } from "@/lib/data/content";
import { getPublishedProducts } from "@/lib/data/products";
import { formatPrice, formatSizeRange } from "@/lib/format";
import { imageUrl } from "@/lib/storage/images";

export const metadata: Metadata = { title: "Hero preview" };

/**
 * Admin-only page shown inside the Hero Experience editor's preview frame.
 * Outside the admin shell so it looks like the homepage. The Proxy turns
 * away signed-out visitors; requireAdmin checks again here.
 */
export default function HeroPreviewPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-void" />}>
      <Preview />
    </Suspense>
  );
}

async function Preview() {
  await requireAdmin();
  const [{ experience }, content, settings, published] = await Promise.all([
    getHeroForAdmin(),
    getHomepageContent(),
    getSiteSettings(),
    getPublishedProducts().catch(() => []),
  ]);
  // The same facts and call to action as the homepage.
  const facts: HeroFact[] = [
    { label: "Designs", value: String(published.length) },
    { label: "Starting price", value: formatPrice(settings.defaultPrice, settings.defaultCurrency) },
    { label: "Sizes", value: formatSizeRange(settings.defaultSizes) },
  ];
  const hero = { ...content.hero, backgroundImage: content.hero.backgroundImage ? imageUrl(content.hero.backgroundImage) : null };

  return (
    <HeroPreviewFrame
      initial={experience}
      content={hero}
      facts={facts}
      header={<SiteHeader collectionName={settings.collectionName} />}
    />
  );
}
