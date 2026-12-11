"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Loader2, Plus, Trash2 } from "lucide-react";

import {
  saveAbout,
  saveAnnouncement,
  saveCollectionPage,
  saveFeatured,
  saveFooter,
  saveHero,
  saveOrdering,
} from "@/app/admin/(protected)/content/actions";
import { HEADLINE_MAX_LINE_LENGTH } from "@/lib/collection-headline";
import { SITE_FOLDER } from "@/lib/storage/images";
import { discardImage } from "@/lib/storage/upload";
import type { Collection, HomepageContent, OrderStep, SiteSettings } from "@/types/content";

import { ImageField } from "./image-field";
import { buttonClass, describedBy, Field, inputClass, Notice, Panel, Toggle } from "./ui";
import { changedFieldName, useSave, type SaveResult } from "./use-save";

export interface FeaturedOption {
  id: string;
  name: string;
  productCode: string;
  isPublished: boolean;
  isFeatured: boolean;
}

function SaveRow({ pending, result, label }: { pending: boolean; result: SaveResult | null; label: string }) {
  return (
    <>
      <button type="submit" className={buttonClass.primary} disabled={pending}>
        {pending ? <Loader2 aria-hidden size={16} className="animate-spin" /> : null}
        {label}
      </button>
      {result ? (
        <div className="min-w-0 flex-1">
          <Notice tone={result.ok ? "success" : "error"}>{result.message}</Notice>
        </div>
      ) : null}
    </>
  );
}

function SectionForm({
  onSubmit,
  onFieldChange,
  children,
}: {
  onSubmit: () => void;
  /** Called with the changed input's name, to clear that field's error. */
  onFieldChange: (name: string) => void;
  children: React.ReactNode;
}) {
  return (
    <form
      noValidate
      onChange={(event) => {
        const name = changedFieldName(event);
        if (name) onFieldChange(name);
      }}
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      {children}
    </form>
  );
}

function HeroSection({ initial }: { initial: HomepageContent["hero"] }) {
  const [eyebrow, setEyebrow] = useState(initial.eyebrow);
  const [headline, setHeadline] = useState(initial.headlineLines.join("\n"));
  const [description, setDescription] = useState(initial.description);
  const [ctaLabel, setCtaLabel] = useState(initial.ctaLabel);
  const [ctaHref, setCtaHref] = useState(initial.ctaHref);
  const [backgroundImage, setBackgroundImage] = useState(initial.backgroundImage);
  const { pending, result, save, errors, clearError } = useSave(saveHero);

  return (
    <SectionForm onFieldChange={clearError} onSubmit={() => save({ eyebrow, headline, description, ctaLabel, ctaHref, backgroundImage })}>
      <Panel id="hero" title="Hero" description="The first screen of the homepage." footer={<SaveRow pending={pending} result={result} label="Save hero" />}>
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="space-y-5">
            <Field label="Small label above the headline" htmlFor="hero-eyebrow">
              <input id="hero-eyebrow" className={inputClass} value={eyebrow} onChange={(e) => setEyebrow(e.target.value)} maxLength={60} />
            </Field>
            <Field label="Headline" htmlFor="hero-headline" error={errors.headline} hint="One line per row, up to 4 rows. Keep rows short: they're set very large.">
              <textarea id="hero-headline" name="headline" rows={3} className={inputClass} value={headline} onChange={(e) => setHeadline(e.target.value)} {...describedBy("hero-headline", errors.headline, true)} />
            </Field>
            <Field label="Supporting description" htmlFor="hero-description" error={errors.description}>
              <textarea id="hero-description" name="description" rows={2} className={inputClass} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={300} {...describedBy("hero-description", errors.description)} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Button label" htmlFor="hero-cta-label" error={errors.ctaLabel}>
                <input id="hero-cta-label" name="ctaLabel" className={inputClass} value={ctaLabel} onChange={(e) => setCtaLabel(e.target.value)} maxLength={40} {...describedBy("hero-cta-label", errors.ctaLabel)} />
              </Field>
              <Field label="Button destination" htmlFor="hero-cta-href" error={errors.ctaHref} hint="A page like /collection, or an https:// link.">
                <input id="hero-cta-href" name="ctaHref" className={inputClass} value={ctaHref} onChange={(e) => setCtaHref(e.target.value)} maxLength={200} {...describedBy("hero-cta-href", errors.ctaHref, true)} />
              </Field>
            </div>
          </div>
          <ImageField
            label="Hero image"
            hint="Optional. Shown inside the eclipse circle, cropped to a circle from the centre. Without one, the plain eclipse is shown."
            value={backgroundImage}
            onChange={setBackgroundImage}
            folder={SITE_FOLDER}
            kind="hero"
            aspect="square"
            error={errors.backgroundImage}
            onDiscard={discardImage}
          />
        </div>
      </Panel>
    </SectionForm>
  );
}

