"use server";

import { revalidatePath, updateTag } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { updateActiveCollectionPage } from "@/lib/admin/collection";
import { CmsDataError } from "@/lib/admin/db";
import { setFeaturedProducts, updateHomepage, updateSiteSettings } from "@/lib/admin/settings-write";
import {
  allowedImageValue,
  fail,
  normalizeWhatsApp,
  text,
  validHttpsUrl,
  validLinkTarget,
  type ActionResult,
  type FieldErrors,
} from "@/lib/admin/validation";
import { HEADLINE_MAX_LINE_LENGTH, HEADLINE_MAX_LINES, serializeHeadline } from "@/lib/collection-headline";
import { CACHE_TAGS } from "@/lib/data/cache-tags";
import { SITE_FOLDER } from "@/lib/storage/images";
import type { AboutContent, AnnouncementContent, FeaturedContent, HeroContent, OrderingContent } from "@/types/content";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Runs a save, then expires the public website's cached data for the given tags. */
async function run(task: () => Promise<void>, success: string, tags: string[]): Promise<ActionResult> {
  try {
    await task();
    revalidatePath("/admin", "layout");
    for (const tag of tags) updateTag(tag);
    return { ok: true, message: success };
  } catch (error) {
    unstable_rethrow(error);
    return fail(error instanceof CmsDataError ? error.message : "Couldn't save. Try again.");
  }
}

const lines = (value: unknown, maxLines: number, maxLength: number) =>
  (typeof value === "string" ? value : "")
    .split("\n")
    .map((line) => line.trim().slice(0, maxLength))
    .filter(Boolean)
    .slice(0, maxLines);

const paragraphs = (value: unknown) =>
  (typeof value === "string" ? value : "")
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.replace(/\s+/g, " ").trim().slice(0, 600))
    .filter(Boolean)
    .slice(0, 4);

export async function saveHero(input: Record<string, unknown>): Promise<ActionResult> {
  const errors: FieldErrors = {};
  const hero: HeroContent = {
    eyebrow: text(input.eyebrow, 60),
    headlineLines: lines(input.headline, 4, 24),
    description: text(input.description, 300),
    ctaLabel: text(input.ctaLabel, 40),
    ctaHref: text(input.ctaHref, 200),
    backgroundImage: null,
  };
  const background = allowedImageValue(input.backgroundImage, SITE_FOLDER);
  if (background === false) errors.backgroundImage = "Upload the hero image again.";
  else hero.backgroundImage = background;
  if (!hero.headlineLines.length) errors.headline = "Enter a headline (one line per row, up to 4 rows).";
  if (!hero.description) errors.description = "Add a short supporting description.";
  if (!hero.ctaLabel) errors.ctaLabel = "Add the button label.";
  if (!validLinkTarget(hero.ctaHref)) errors.ctaHref = "Use a site path like /collection, an anchor like #about, or an https:// link.";
  if (Object.keys(errors).length) return fail("Some fields need attention.", errors);
  return run(() => updateHomepage((current) => ({ ...current, hero })), "Hero saved.", [CACHE_TAGS.homepage]);
}

/**
 * Homepage announcement (between the hero and the designs). Copy only: no
 * timer, deadline or price logic. Text is kept while the section or its
 * button is hidden, and is required only for what is shown.
 */
export async function saveAnnouncement(input: Record<string, unknown>): Promise<ActionResult> {
  const cta = (typeof input.cta === "object" && input.cta !== null ? input.cta : {}) as Record<string, unknown>;
  const announcement: AnnouncementContent = {
    visible: input.visible === true,
    eyebrow: text(input.eyebrow, 40),
    headline: text(input.headline, 60),
    text: text(input.text, 200),
    cta: { visible: cta.visible === true, label: text(cta.label, 40), href: text(cta.href, 200) },
  };
  const errors: FieldErrors = {};
  if (announcement.visible && !announcement.headline) errors.announcementHeadline = "Enter a headline, or turn the announcement off.";
  if (announcement.cta.visible) {
    if (!announcement.cta.label) errors.announcementCtaLabel = "Add the button label, or turn the button off.";
    if (!validLinkTarget(announcement.cta.href)) errors.announcementCtaHref = "Use a site path like /collection, an anchor like #about, or an https:// link.";
  } else if (announcement.cta.href && !validLinkTarget(announcement.cta.href)) {
    errors.announcementCtaHref = "Use a site path like /collection, an anchor like #about, or an https:// link.";
  }
  if (Object.keys(errors).length) return fail("Some fields need attention.", errors);
  return run(() => updateHomepage((current) => ({ ...current, announcement })), "Announcement saved.", [CACHE_TAGS.homepage]);
}

/**
 * The words at the top of /collection, saved together in the active collection
 * row. Refreshes the collection page and its search and sharing description.
 */
