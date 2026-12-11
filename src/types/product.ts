/**
 * Product shape used across the public site.
 * Mirrors the planned Supabase `products` table (PRD §11.1); field names are
 * camelCase here and will be mapped from snake_case columns in Phase 05.
 */

/** Every size the CMS can offer, in display order. Default set: S to XXXL; XS is an optional extra. */
export const ALL_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"] as const;
export type ProductSize = (typeof ALL_SIZES)[number];

/**
 * Earlier names for a size, read as the current one. "3XL" was the original
 * value for XXXL, so a record stored before the rename still shows XXXL
 * (and is saved back as XXXL), never as a second, duplicate size.
 */
export const LEGACY_SIZE_ALIASES: Readonly<Record<string, ProductSize>> = { "3XL": "XXXL" };

export type CurrencyCode = "INR";

export interface ProductImage {
  /** Public path or storage URL. */
  src: string;
  alt: string;
}

export interface Product {
  id: string;
  productCode: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  /** Selling price in whole currency units (e.g. 699 = ₹699). */
  price: number;
  currency: CurrencyCode;
  sizes: ProductSize[];
  colours: string[];
  frontImage: ProductImage;
  backImage: ProductImage | null;
  artworkImage: ProductImage | null;
  galleryImages: ProductImage[];
  /** Optional short editorial label shown on cards, e.g. "Back print". */
  editorialLabel: string | null;
  isFeatured: boolean;
  isPublished: boolean;
  /** ISO 8601 timestamps. */
  createdAt: string;
  updatedAt: string;
}