function AnnouncementSection({ initial }: { initial: HomepageContent["announcement"] }) {
  const [visible, setVisible] = useState(initial.visible);
  const [eyebrow, setEyebrow] = useState(initial.eyebrow);
  const [headline, setHeadline] = useState(initial.headline);
  const [text, setText] = useState(initial.text);
  const [ctaVisible, setCtaVisible] = useState(initial.cta.visible);
  const [ctaLabel, setCtaLabel] = useState(initial.cta.label);
  const [ctaHref, setCtaHref] = useState(initial.cta.href);
  const { pending, result, save, errors, clearError } = useSave(saveAnnouncement);

  return (
    <SectionForm
      onFieldChange={clearError}
      onSubmit={() => save({ visible, eyebrow, headline, text, cta: { visible: ctaVisible, label: ctaLabel, href: ctaHref } })}
    >
      <Panel
        id="announcement"
        title="Announcement"
        description="A short message right after the hero, before the designs. Shown with either hero. Words only: no timer or deadline."
        footer={<SaveRow pending={pending} result={result} label="Save announcement" />}
      >
        <Toggle label="Show the announcement" checked={visible} onChange={setVisible} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Small label above the headline" htmlFor="announcement-eyebrow" hint="Optional.">
            <input id="announcement-eyebrow" className={inputClass} value={eyebrow} onChange={(e) => setEyebrow(e.target.value)} maxLength={40} aria-describedby="announcement-eyebrow-hint" />
          </Field>
          <Field label="Headline" htmlFor="announcement-headline" error={errors.announcementHeadline}>
            <input id="announcement-headline" name="announcementHeadline" className={inputClass} value={headline} onChange={(e) => setHeadline(e.target.value)} maxLength={60} {...describedBy("announcement-headline", errors.announcementHeadline)} />
          </Field>
        </div>
        <Field label="Supporting text" htmlFor="announcement-text" hint="One or two short sentences. Optional.">
          <textarea id="announcement-text" rows={2} className={inputClass} value={text} onChange={(e) => setText(e.target.value)} maxLength={200} aria-describedby="announcement-text-hint" />
        </Field>
        <div className="space-y-5 border-t border-line pt-5">
          <Toggle label="Show a button" checked={ctaVisible} onChange={setCtaVisible} />
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Button label" htmlFor="announcement-cta-label" error={errors.announcementCtaLabel}>
              <input id="announcement-cta-label" name="announcementCtaLabel" className={inputClass} value={ctaLabel} onChange={(e) => setCtaLabel(e.target.value)} maxLength={40} {...describedBy("announcement-cta-label", errors.announcementCtaLabel)} />
            </Field>
            <Field label="Button destination" htmlFor="announcement-cta-href" error={errors.announcementCtaHref} hint="A page like /collection, an anchor like #about, or an https:// link.">
              <input id="announcement-cta-href" name="announcementCtaHref" className={inputClass} value={ctaHref} onChange={(e) => setCtaHref(e.target.value)} maxLength={200} {...describedBy("announcement-cta-href", errors.announcementCtaHref, true)} />
            </Field>
          </div>
        </div>
      </Panel>
    </SectionForm>
  );
}

