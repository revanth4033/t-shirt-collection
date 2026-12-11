import type { CurrencyCode, ProductSize } from "./product";

/**
 * Global settings. Will live in the Supabase `site_settings` table (PRD §10, §11.3).
 */
export interface SiteSettings {
  siteTitle: string;
  siteDescription: string;
  /** Temporary identity for this drop, used in the header and footer. */
  collectionName: string;
  /** International format without "+" or spaces, e.g. "919876543210". Empty until configured. */
  whatsappNumber: string;
  instagramUrl: string;
  defaultCurrency: CurrencyCode;
  defaultPrice: number;
  defaultSizes: ProductSize[];
  defaultColour: string;
  copyrightText: string;
  footerDescription: string;
  /** Product pages: the line under the price. */
  deliveryNote: DeliveryNoteSettings;
  /** Product pages: the box inside "How ordering works". */
  deliveryInfo: DeliveryInfoSettings;
}

export interface DeliveryNoteSettings {
  visible: boolean;
  text: string;
}

export interface DeliveryInfoRow {
  /** Where, e.g. "Hyderabad". */
  label: string;
  /** What to expect there, e.g. "Delivery within 1 day." */
  description: string;
}

export interface DeliveryInfoSettings {
  visible: boolean;
  heading: string;
  headline: string;
  /** Exactly two rows. */
  rows: [DeliveryInfoRow, DeliveryInfoRow];
}

/**
 * Homepage announcement between the hero and the designs: copy only. It has
 * no timer, deadline or schedule, and never changes prices.
 */
export interface AnnouncementContent {
  visible: boolean;
  eyebrow: string;
  headline: string;
  text: string;
  /** Optional button. Hiding it keeps the label and destination for later. */
  cta: { visible: boolean; label: string; href: string };
}

export interface HeroContent {
  eyebrow: string;
  /** Each entry renders as its own line of the display headline. */
  headlineLines: string[];
  description: string;
  ctaLabel: string;
  ctaHref: string;
  /** Optional CMS image, shown inside the hero's eclipse circle. When null, the plain eclipse is shown. */
  backgroundImage: string | null;
}

export interface FeaturedContent {
  heading: string;
  description: string;
  viewAllLabel: string;
}

export interface AboutContent {
  statement: string;
  paragraphs: string[];
  /** Optional supporting image (Storage path or site-relative path). */
  image: string | null;
}

export interface OrderStep {
  title: string;
  description: string;
}

export interface OrderingContent {
  heading: string;
  description: string;
  steps: OrderStep[];
}

/** Structured homepage content (PRD §9). */
export interface HomepageContent {
  hero: HeroContent;
  announcement: AnnouncementContent;
  featured: FeaturedContent;
  about: AboutContent;
  ordering: OrderingContent;
}

/** A merchandise collection. Mirrors the planned `collections` table (PRD §11.2). */
export interface Collection {
  id: string;
  /** Shown as the small label above the /collection headline. Separate from SiteSettings.collectionName (header and footer). */
  name: string;
  slug: string;
  /** The /collection intro paragraph, also its search and social sharing description. */
  description: string;
  /** The /collection headline: one or two lines, the second shown indented. */
  headline: string[];
  isActive: boolean;
}
