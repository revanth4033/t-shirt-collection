/**
 * Image locations, shared by browser and server code.
 *
 * The database stores either:
 *   - a Storage object path in the product-images bucket, e.g.
 *     "products/<product-id>/front-<uuid>.webp", or
 *   - a site-relative path for the original placeholder artwork, e.g.
 *     "/images/products/dms-001/front.svg".
 */
export const IMAGE_BUCKET = "product-images";

export const IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"] as const;
export const IMAGE_ACCEPT = IMAGE_MIME_TYPES.join(",");
/** Must match the bucket's file_size_limit in the migration. */
export const IMAGE_MAX_BYTES = 5 * 1024 * 1024;
export const GALLERY_MAX_IMAGES = 12;

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

/** True for paths stored in our Storage bucket (as opposed to site-relative or absolute URLs). */
export function isStoragePath(path: string) {
  return !path.startsWith("/") && !/^https?:\/\//.test(path);
}

/** Public URL for any stored image value. */
export function imageUrl(path: string) {
  if (!isStoragePath(path)) return path;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const encoded = path.split("/").map(encodeURIComponent).join("/");
  return `${base}/storage/v1/object/public/${IMAGE_BUCKET}/${encoded}`;
}

/** Returns a user-facing error, or null when the file is acceptable. */
export function validateImageFile(file: File): string | null {
  if (!(IMAGE_MIME_TYPES as readonly string[]).includes(file.type)) {
    return "Use a JPG, PNG, WebP or AVIF image.";
  }
  if (file.size > IMAGE_MAX_BYTES) {
    return `That image is ${(file.size / 1024 / 1024).toFixed(1)} MB. The limit is 5 MB.`;
  }
  return null;
}

/** A new, unguessable object path for an upload. */
export function newImagePath(folder: string, kind: string, mimeType: string) {
  const extension = EXTENSIONS[mimeType] ?? "img";
  return `${folder}/${kind}-${crypto.randomUUID()}.${extension}`;
}

/** Folder for a product's images. */
export function productFolder(productId: string) {
  return `products/${productId}`;
}

/** Folder for homepage images (hero image, about image). */
export const SITE_FOLDER = "site";

/** Storage paths a product references, excluding placeholder artwork. */
export function storagePathsOf(images: (string | null | undefined)[]) {
  return images.filter((path): path is string => Boolean(path) && isStoragePath(path as string));
}