export async function saveCollectionPage(input: Record<string, unknown>): Promise<ActionResult> {
  const eyebrow = text(input.eyebrow, 40);
  const description = text(input.description, 300);
  const headline = (typeof input.headline === "string" ? input.headline : "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const errors: FieldErrors = {};
  if (!eyebrow) errors.collectionEyebrow = "Enter the small label.";
  if (!headline.length) errors.collectionHeadline = "Enter a headline.";
  else if (headline.length > HEADLINE_MAX_LINES) errors.collectionHeadline = "Use one or two lines.";
  else if (headline.some((line) => [...line].length > HEADLINE_MAX_LINE_LENGTH))
    errors.collectionHeadline = `Keep each line to ${HEADLINE_MAX_LINE_LENGTH} characters or fewer.`;
  if (!description) errors.collectionDescription = "Enter the description.";
  if (Object.keys(errors).length) return fail("Some fields need attention.", errors);

  return run(
    () => updateActiveCollectionPage({ name: eyebrow, headline: serializeHeadline(headline), description }),
    "Collection page saved.",
    [CACHE_TAGS.collections],
  );
}

export async function saveFeatured(input: Record<string, unknown>): Promise<ActionResult> {
  const featured: FeaturedContent = {
    heading: text(input.heading, 80),
    description: text(input.description, 300),
    viewAllLabel: text(input.viewAllLabel, 40),
  };
  const ids = Array.isArray(input.productIds) ? input.productIds.filter((id): id is string => typeof id === "string" && UUID.test(id)) : [];
  const errors: FieldErrors = {};
  if (!featured.heading) errors.heading = "Add a section heading.";
  if (!featured.viewAllLabel) errors.viewAllLabel = "Add the label for the link to the collection.";
  if (Object.keys(errors).length) return fail("Some fields need attention.", errors);
  return run(async () => {
    await updateHomepage((current) => ({ ...current, featured }));
    await setFeaturedProducts(ids.slice(0, 24));
  }, "Featured section saved.", [CACHE_TAGS.homepage, CACHE_TAGS.products]);
}

export async function saveAbout(input: Record<string, unknown>): Promise<ActionResult> {
  const errors: FieldErrors = {};
  const about: AboutContent = {
    statement: text(input.statement, 200),
    paragraphs: paragraphs(input.paragraphs),
    image: null,
  };
  const image = allowedImageValue(input.image, SITE_FOLDER);
  if (image === false) errors.image = "Upload the image again.";
  else about.image = image;
  if (!about.statement) errors.statement = "Add the section heading.";
  if (!about.paragraphs.length) errors.paragraphs = "Add at least one paragraph.";
  if (Object.keys(errors).length) return fail("Some fields need attention.", errors);
  return run(() => updateHomepage((current) => ({ ...current, about })), "About section saved.", [CACHE_TAGS.homepage]);
}

export async function saveOrdering(input: Record<string, unknown>): Promise<ActionResult> {
  const steps = (Array.isArray(input.steps) ? input.steps : [])
    .slice(0, 6)
    .map((step) => ({
      title: text((step as Record<string, unknown>)?.title, 60),
      description: text((step as Record<string, unknown>)?.description, 200),
    }))
    .filter((step) => step.title || step.description);
  const ordering: OrderingContent = {
    heading: text(input.heading, 80),
    description: text(input.description, 300),
    steps,
  };
  const errors: FieldErrors = {};
  if (!ordering.heading) errors.heading = "Add a section heading.";
  if (!steps.length) errors.steps = "Add at least one step.";
  if (steps.some((step) => !step.title)) errors.steps = "Every step needs a title.";
  if (Object.keys(errors).length) return fail("Some fields need attention.", errors);
  return run(() => updateHomepage((current) => ({ ...current, ordering })), "Ordering steps saved.", [CACHE_TAGS.homepage]);
}

export async function saveFooter(input: Record<string, unknown>): Promise<ActionResult> {
  const errors: FieldErrors = {};
  const footerDescription = text(input.footerDescription, 300);
  const instagramUrl = text(input.instagramUrl, 200);
  const copyrightText = text(input.copyrightText, 200);
  const whatsapp = normalizeWhatsApp(input.whatsappNumber);
  if (!footerDescription) errors.footerDescription = "Add a short footer description.";
  if (instagramUrl && !validHttpsUrl(instagramUrl, "instagram.com")) errors.instagramUrl = "Use an Instagram link, like https://www.instagram.com/yourname/.";
  if (!whatsapp.ok) errors.whatsappNumber = whatsapp.error;
  if (!copyrightText) errors.copyrightText = "Add the copyright line.";
  if (Object.keys(errors).length || !whatsapp.ok) return fail("Some fields need attention.", errors);
  return run(
    () => updateSiteSettings((current) => ({ ...current, footerDescription, instagramUrl, whatsappNumber: whatsapp.value, copyrightText })),
    "Footer saved.",
    [CACHE_TAGS.siteSettings],
  );
}
