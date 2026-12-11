import { imageUrl } from "@/lib/storage/images";
import {
  ALL_SIZES,
  LEGACY_SIZE_ALIASES,
  type CurrencyCode,
  type Product,
  type ProductImage,
  type ProductSize,
} from "@/types/product";

/** A row of public.products as returned by Supabase. */
export interface ProductRow {
  id: string;
  collection_id: string | null;
  product_code: string;
  name: string;
  slug: string;
  short_description: string;
  description: string;
  price: number | string;
  currency: string;
  sizes: string[];
  colours: string[];
  front_image: string | null;
  back_image: string | null;
  artwork_image: string | null;
  gallery_images: string[];
  editorial_label: string | null;
  is_featured: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export const PRODUCT_COLUMNS =
  "id, collection_id, product_code, name, slug, short_description, description, price, currency, sizes, colours, front_image, back_image, artwork_image, gallery_images, editorial_label, is_featured, is_published, created_at, updated_at";

/** Product as the CMS edits it: image values are stored paths, not URLs. */
export interface AdminProduct {
  id: string;
  productCode: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  price: number;
  currency: CurrencyCode;
  sizes: ProductSize[];
  colours: string[];
  frontImage: string | null;
  backImage: string | null;
  artworkImage: string | null;
  galleryImages: string[];
  editorialLabel: string | null;
  isFeatured: boolean;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Known sizes from any list (stored values or form input), in display order,
 * without duplicates. Legacy names map to the current size ("3XL" → "XXXL");
 * anything else unknown is dropped. Non-arrays give an empty list.
 */
export function toSizes(values: unknown): ProductSize[] {
  if (!Array.isArray(values)) return [];
  const given = new Set(values.map((value) => (typeof value === "string" ? (LEGACY_SIZE_ALIASES[value] ?? value) : value)));
  return ALL_SIZES.filter((size) => given.has(size));
}

export function mapProductRow(row: ProductRow): AdminProduct {
  return {
    id: row.id,
    productCode: row.product_code,
    name: row.name,
    slug: row.slug,
    shortDescription: row.short_description,
    description: row.description,
    price: Number(row.price),
    currency: "INR",
    sizes: toSizes(row.sizes ?? []),
    colours: row.colours ?? [],
    frontImage: row.front_image,
    backImage: row.back_image,
    artworkImage: row.artwork_image,
    galleryImages: row.gallery_images ?? [],
    editorialLabel: row.editorial_label,
    isFeatured: row.is_featured,
    isPublished: row.is_published,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const PLACEHOLDER_FRONT = "/images/products/placeholder-front.svg";

/** The shape the public product components render (image paths resolved to URLs). */
export function toDisplayProduct(product: AdminProduct): Product {
  const image = (path: string | null, alt: string): ProductImage | null => (path ? { src: imageUrl(path), alt } : null);
  return {
    id: product.id,
    productCode: product.productCode,
    name: product.name,
    slug: product.slug,
    shortDescription: product.shortDescription,
    description: product.description,
    price: product.price,
    currency: product.currency,
    sizes: product.sizes,
    colours: product.colours,
    frontImage: image(product.frontImage, `${product.name} T-shirt, front view`) ?? {
      src: PLACEHOLDER_FRONT,
      alt: `${product.name}: no image yet`,
    },
    backImage: image(product.backImage, `${product.name} T-shirt, back view`),
    artworkImage: image(product.artworkImage, `${product.name} artwork`),
    galleryImages: product.galleryImages.map((path, index) => ({
      src: imageUrl(path),
      alt: `${product.name}, detail ${index + 1}`,
    })),
    editorialLabel: product.editorialLabel,
    isFeatured: product.isFeatured,
    isPublished: product.isPublished,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  };
}
