/** "Eclipse Rite 2" -> "eclipse-rite-2". Used by the CMS for URL slugs. */
export function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const PRODUCT_CODE_PATTERN = /^[A-Z0-9][A-Z0-9-]{1,31}$/;