function FeaturedSection({ initial, products }: { initial: HomepageContent["featured"]; products: FeaturedOption[] }) {
  const [heading, setHeading] = useState(initial.heading);
  const [description, setDescription] = useState(initial.description);
  const [viewAllLabel, setViewAllLabel] = useState(initial.viewAllLabel);
  const [selected, setSelected] = useState(() => new Set(products.filter((product) => product.isFeatured).map((product) => product.id)));
  const { pending, result, save, errors, clearError } = useSave(saveFeatured);

  const toggle = (id: string) =>
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <SectionForm onFieldChange={clearError} onSubmit={() => save({ heading, description, viewAllLabel, productIds: [...selected] })}>
      <Panel id="featured" title="Featured designs" description="The designs section below the hero." footer={<SaveRow pending={pending} result={result} label="Save featured section" />}>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Section heading" htmlFor="featured-heading" error={errors.heading}>
            <input id="featured-heading" name="heading" className={inputClass} value={heading} onChange={(e) => setHeading(e.target.value)} maxLength={80} {...describedBy("featured-heading", errors.heading)} />
          </Field>
          <Field label="Link label" htmlFor="featured-link" error={errors.viewAllLabel} hint="The link to the full collection.">
            <input id="featured-link" name="viewAllLabel" className={inputClass} value={viewAllLabel} onChange={(e) => setViewAllLabel(e.target.value)} maxLength={40} {...describedBy("featured-link", errors.viewAllLabel, true)} />
          </Field>
        </div>
        <Field label="Supporting description" htmlFor="featured-description">
          <textarea id="featured-description" rows={2} className={inputClass} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={300} />
        </Field>
        <fieldset>
          <legend className="text-sm font-medium text-bone">Featured products</legend>
          <p className="mt-1 text-xs text-ash">Only published products appear on the website. {selected.size} selected.</p>
          {products.length ? (
            <ul className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
                <li key={product.id}>
                  <label className="flex cursor-pointer items-center gap-3 border border-line px-3 py-2.5 transition-colors hover:border-line-strong has-checked:border-moss has-checked:bg-forest/40">
                    <input type="checkbox" className="size-4 accent-(--color-signal)" checked={selected.has(product.id)} onChange={() => toggle(product.id)} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm text-bone">{product.name}</span>
                      <span className="block text-xs text-ash">
                        {product.productCode}
                        {product.isPublished ? "" : ", draft"}
                      </span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-ash">No products yet.</p>
          )}
        </fieldset>
      </Panel>
    </SectionForm>
  );
}

function AboutSection({ initial }: { initial: HomepageContent["about"] }) {
  const [statement, setStatement] = useState(initial.statement);
  const [paragraphs, setParagraphs] = useState(initial.paragraphs.join("\n\n"));
  const [image, setImage] = useState(initial.image);
  const { pending, result, save, errors, clearError } = useSave(saveAbout);

  return (
    <SectionForm onFieldChange={clearError} onSubmit={() => save({ statement, paragraphs, image })}>
      <Panel id="about" title="About the drop" description="The statement and story below the designs." footer={<SaveRow pending={pending} result={result} label="Save about section" />}>
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_14rem]">
          <div className="space-y-5">
            <Field label="Heading" htmlFor="about-statement" error={errors.statement} hint="Set large, in capitals.">
              <textarea id="about-statement" name="statement" rows={2} className={inputClass} value={statement} onChange={(e) => setStatement(e.target.value)} maxLength={200} {...describedBy("about-statement", errors.statement, true)} />
            </Field>
            <Field label="Description" htmlFor="about-paragraphs" error={errors.paragraphs} hint="Leave a blank line between paragraphs (up to 4).">
              <textarea id="about-paragraphs" name="paragraphs" rows={7} className={inputClass} value={paragraphs} onChange={(e) => setParagraphs(e.target.value)} {...describedBy("about-paragraphs", errors.paragraphs, true)} />
            </Field>
          </div>
          <ImageField
            label="Supporting image"
            hint="Optional. Without one, a featured design's artwork is shown."
            value={image}
            onChange={setImage}
            folder={SITE_FOLDER}
            kind="about"
            aspect="square"
            error={errors.image}
            onDiscard={discardImage}
          />
        </div>
      </Panel>
    </SectionForm>
  );
}

