/**
 * WhatsApp click-to-chat links (https://wa.me/<number>?text=<message>).
 * The number comes from the CMS website settings, stored as digits with the
 * country code (e.g. "919876543210").
 */

/**
 * General WhatsApp contact link for the footer.
 * Until a number is configured, the link opens WhatsApp without a recipient.
 */
export function getWhatsAppContactUrl(number: string) {
  const digits = number.replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}` : "https://wa.me/";
}

/**
 * The number in the form wa.me expects (country code + number, digits only),
 * or null when it is missing or can't be a valid international number. The
 * length rule matches the admin settings validation (11 to 15 digits).
 */
export function toWhatsAppPhone(number: string | null | undefined): string | null {
  const digits = (number ?? "").replace(/\D/g, "");
  return /^[1-9]\d{10,14}$/.test(digits) ? digits : null;
}

export interface OrderEnquiry {
  productName: string;
  productCode: string;
  size: string;
  colour: string;
  /** Already formatted, e.g. "₹699". */
  price: string;
  productUrl: string;
}

/** The prefilled enquiry message, one detail per line. */
export function buildOrderMessage(order: OrderEnquiry) {
  return [
    "Hi! I'm interested in ordering this T-shirt.",
    "",
    `Product: ${order.productName}`,
    `Product ID: ${order.productCode}`,
    `Size: ${order.size}`,
    `Colour: ${order.colour}`,
    `Price: ${order.price}`,
    "",
    `Product link: ${order.productUrl}`,
    "",
    "Please share the ordering details.",
  ].join("\n");
}

/** Click-to-chat URL with the whole message percent-encoded (line breaks, ₹, &, # and emoji included). */
export function getWhatsAppOrderUrl(phone: string, order: OrderEnquiry) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(buildOrderMessage(order))}`;
}
