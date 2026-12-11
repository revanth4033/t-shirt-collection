import type { CurrencyCode, ProductSize } from "@/types/product";

const formatters = new Map<CurrencyCode, Intl.NumberFormat>();

/** Formats a whole-unit price, e.g. 699 → "₹699". */
export function formatPrice(amount: number, currency: CurrencyCode = "INR") {
  let formatter = formatters.get(currency);
  if (!formatter) {
    formatter = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    });
    formatters.set(currency, formatter);
  }
  return formatter.format(amount);
}

/** Summarises an ordered size list, e.g. ["S","M","L","XL","XXL","XXXL"] → "S–XXXL". */
export function formatSizeRange(sizes: ProductSize[]) {
  if (sizes.length === 0) return "";
  if (sizes.length === 1) return sizes[0];
  return `${sizes[0]}–${sizes[sizes.length - 1]}`;
}
