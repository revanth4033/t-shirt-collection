import "server-only";

import { isStoragePath } from "@/lib/storage/images";

/** Field name -> message. */
export type FieldErrors = Record<string, string>;

export interface ActionResult {
  ok: boolean;
  message?: string;
  fieldErrors?: FieldErrors;
}

export const fail = (message: string, fieldErrors?: FieldErrors): ActionResult => ({ ok: false, message, fieldErrors });

export function text(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/** Price in rupees: 0 to 10,00,000, up to two decimals. */
export function parsePrice(value: unknown): number | null {
  const raw = typeof value === "number" ? String(value) : typeof value === "string" ? value.trim() : "";
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(raw)) return null;
  const price = Number(raw);
  return price >= 0 && price <= 1_000_000 ? price : null;
}

/** Digits only, with country code, e.g. "919876543210". Empty input is allowed (not configured yet). */
export function normalizeWhatsApp(value: unknown): { ok: true; value: string } | { ok: false; error: string } {
  const raw = typeof value === "string" ? value.trim() : "";
  if (!raw) return { ok: true, value: "" };
  if (!/^\+?[\d\s()-]+$/.test(raw)) return { ok: false, error: "Use digits only, like +91 98765 43210." };
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return { ok: false, error: "Add the country code in front, like +91 for India." };
  if (digits.length < 11 || digits.length > 15) return { ok: false, error: "Enter a full number with country code, like +91 98765 43210." };
  return { ok: true, value: digits };
}

/** An absolute https URL, optionally restricted to a host (and its subdomains). */
export function validHttpsUrl(value: string, host?: string) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return false;
    if (host && url.hostname !== host && !url.hostname.endsWith(`.${host}`)) return false;
    return true;
  } catch {
    return false;
  }
}

/** Button destinations: a site path ("/collection"), an anchor ("#about") or an https URL. */
export function validLinkTarget(value: string) {
  if (value.startsWith("/") && !value.startsWith("//")) return /^[\w\-./#?=&%]*$/.test(value);
  if (value.startsWith("#")) return /^#[\w-]+$/.test(value);
  return validHttpsUrl(value);
}

/**
 * Image values the CMS may store: a Storage path inside the expected folder,
 * or one of the site's own placeholder images. Anything else (external URLs,
 * other folders) is rejected so a form can't point at arbitrary files.
 */
export function allowedImageValue(value: unknown, folder: string): string | null | false {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value !== "string" || value.length > 300) return false;
  if (isStoragePath(value)) {
    return value.startsWith(`${folder}/`) && !value.includes("..") && /^[\w\-./]+$/.test(value) ? value : false;
  }
  return /^\/images\/[\w\-./]+$/.test(value) && !value.includes("..") ? value : false;
}
