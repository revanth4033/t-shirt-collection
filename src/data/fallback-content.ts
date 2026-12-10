import type { Collection, HomepageContent, SiteSettings } from "@/types/content";

/**
 * Fallback content. The website reads settings, homepage copy and the
 * collection from Supabase (managed in the CMS). These values are used only
 * for fields that are missing there, or while Supabase is unreachable, so a
 * page never renders blank. They match the original seeded content.
 */

export const fallbackSiteSettings: SiteSettings = {
  siteTitle: "The Doomsday Drop",
  siteDescription:
    "A limited drop of original black T-shirts inspired by the arrival of a new era. Browse the designs and order on WhatsApp.",
  collectionName: "The Doomsday Drop",
  whatsappNumber: "",
  instagramUrl: "https://www.instagram.com/",
  defaultCurrency: "INR",
  defaultPrice: 699,
  defaultSizes: ["S", "M", "L", "XL", "XXL"],
  defaultColour: "Black",
  footerDescription:
    "A limited run of original T-shirt designs. Every piece is ordered directly over WhatsApp.",
  copyrightText:
    "© 2026 The Doomsday Drop. Independent fan merchandise, not affiliated with Marvel or Disney.",
};

export const fallbackHomepageContent: HomepageContent = {
  hero: {
    eyebrow: "A limited edition drop",
    headlineLines: ["The world", "is not", "ready."],
    description:
      "A collection inspired by the arrival of a new era. Designed for those who stand their ground.",
    ctaLabel: "Explore the collection",
    ctaHref: "/collection",
    backgroundImage: null,
  },
  featured: {
    heading: "The designs",
    description:
      "Original artwork, each printed on a black tee. Pick the one that says what you would rather not.",
    viewAllLabel: "View every design",
  },
  about: {
    statement: "Drawn once. Printed in black. Made for the night everything changes.",
    paragraphs: [
      "This drop is a short run of T-shirts built around one idea: a new era arriving, and the people who hold their ground when it does.",
      "Every design is original artwork made for this collection. No borrowed logos and no reprinted posters, only the mood of the moment, worn.",
    ],
    image: null,
  },
  ordering: {
    heading: "How to order",
    description: "No cart and no checkout. You talk to us directly and we sort the rest.",
    steps: [
      {
        title: "Explore the collection",
        description: "Look through the designs and open the one you want for a closer view.",
      },
      {
        title: "Choose your design and size",
        description: "Every tee is black and comes in S, M, L, XL and XXL.",
      },
      {
        title: "Message us on WhatsApp",
        description: "Send the pre-filled message and we will confirm your order in the chat.",
      },
    ],
  },
};

/** The single default collection for the initial drop (PRD §11.2). */
export const fallbackCollection: Collection = {
  id: "00000000-0000-4000-9000-000000000001",
  name: "The Doomsday Drop",
  slug: "doomsday-drop",
  description:
    "Every design is original artwork printed on a black tee. Open one to see the front, the back and the artwork up close, then message us on WhatsApp to order.",
  isActive: true,
};
