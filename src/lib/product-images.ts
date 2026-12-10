import type { Product, ProductImage } from "@/types/product";

export interface LabelledImage extends ProductImage {
  /** Short visible label, e.g. "Front". */
  label: string;
}

/**
 * Every image a product has, in gallery order: front, back, artwork, then
 * any extra gallery images. Missing optional images are skipped.
 */
export function getProductImages(product: Product): LabelledImage[] {
  const images: LabelledImage[] = [{ ...product.frontImage, label: "Front" }];
  if (product.backImage) images.push({ ...product.backImage, label: "Back" });
  if (product.artworkImage) images.push({ ...product.artworkImage, label: "Artwork" });
  product.galleryImages.forEach((image, index) =>
    images.push({ ...image, label: `Detail ${index + 1}` }),
  );
  return images;
}
