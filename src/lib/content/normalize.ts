import { fallbackHomepageContent, fallbackSiteSettings } from "@/data/fallback-content";
import { toSizes } from "@/lib/db/products";
import type { HomepageContent, OrderStep, SiteSettings } from "@/types/content";

/**
 * Settings and homepage content are stored as JSON documents. These read them
 * defensively: any missing or malformed field falls back to the original copy,
 * so a partial document can never break a page.
 */

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json => typeof value === "object" && value !== null && !Array.isArray(value);
const str = (value: unknown, fallback: string) => (typeof value === "string" ? value : fallback);
const strOrNull = (value: unknown, fallback: string | null) =>
  typeof value === "string" && value.trim() ? value : value === null ? null : fallback;
const strList = (value: unknown, fallback: string[]) =>
  Array.isArray(value) && value.every((item) => typeof item === "string") ? (value as string[]) : fallback;

export function normalizeSiteSettings(raw: unknown): SiteSettings {
  const d = fallbackSiteSettings;
  const v = isObject(raw) ? raw : {};
  const price = typeof v.defaultPrice === "number" && v.defaultPrice >= 0 ? v.defaultPrice : d.defaultPrice;
  const sizes = toSizes(strList(v.defaultSizes, d.defaultSizes));
  return {
    siteTitle: str(v.siteTitle, d.siteTitle),
    siteDescription: str(v.siteDescription, d.siteDescription),
    collectionName: str(v.collectionName, d.collectionName),
    whatsappNumber: str(v.whatsappNumber, d.whatsappNumber),
    instagramUrl: str(v.instagramUrl, d.instagramUrl),
    defaultCurrency: "INR",
    defaultPrice: price,
    defaultSizes: sizes.length ? sizes : d.defaultSizes,
    defaultColour: str(v.defaultColour, d.defaultColour),
    copyrightText: str(v.copyrightText, d.copyrightText),
    footerDescription: str(v.footerDescription, d.footerDescription),
  };
}

export function normalizeHomepageContent(raw: unknown): HomepageContent {
  const d = fallbackHomepageContent;
  const v = isObject(raw) ? raw : {};
  const hero = isObject(v.hero) ? v.hero : {};
  const featured = isObject(v.featured) ? v.featured : {};
  const about = isObject(v.about) ? v.about : {};
  const ordering = isObject(v.ordering) ? v.ordering : {};
  const steps: OrderStep[] = Array.isArray(ordering.steps)
    ? ordering.steps
        .filter(isObject)
        .map((step) => ({ title: str(step.title, ""), description: str(step.description, "") }))
    : d.ordering.steps;

  return {
    hero: {
      eyebrow: str(hero.eyebrow, d.hero.eyebrow),
      headlineLines: strList(hero.headlineLines, d.hero.headlineLines),
      description: str(hero.description, d.hero.description),
      ctaLabel: str(hero.ctaLabel, d.hero.ctaLabel),
      ctaHref: str(hero.ctaHref, d.hero.ctaHref),
      backgroundImage: strOrNull(hero.backgroundImage, d.hero.backgroundImage),
    },
    featured: {
      heading: str(featured.heading, d.featured.heading),
      description: str(featured.description, d.featured.description),
      viewAllLabel: str(featured.viewAllLabel, d.featured.viewAllLabel),
    },
    about: {
      statement: str(about.statement, d.about.statement),
      paragraphs: strList(about.paragraphs, d.about.paragraphs),
      image: strOrNull(about.image, d.about.image),
    },
    ordering: {
      heading: str(ordering.heading, d.ordering.heading),
      description: str(ordering.description, d.ordering.description),
      steps: steps.length ? steps : d.ordering.steps,
    },
  };
}