function OrderingSection({ initial }: { initial: HomepageContent["ordering"] }) {
  const [heading, setHeading] = useState(initial.heading);
  const [description, setDescription] = useState(initial.description);
  const [steps, setSteps] = useState<(OrderStep & { key: string })[]>(() => initial.steps.map((step) => ({ ...step, key: crypto.randomUUID() })));
  const { pending, result, save, errors, clearError } = useSave(saveOrdering);

  const update = (key: string, change: Partial<OrderStep>) => setSteps((list) => list.map((step) => (step.key === key ? { ...step, ...change } : step)));
  const move = (index: number, offset: -1 | 1) =>
    setSteps((list) => {
      const next = [...list];
      const target = index + offset;
      if (target < 0 || target >= next.length) return list;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });

  return (
    <SectionForm onFieldChange={clearError} onSubmit={() => save({ heading, description, steps: steps.map(({ title, description: text }) => ({ title, description: text })) })}>
      <Panel id="ordering" title="How to order" description="The numbered steps near the end of the homepage." footer={<SaveRow pending={pending} result={result} label="Save ordering steps" />}>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Section heading" htmlFor="ordering-heading" error={errors.heading}>
            <input id="ordering-heading" name="heading" className={inputClass} value={heading} onChange={(e) => setHeading(e.target.value)} maxLength={80} {...describedBy("ordering-heading", errors.heading)} />
          </Field>
          <Field label="Description" htmlFor="ordering-description">
            <input id="ordering-description" className={inputClass} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={300} />
          </Field>
        </div>
        <fieldset>
          <legend className="text-sm font-medium text-bone">Steps</legend>
          <ol className="mt-3 space-y-3">
            {steps.map((step, index) => (
              <li key={step.key} className="grid gap-3 border border-line p-3 sm:grid-cols-[2rem_minmax(0,1fr)_minmax(0,1.6fr)_auto] sm:items-start">
                <span className="font-condensed text-2xl text-moss">{index + 1}</span>
                <div>
                  <label htmlFor={`step-title-${step.key}`} className="sr-only">
                    Step {index + 1} title
                  </label>
                  <input id={`step-title-${step.key}`} name="steps" className={inputClass} placeholder="Title" value={step.title} onChange={(e) => update(step.key, { title: e.target.value })} maxLength={60} />
                </div>
                <div>
                  <label htmlFor={`step-description-${step.key}`} className="sr-only">
                    Step {index + 1} description
                  </label>
                  <textarea id={`step-description-${step.key}`} name="steps" rows={2} className={inputClass} placeholder="Description" value={step.description} onChange={(e) => update(step.key, { description: e.target.value })} maxLength={200} />
                </div>
                <div className="flex gap-1 sm:flex-col">
                  <button type="button" className={buttonClass.ghost} onClick={() => move(index, -1)} disabled={index === 0} aria-label={`Move step ${index + 1} up`}>
                    <ArrowUp aria-hidden size={14} />
                  </button>
                  <button type="button" className={buttonClass.ghost} onClick={() => move(index, 1)} disabled={index === steps.length - 1} aria-label={`Move step ${index + 1} down`}>
                    <ArrowDown aria-hidden size={14} />
                  </button>
                  <button type="button" className={buttonClass.ghost} onClick={() => setSteps((list) => list.filter((item) => item.key !== step.key))} disabled={steps.length === 1} aria-label={`Remove step ${index + 1}`}>
                    <Trash2 aria-hidden size={14} />
                  </button>
                </div>
              </li>
            ))}
          </ol>
          {errors.steps ? <p className="mt-2 text-sm text-danger-soft">{errors.steps}</p> : null}
          <button
            type="button"
            className={`${buttonClass.secondary} mt-3`}
            disabled={steps.length >= 6}
            onClick={() => setSteps((list) => [...list, { key: crypto.randomUUID(), title: "", description: "" }])}
          >
            <Plus aria-hidden size={16} /> Add step
          </button>
        </fieldset>
      </Panel>
    </SectionForm>
  );
}

