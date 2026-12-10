"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";

import { saveContactSettings, saveProductDefaults, saveWebsiteInfo } from "@/app/admin/(protected)/settings/actions";
import { ALL_SIZES, type ProductSize } from "@/types/product";
import type { SiteSettings } from "@/types/content";

import { buttonClass, describedBy, Field, inputClass, Notice, Panel } from "./ui";
import { changedFieldName, useSave, type SaveResult } from "./use-save";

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

function Contact({ initial }: { initial: SiteSettings }) {
  const [whatsappNumber, setWhatsappNumber] = useState(initial.whatsappNumber ? `+${initial.whatsappNumber}` : "");
  const [instagramUrl, setInstagramUrl] = useState(initial.instagramUrl);
  const { pending, result, save, errors, clearError } = useSave(saveContactSettings);
  return (
    <form noValidate onChange={(e) => clearError(changedFieldName(e))} onSubmit={(e) => (e.preventDefault(), save({ whatsappNumber, instagramUrl }))}>
      <Panel id="contact" title="Contact" description="Used for ordering and in the footer." footer={<SaveRow pending={pending} result={result} label="Save contact settings" />}>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="WhatsApp number" htmlFor="whatsapp" error={errors.whatsappNumber} hint="With country code, like +91 98765 43210. Orders are sent here.">
            <input id="whatsapp" name="whatsappNumber" type="tel" className={inputClass} value={whatsappNumber} onChange={(e) => setWhatsappNumber(e.target.value)} {...describedBy("whatsapp", errors.whatsappNumber, true)} />
          </Field>
          <Field label="Instagram profile URL" htmlFor="instagram" error={errors.instagramUrl}>
            <input id="instagram" name="instagramUrl" type="url" className={inputClass} value={instagramUrl} onChange={(e) => setInstagramUrl(e.target.value)} placeholder="https://www.instagram.com/yourname/" {...describedBy("instagram", errors.instagramUrl)} />
          </Field>
        </div>
      </Panel>
    </form>
  );
}

function Defaults({ initial }: { initial: SiteSettings }) {
  const [defaultPrice, setDefaultPrice] = useState(String(initial.defaultPrice));
  const [defaultColour, setDefaultColour] = useState(initial.defaultColour);
  const [defaultSizes, setDefaultSizes] = useState<ProductSize[]>(initial.defaultSizes);
  const { pending, result, save, errors, clearError } = useSave(saveProductDefaults);
  const toggle = (size: ProductSize) =>
    setDefaultSizes((current) => ALL_SIZES.filter((option) => (option === size ? !current.includes(size) : current.includes(option))));

  return (
    <form noValidate onChange={(e) => clearError(changedFieldName(e))} onSubmit={(e) => (e.preventDefault(), save({ defaultPrice, defaultColour, defaultSizes, defaultCurrency: "INR" }))}>
      <Panel
        id="defaults"
        title="Product defaults"
        description="Starting values for new products. Existing products keep their own price, sizes and colour."
        footer={<SaveRow pending={pending} result={result} label="Save product defaults" />}
      >
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Default price" htmlFor="default-price" error={errors.defaultPrice}>
            <div className="flex">
              <span className="inline-flex items-center border border-r-0 border-line-strong px-3 text-ash">₹</span>
              <input id="default-price" name="defaultPrice" inputMode="decimal" className={inputClass} value={defaultPrice} onChange={(e) => setDefaultPrice(e.target.value)} {...describedBy("default-price", errors.defaultPrice)} />
            </div>
          </Field>
          <Field label="Currency" htmlFor="default-currency" hint="Only Indian rupees are supported.">
            <select id="default-currency" className={inputClass} value="INR" disabled>
              <option value="INR">INR (₹)</option>
            </select>
          </Field>
          <Field label="Default colour" htmlFor="default-colour" error={errors.defaultColour}>
            <input id="default-colour" name="defaultColour" className={inputClass} value={defaultColour} onChange={(e) => setDefaultColour(e.target.value)} maxLength={40} {...describedBy("default-colour", errors.defaultColour)} />
          </Field>
        </div>
        <fieldset>
          <legend className="text-sm font-medium text-bone">Default sizes</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {ALL_SIZES.map((size) => (
              <label
                key={size}
                className="inline-flex h-10 min-w-12 cursor-pointer items-center justify-center border border-line-strong px-3 text-sm text-bone transition-colors select-none hover:border-bone has-checked:border-signal has-checked:bg-signal has-checked:text-void has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-signal"
              >
                <input type="checkbox" name="defaultSizes" className="sr-only" checked={defaultSizes.includes(size)} onChange={() => toggle(size)} />
                {size}
              </label>
            ))}
          </div>
          {errors.defaultSizes ? (
            <p className="mt-1.5 text-sm text-danger-soft">{errors.defaultSizes}</p>
          ) : (
            <p className="mt-1.5 text-xs text-ash">Standard set: S, M, L, XL and XXL. XS and 3XL are optional extras.</p>
          )}
        </fieldset>
      </Panel>
    </form>
  );
}

function WebsiteInfo({ initial }: { initial: SiteSettings }) {
  const [siteTitle, setSiteTitle] = useState(initial.siteTitle);
  const [siteDescription, setSiteDescription] = useState(initial.siteDescription);
  const [copyrightText, setCopyrightText] = useState(initial.copyrightText);
  const { pending, result, save, errors, clearError } = useSave(saveWebsiteInfo);
  return (
    <form noValidate onChange={(e) => clearError(changedFieldName(e))} onSubmit={(e) => (e.preventDefault(), save({ siteTitle, siteDescription, copyrightText }))}>
      <Panel id="website" title="Website information" description="Shown in browser tabs, search results and link previews." footer={<SaveRow pending={pending} result={result} label="Save website information" />}>
        <Field label="Website title" htmlFor="site-title" error={errors.siteTitle}>
          <input id="site-title" name="siteTitle" className={inputClass} value={siteTitle} onChange={(e) => setSiteTitle(e.target.value)} maxLength={80} {...describedBy("site-title", errors.siteTitle)} />
        </Field>
        <Field label="Website description" htmlFor="site-description" error={errors.siteDescription} hint="One or two sentences. Search engines show this under the title.">
          <textarea id="site-description" name="siteDescription" rows={3} className={inputClass} value={siteDescription} onChange={(e) => setSiteDescription(e.target.value)} maxLength={300} {...describedBy("site-description", errors.siteDescription, true)} />
        </Field>
        <Field label="Copyright text" htmlFor="site-copyright" error={errors.copyrightText} hint="Also editable from the homepage footer section.">
          <input id="site-copyright" name="copyrightText" className={inputClass} value={copyrightText} onChange={(e) => setCopyrightText(e.target.value)} maxLength={200} {...describedBy("site-copyright", errors.copyrightText, true)} />
        </Field>
      </Panel>
    </form>
  );
}

export function SettingsForm({ settings }: { settings: SiteSettings }) {
  return (
    <div className="space-y-6">
      <Contact initial={settings} />
      <Defaults initial={settings} />
      <WebsiteInfo initial={settings} />
    </div>
  );
}
