"use server";

import { revalidatePath, updateTag } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { CmsDataError, describeDbError, getAdminClient } from "@/lib/admin/db";
import { CACHE_TAGS } from "@/lib/data/cache-tags";
import { allowedImageValue, fail, parsePrice, text, type ActionResult, type FieldErrors } from "@/lib/admin/validation";
import { PRODUCT_CODE_PATTERN, SLUG_PATTERN } from "@/lib/slug";
import { GALLERY_MAX_IMAGES, IMAGE_BUCKET, productFolder, storagePathsOf } from "@/lib/storage/images";
import { ALL_SIZES } from "@/types/product";

export interface ProductInput {
  id: string;
  mode: "create" | "update";
  name: string;
  productCode: string;
  slug: string;
  shortDescription: string;
  description: string;
  price: string;
  sizes: string[];
  colours: string;
  editorialLabel: string;
  isFeatured: boolean;
  publish: boolean;
  frontImage: string | null;
  backImage: string | null;
  artworkImage: string | null;
  galleryImages: string[];
}

export interface SaveProductResult extends ActionResult {
  id?: string;
  warning?: string;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Refreshes the admin screens and expires the public website's cached product
 * data (lists plus the affected product pages), so the next visitor sees the
 * change. Pass every slug the change touched, including an old slug.
 */
function refreshCms(...slugs: (string | null | undefined)[]) {
  revalidatePath("/admin", "layout");
  updateTag(CACHE_TAGS.products);
  for (const slug of new Set(slugs)) if (slug) updateTag(CACHE_TAGS.product(slug));
}

/** Removes Storage files; returns a warning instead of failing the whole action. */
async function removeFiles(supabase: Awaited<ReturnType<typeof getAdminClient>>, paths: string[]) {
  if (!paths.length) return undefined;
  const { error } = await supabase.storage.from(IMAGE_BUCKET).remove(paths);
  return error ? "Saved, but some old image files couldn't be deleted from Storage." : undefined;
}

export async function saveProduct(input: ProductInput): Promise<SaveProductResult> {
  if (!input || !UUID.test(String(input.id)) || (input.mode !== "create" && input.mode !== "update")) {
    return fail("This form is out of date. Reload the page and try again.");
  }

  const errors: FieldErrors = {};
  const name = text(input.name, 120);
  const productCode = text(input.productCode, 32).toUpperCase();
  const slug = text(input.slug, 120).toLowerCase();
  const shortDescription = text(input.shortDescription, 300);
  const description = text(input.description, 5000);
  const editorialLabel = text(input.editorialLabel, 40) || null;
  const price = parsePrice(input.price);
  const sizes = ALL_SIZES.filter((size) => Array.isArray(input.sizes) && input.sizes.includes(size));
  const colours = text(input.colours, 200)
    .split(",")
    .map((colour) => colour.trim())
    .filter(Boolean)
    .slice(0, 10);

  if (!name) errors.name = "Enter a product name.";
  if (!PRODUCT_CODE_PATTERN.test(productCode)) errors.productCode = "Use 2-32 capital letters, numbers or dashes, like DMS-008.";
  if (!SLUG_PATTERN.test(slug)) errors.slug = "Use lowercase letters, numbers and single dashes, like eclipse-rite.";
  if (!shortDescription) errors.shortDescription = "Add a one-line description for product cards.";
  if (price === null) errors.price = "Enter a price in rupees, like 699.";
  if (!sizes.length) errors.sizes = "Choose at least one size.";
  if (!colours.length) errors.colours = "Enter at least one colour.";

  const folder = productFolder(input.id);
  const front = allowedImageValue(input.frontImage, folder);
  const back = allowedImageValue(input.backImage, folder);
  const artwork = allowedImageValue(input.artworkImage, folder);
  const gallery = Array.isArray(input.galleryImages) ? input.galleryImages.map((path) => allowedImageValue(path, folder)) : [];
  if ([front, back, artwork, ...gallery].some((value) => value === false)) {
    return fail("One of the images isn't valid. Remove it and upload it again.");
  }
  if (gallery.length > GALLERY_MAX_IMAGES) errors.galleryImages = `Use at most ${GALLERY_MAX_IMAGES} gallery images.`;
  if (input.publish && !front) errors.frontImage = "Add a front image before publishing.";

  if (Object.keys(errors).length) return fail("Some fields need attention.", errors);

  const record = {
    name,
    product_code: productCode,
    slug,
    short_description: shortDescription,
    description,
    price,
    currency: "INR",
    sizes,
    colours,
    editorial_label: editorialLabel,
    is_featured: Boolean(input.isFeatured),
    is_published: Boolean(input.publish),
    front_image: front || null,
    back_image: back || null,
    artwork_image: artwork || null,
    gallery_images: gallery.filter((value): value is string => typeof value === "string"),
  };

  try {
    const supabase = await getAdminClient();

    if (input.mode === "create") {
      const { data: collection } = await supabase.from("collections").select("id").eq("slug", "doomsday-drop").maybeSingle();
      const { error } = await supabase.from("products").insert({ id: input.id, collection_id: collection?.id ?? null, ...record });
      if (error) return dbFailure(error);
      refreshCms(slug);
      return { ok: true, id: input.id, message: input.publish ? "Product published." : "Draft saved." };
    }

    const { data: existing, error: readError } = await supabase
      .from("products")
      .select("slug, front_image, back_image, artwork_image, gallery_images")
      .eq("id", input.id)
      .maybeSingle();
    if (readError) return dbFailure(readError);
    if (!existing) return fail("This product no longer exists. It may have been deleted.");

    const { data: updated, error } = await supabase.from("products").update(record).eq("id", input.id).select("id");
    if (error) return dbFailure(error);
    if (!updated?.length) return fail("The database refused the update. Your session may have ended: sign in again.");

    const before = storagePathsOf([existing.front_image, existing.back_image, existing.artwork_image, ...(existing.gallery_images ?? [])]);
    const after = new Set(storagePathsOf([record.front_image, record.back_image, record.artwork_image, ...record.gallery_images]));
    const warning = await removeFiles(supabase, before.filter((path) => !after.has(path)));

    refreshCms(existing.slug, slug);
    return { ok: true, id: input.id, message: input.publish ? "Changes saved and published." : "Changes saved as a draft.", warning };
  } catch (error) {
    unstable_rethrow(error);
    return fail(error instanceof CmsDataError ? error.message : "Couldn't save the product. Try again.");
  }
}

function dbFailure(error: { code?: string; message?: string; details?: string }): SaveProductResult {
  const detail = `${error.message ?? ""} ${error.details ?? ""}`;
  if (error.code === "23505") {
    if (detail.includes("slug")) return fail("That URL slug is already used.", { slug: "Another product already uses this slug." });
    if (detail.includes("product_code")) return fail("That product code is already used.", { productCode: "Another product already uses this code." });
    return fail("A product with these details already exists.");
  }
  if (error.code === "23514" && detail.includes("published_needs_front")) {
    return fail("Add a front image before publishing.", { frontImage: "Add a front image before publishing." });
  }
  return fail(describeDbError(error));
}

export async function setProductPublished(id: string, published: boolean): Promise<ActionResult> {
  if (!UUID.test(String(id))) return fail("Unknown product.");
  try {
    const supabase = await getAdminClient();
    const { data, error } = await supabase.from("products").update({ is_published: Boolean(published) }).eq("id", id).select("id, slug");
    if (error) return dbFailure(error);
    if (!data?.length) return fail("The database refused the change. Your session may have ended: sign in again.");
    refreshCms(data[0].slug);
    return { ok: true, message: published ? "Published." : "Moved to drafts." };
  } catch (error) {
    unstable_rethrow(error);
    return fail(error instanceof CmsDataError ? error.message : "Couldn't change the status. Try again.");
  }
}

export async function setProductFeatured(id: string, featured: boolean): Promise<ActionResult> {
  if (!UUID.test(String(id))) return fail("Unknown product.");
  try {
    const supabase = await getAdminClient();
    const { data, error } = await supabase.from("products").update({ is_featured: Boolean(featured) }).eq("id", id).select("id, slug");
    if (error) return dbFailure(error);
    if (!data?.length) return fail("The database refused the change. Your session may have ended: sign in again.");
    refreshCms(data[0].slug);
    return { ok: true, message: featured ? "Marked as featured." : "Removed from featured." };
  } catch (error) {
    unstable_rethrow(error);
    return fail(error instanceof CmsDataError ? error.message : "Couldn't change featured status. Try again.");
  }
}

/**
 * Deletes the database record first, then its Storage files. If the record
 * can't be deleted, nothing is touched. If file cleanup fails afterwards, the
 * product is still gone and only unused files remain (reported as a warning).
 */
export async function deleteProduct(id: string): Promise<ActionResult & { warning?: string }> {
  if (!UUID.test(String(id))) return fail("Unknown product.");
  try {
    const supabase = await getAdminClient();
    const { data: deleted, error } = await supabase.from("products").delete().eq("id", id).select("id, slug");
    if (error) return dbFailure(error);
    if (!deleted?.length) return fail("Nothing was deleted. The product may already be gone, or your session ended.");

    // Everything in the product's folder, including uploads that were never saved.
    const folder = productFolder(id);
    const { data: files } = await supabase.storage.from(IMAGE_BUCKET).list(folder, { limit: 100 });
    const warning = await removeFiles(supabase, (files ?? []).map((file) => `${folder}/${file.name}`));

    refreshCms(deleted[0].slug);
    return { ok: true, message: "Product deleted.", warning: warning ? "Product deleted, but some image files couldn't be removed." : undefined };
  } catch (error) {
    unstable_rethrow(error);
    return fail(error instanceof CmsDataError ? error.message : "Couldn't delete the product. Try again.");
  }
}