/** The words at the top of /collection. Saved in the active collection record, not the homepage document. */
function CollectionPageSection({ initial }: { initial: Collection | null }) {
  const [eyebrow, setEyebrow] = useState(initial?.name ?? "");
  const [headline, setHeadline] = useState(initial?.headline.join("\n") ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const { pending, result, save, errors, clearError } = useSave(saveCollectionPage);
  const panel = {
    id: "collection-page",
    title: "Collection page",
    description: "The words at the top of /collection. Designs, price, sizes and colour there update on their own.",
  };

  if (!initial) {
    return (
      <Panel {...panel}>
        <Notice tone="info">There&apos;s no active collection, so there&apos;s nothing to edit here.</Notice>
      </Panel>
    );
  }

  return (
    <SectionForm onFieldChange={clearError} onSubmit={() => save({ eyebrow, headline, description })}>
      <Panel {...panel} footer={<SaveRow pending={pending} result={result} label="Save collection page" />}>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Small label above the headline"
            htmlFor="collection-eyebrow"
            error={errors.collectionEyebrow}
            hint="Only on this page. The name in the header and footer is set separately."
          >
            <input id="collection-eyebrow" name="collectionEyebrow" className={inputClass} value={eyebrow} onChange={(e) => setEyebrow(e.target.value)} maxLength={40} {...describedBy("collection-eyebrow", errors.collectionEyebrow, true)} />
          </Field>
          <Field
            label="Headline"
            htmlFor="collection-headline"
            error={errors.collectionHeadline}
            hint={`One or two lines; the second is indented. Up to ${HEADLINE_MAX_LINE_LENGTH} characters a line. About 7 show at full size on every screen; longer lines are set smaller to fit.`}
          >
            <textarea id="collection-headline" name="collectionHeadline" rows={2} className={inputClass} value={headline} onChange={(e) => setHeadline(e.target.value)} maxLength={HEADLINE_MAX_LINE_LENGTH * 2 + 1} {...describedBy("collection-headline", errors.collectionHeadline, true)} />
          </Field>
        </div>
        <Field
          label="Description"
          htmlFor="collection-description"
          error={errors.collectionDescription}
          hint="Also used when the page is shared or shows in search results. Under 160 characters reads best there."
        >
          <textarea id="collection-description" name="collectionDescription" rows={3} className={inputClass} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={300} {...describedBy("collection-description", errors.collectionDescription, true)} />
        </Field>
      </Panel>
    </SectionForm>
  );
}

function FooterSection({ initial }: { initial: SiteSettings }) {
  const [footerDescription, setFooterDescription] = useState(initial.footerDescription);
  const [instagramUrl, setInstagramUrl] = useState(initial.instagramUrl);
  const [whatsappNumber, setWhatsappNumber] = useState(initial.whatsappNumber ? `+${initial.whatsappNumber}` : "");
  const [copyrightText, setCopyrightText] = useState(initial.copyrightText);
  const { pending, result, save, errors, clearError } = useSave(saveFooter);

  return (
    <SectionForm onFieldChange={clearError} onSubmit={() => save({ footerDescription, instagramUrl, whatsappNumber, copyrightText })}>
      <Panel
        id="footer"
        title="Footer"
        description="Contact links and the copyright line are shared with Website Settings."
        footer={<SaveRow pending={pending} result={result} label="Save footer" />}
      >
        <Field label="Footer description" htmlFor="footer-description" error={errors.footerDescription}>
          <textarea id="footer-description" name="footerDescription" rows={2} className={inputClass} value={footerDescription} onChange={(e) => setFooterDescription(e.target.value)} maxLength={300} {...describedBy("footer-description", errors.footerDescription)} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Instagram URL" htmlFor="footer-instagram" error={errors.instagramUrl}>
            <input id="footer-instagram" name="instagramUrl" type="url" className={inputClass} value={instagramUrl} onChange={(e) => setInstagramUrl(e.target.value)} placeholder="https://www.instagram.com/yourname/" {...describedBy("footer-instagram", errors.instagramUrl)} />
          </Field>
          <Field label="WhatsApp number" htmlFor="footer-whatsapp" error={errors.whatsappNumber} hint="With country code, like +91 98765 43210.">
            <input id="footer-whatsapp" name="whatsappNumber" type="tel" className={inputClass} value={whatsappNumber} onChange={(e) => setWhatsappNumber(e.target.value)} {...describedBy("footer-whatsapp", errors.whatsappNumber, true)} />
          </Field>
        </div>
        <Field label="Copyright text" htmlFor="footer-copyright" error={errors.copyrightText}>
          <input id="footer-copyright" name="copyrightText" className={inputClass} value={copyrightText} onChange={(e) => setCopyrightText(e.target.value)} maxLength={200} {...describedBy("footer-copyright", errors.copyrightText)} />
        </Field>
      </Panel>
    </SectionForm>
  );
}

export function ContentEditor({
  content,
  settings,
  products,
  collection,
}: {
  content: HomepageContent;
  settings: SiteSettings;
  products: FeaturedOption[];
  collection: Collection | null;
}) {
  return (
    <div className="space-y-6">
      <HeroSection initial={content.hero} />
      <AnnouncementSection initial={content.announcement} />
      <FeaturedSection initial={content.featured} products={products} />
      <AboutSection initial={content.about} />
      <OrderingSection initial={content.ordering} />
      <CollectionPageSection initial={collection} />
      <FooterSection initial={settings} />
    </div>
  );
}
