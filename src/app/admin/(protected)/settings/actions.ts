"use server";

import { revalidatePath, updateTag } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { CmsDataError } from "@/lib/admin/db";
import { CACHE_TAGS } from "@/lib/data/cache-tags";
import { updateSiteSettings } from "@/lib/admin/settings-write";
import { fail, normalizeWhatsApp, parsePrice, text, validHttpsUrl, type ActionResult, type FieldErrors } from "@/lib/admin/validation";
import { ALL_SIZES } from "@/types/product";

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
  const sizes = ALL_SIZES.filter((size) => Array.isArray(input.defaultSizes) && input.defaultSizes.includes(size));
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
