"use server";

import { revalidatePath, updateTag } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { CmsDataError } from "@/lib/admin/db";
import { toSizes } from "@/lib/db/products";
import { CACHE_TAGS } from "@/lib/data/cache-tags";
import { updateSiteSettings } from "@/lib/admin/settings-write";
import { fail, normalizeWhatsApp, parsePrice, text, validHttpsUrl, type ActionResult, type FieldErrors } from "@/lib/admin/validation";

async function run(task: () => Promise<void>, success: string): Promise<ActionResult> {
  try {
    await task();
    revalidatePath("/admin", "layout");
    // Settings feed the whole public site (header, footer, metadata, defaults).
    updateTag(CACHE_TAGS.siteSettings);
    return { ok: true, message: success };
  } catch (error) {
    unstable_rethrow(error);
    return fail(error instanceof CmsDataError ? error.message : "Couldn't save. Try again.");
  }
}

export async function saveContactSettings(input: Record<string, unknown>): Promise<ActionResult> {
  const whatsapp = normalizeWhatsApp(input.whatsappNumber);
  const instagramUrl = text(input.instagramUrl, 200);
  const errors: FieldErrors = {};
  if (!whatsapp.ok) errors.whatsappNumber = whatsapp.error;
  if (instagramUrl && !validHttpsUrl(instagramUrl, "instagram.com")) errors.instagramUrl = "Use an Instagram link, like https://www.instagram.com/yourname/.";
  if (Object.keys(errors).length || !whatsapp.ok) return fail("Some fields need attention.", errors);
  return run(() => updateSiteSettings((current) => ({ ...current, whatsappNumber: whatsapp.value, instagramUrl })), "Contact settings saved.");
}

export async function saveProductDefaults(input: Record<string, unknown>): Promise<ActionResult> {
  const price = parsePrice(input.defaultPrice);
  const sizes = toSizes(input.defaultSizes);
  const colour = text(input.defaultColour, 40);
  const errors: FieldErrors = {};
  if (price === null) errors.defaultPrice = "Enter a price in rupees, like 699.";
  if (!sizes.length) errors.defaultSizes = "Choose at least one size.";
  if (!colour) errors.defaultColour = "Enter a colour.";
  if (input.defaultCurrency !== "INR") errors.defaultCurrency = "Only INR is supported.";
  if (Object.keys(errors).length || price === null) return fail("Some fields need attention.", errors);
  return run(
    () => updateSiteSettings((current) => ({ ...current, defaultPrice: price, defaultSizes: sizes, defaultColour: colour, defaultCurrency: "INR" })),
    "Product defaults saved. They apply to new products.",
  );
}

/** Product pages: the line under the price. */
export async function saveDeliveryNote(input: Record<string, unknown>): Promise<ActionResult> {
  const visible = input.visible === true;
  const note = text(input.text, 120);
  if (visible && !note) return fail("Some fields need attention.", { deliveryNoteText: "Enter the note, or turn it off." });
  return run(() => updateSiteSettings((current) => ({ ...current, deliveryNote: { visible, text: note } })), "Delivery charges note saved.");
}

/** Product pages: the delivery box inside "How ordering works". Exactly two rows. */
export async function saveDeliveryInfo(input: Record<string, unknown>): Promise<ActionResult> {
  const visible = input.visible === true;
  const heading = text(input.heading, 40);
  const headline = text(input.headline, 60);
  const rawRows = Array.isArray(input.rows) ? input.rows : [];
  const row = (index: 0 | 1) => {
    const r = (rawRows[index] ?? {}) as Record<string, unknown>;
    return { label: text(r.label, 40), description: text(r.description, 80) };
  };
  const rows: [ReturnType<typeof row>, ReturnType<typeof row>] = [row(0), row(1)];

  const errors: FieldErrors = {};
  if (visible) {
    if (!heading) errors.deliveryHeading = "Enter a heading, or turn the box off.";
    if (!headline) errors.deliveryHeadline = "Enter a headline, or turn the box off.";
    rows.forEach((r, index) => {
      if (!r.label) errors[`deliveryRow${index}Label`] = "Enter a place.";
      if (!r.description) errors[`deliveryRow${index}Description`] = "Enter what to expect there.";
    });
  }
  if (Object.keys(errors).length) return fail("Some fields need attention.", errors);
  return run(
    () => updateSiteSettings((current) => ({ ...current, deliveryInfo: { visible, heading, headline, rows } })),
    "Delivery information saved.",
  );
}

export async function saveWebsiteInfo(input: Record<string, unknown>): Promise<ActionResult> {
  const siteTitle = text(input.siteTitle, 80);
  const siteDescription = text(input.siteDescription, 300);
  const copyrightText = text(input.copyrightText, 200);
  const errors: FieldErrors = {};
  if (!siteTitle) errors.siteTitle = "Enter the website title.";
  if (siteDescription.length < 20) errors.siteDescription = "Write at least a short sentence (20+ characters); search engines show it.";
  if (!copyrightText) errors.copyrightText = "Add the copyright line.";
  if (Object.keys(errors).length) return fail("Some fields need attention.", errors);
  return run(() => updateSiteSettings((current) => ({ ...current, siteTitle, siteDescription, copyrightText })), "Website information saved.");
}
