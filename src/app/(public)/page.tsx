import { DropAnnouncement } from "@/components/home/drop-announcement";
import { DropIntro } from "@/components/home/drop-intro";
import { FeaturedCollection } from "@/components/home/featured-collection";
import type { HeroFact } from "@/components/home/hero";
import { HeroRenderer } from "@/components/home/hero-renderer";
import { HowToOrder } from "@/components/home/how-to-order";
import { getHeroExperience, getHomepageContent, getSiteSettings } from "@/lib/data/content";
import { getPublishedProducts } from "@/lib/data/products";
import { formatPrice, formatSizeRange } from "@/lib/format";
import { imageUrl } from "@/lib/storage/images";
import type { Product } from "@/types/product";

/** If product data is briefly unavailable, the rest of the homepage still renders. */
async function publishedOrEmpty(): Promise<Product[]> {
  try {
    return await getPublishedProducts();
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const [content, settings, published, heroExperience] = await Promise.all([
    getHomepageContent(),
    getSiteSettings(),
    publishedOrEmpty(),
    getHeroExperience(),
  ]);
  const featured = published.filter((product) => product.isFeatured);

  const facts: HeroFact[] = [
    { label: "Designs", value: String(published.length) },
    { label: "Starting price", value: formatPrice(settings.defaultPrice, settings.defaultCurrency) },
    { label: "Sizes", value: formatSizeRange(settings.defaultSizes) },
  ];

  const hero = {
    ...content.hero,
    backgroundImage: content.hero.backgroundImage ? imageUrl(content.hero.backgroundImage) : null,
  };

  // The about image set in the CMS, or else a featured design's artwork.
  const artworkSource = featured.find((product) => product.artworkImage) ?? null;
  const aboutImage = content.about.image
    ? { image: { src: imageUrl(content.about.image), alt: `${settings.collectionName} artwork` }, caption: null }
    : artworkSource?.artworkImage
      ? { image: artworkSource.artworkImage, caption: `Artwork detail, ${artworkSource.name}` }
      : null;

  return (
    <>
      <HeroRenderer content={hero} facts={facts} experience={heroExperience} />
      {/* Outside HeroRenderer, so it shows with either hero variant. */}
      {content.announcement.visible && content.announcement.headline.trim() ? (
        <DropAnnouncement content={content.announcement} />
      ) : null}
      <FeaturedCollection content={content.featured} products={featured} totalPublished={published.length} />
      <DropIntro content={content.about} artwork={aboutImage} />
      <HowToOrder content={content.ordering} />
    </>
  );
}
