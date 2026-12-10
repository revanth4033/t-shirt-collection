"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Loader2 } from "lucide-react";

import { saveProduct, type ProductInput } from "@/app/admin/(protected)/products/actions";
import { slugify } from "@/lib/slug";
import { productFolder } from "@/lib/storage/images";
import { discardImage } from "@/lib/storage/upload";
import { ALL_SIZES, type ProductSize } from "@/types/product";

import { GalleryField } from "./gallery-field";
import { ImageField } from "./image-field";
import { buttonClass, describedBy, Field, inputClass, Notice, Panel } from "./ui";
import { useSave } from "./use-save";

export interface ProductFormValues {
  id: string;
  name: string;
  productCode: string;
  slug: string;
  shortDescription: string;
  description: string;
  price: number;
  sizes: ProductSize[];
  colours: string[];
  editorialLabel: string | null;
  isFeatured: boolean;
  isPublished: boolean;
  frontImage: string | null;
  backImage: string | null;
  artworkImage: string | null;
  galleryImages: string[];
}

interface ProductFormProps {
  mode: "create" | "update";
  initial: ProductFormValues;
  notice?: string;
}

export function ProductForm({ mode, initial, notice }: ProductFormProps) {
  const router = useRouter();
  const folder = productFolder(initial.id);
  const [name, setName] = useState(initial.name);
  const [productCode, setProductCode] = useState(initial.productCode);
  const [slug, setSlug] = useState(initial.slug);
  const [slugEdited, setSlugEdited] = useState(mode === "update");
  const [shortDescription, setShortDescription] = useState(initial.shortDescription);
  const [description, setDescription] = useState(initial.description);
  const [price, setPrice] = useState(String(initial.price));
  const [sizes, setSizes] = useState<ProductSize[]>(initial.sizes);
  const [colours, setColours] = useState(initial.colours.join(", "));
  const [editorialLabel, setEditorialLabel] = useState(initial.editorialLabel ?? "");
  const [isFeatured, setIsFeatured] = useState(initial.isFeatured);
  const [frontImage, setFrontImage] = useState(initial.frontImage);
  const [backImage, setBackImage] = useState(initial.backImage);
  const [artworkImage, setArtworkImage] = useState(initial.artworkImage);
  const [galleryImages, setGalleryImages] = useState(initial.galleryImages);
  const [isPublished, setIsPublished] = useState(initial.isPublished);
  const [dirty, setDirty] = useState(false);
  const { pending, result, save, errors, clearError } = useSave(saveProduct);

  const touch =
    <T,>(setter: (value: T) => void, field?: string) =>
    (value: T) => {
      setter(value);
      setDirty(true);
      if (field) clearError(field);
    };

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const onNameChange = (value: string) => {
    touch(setName, "name")(value);
    if (!slugEdited) setSlug(slugify(value));
  };

  const submit = (publish: boolean) => {
    const input: ProductInput = {
      id: initial.id,
      mode,
      name,
      productCode,
      slug,
      shortDescription,
      description,
      price,
      sizes,
      colours,
      editorialLabel,
      isFeatured,
      publish,
      frontImage,
      backImage,
      artworkImage,
      galleryImages,
    };
    save(input, (outcome) => {
      setDirty(false);
      setIsPublished(publish);
      if (mode === "create") {
        router.replace(`/admin/products/${outcome.id}/edit?created=${publish ? "published" : "draft"}`);
      }
    });
  };

  const sizeSet = useMemo(() => new Set(sizes), [sizes]);
  const toggleSize = (size: ProductSize) =>
    touch(setSizes, "sizes")(ALL_SIZES.filter((option) => (option === size ? !sizeSet.has(size) : sizeSet.has(option))));

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        submit(true);
      }}
      className="space-y-6"
    >
      {notice && !result ? <Notice tone="success">{notice}</Notice> : null}

      <Panel title="Basic information" id="basic">
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Product name" htmlFor="name" error={errors.name}>
            <input id="name" className={inputClass} value={name} onChange={(e) => onNameChange(e.target.value)} maxLength={120} required {...describedBy("name", errors.name)} />
          </Field>
          <Field label="Product code" htmlFor="productCode" error={errors.productCode} hint="Shown on the product page, like DMS-008.">
            <input
              id="productCode"
              className={`${inputClass} uppercase`}
              value={productCode}
              onChange={(e) => touch(setProductCode, "productCode")(e.target.value.toUpperCase())}
              maxLength={32}
              required
              {...describedBy("productCode", errors.productCode, true)}
            />
          </Field>
        </div>
        <Field label="URL slug" htmlFor="slug" error={errors.slug} hint={<>The product&apos;s address: /products/{slug || "your-slug"}</>}>
          <input
            id="slug"
            className={inputClass}
            value={slug}
            onChange={(e) => {
              setSlugEdited(true);
              touch(setSlug, "slug")(e.target.value.toLowerCase());
            }}
            maxLength={120}
            required
            {...describedBy("slug", errors.slug, true)}
          />
        </Field>
        <Field label="Short description" htmlFor="shortDescription" error={errors.shortDescription} hint="One line, used on product cards and in search results.">
          <input id="shortDescription" className={inputClass} value={shortDescription} onChange={(e) => touch(setShortDescription, "shortDescription")(e.target.value)} maxLength={300} {...describedBy("shortDescription", errors.shortDescription, true)} />
        </Field>
        <Field label="Full description" htmlFor="description" hint="Shown on the product page.">
          <textarea id="description" rows={5} className={inputClass} value={description} onChange={(e) => touch(setDescription)(e.target.value)} maxLength={5000} />
        </Field>
      </Panel>

      <Panel title="Pricing and options" id="options">
        <div className="grid gap-5 md:grid-cols-3">
          <Field label="Price" htmlFor="price" error={errors.price}>
            <div className="flex">
              <span className="inline-flex items-center border border-r-0 border-line-strong px-3 text-ash">₹</span>
              <input id="price" inputMode="decimal" className={inputClass} value={price} onChange={(e) => touch(setPrice, "price")(e.target.value)} {...describedBy("price", errors.price)} />
            </div>
          </Field>
          <Field label="Currency" htmlFor="currency" hint="Only Indian rupees are supported.">
            <select id="currency" className={inputClass} value="INR" disabled>
              <option value="INR">INR (₹)</option>
            </select>
          </Field>
          <Field label="Colours" htmlFor="colours" error={errors.colours} hint="Separate several with commas.">
            <input id="colours" className={inputClass} value={colours} onChange={(e) => touch(setColours, "colours")(e.target.value)} maxLength={200} {...describedBy("colours", errors.colours, true)} />
          </Field>
        </div>
        <fieldset>
          <legend className="text-sm font-medium text-bone">Sizes</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {ALL_SIZES.map((size) => (
              <label
                key={size}
                className="inline-flex h-10 min-w-12 cursor-pointer items-center justify-center border border-line-strong px-3 text-sm text-bone transition-colors select-none hover:border-bone has-checked:border-signal has-checked:bg-signal has-checked:text-void has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-signal"
              >
                <input type="checkbox" className="sr-only" checked={sizeSet.has(size)} onChange={() => toggleSize(size)} />
                {size}
              </label>
            ))}
          </div>
          {errors.sizes ? (
            <p className="mt-1.5 text-sm text-danger-soft">{errors.sizes}</p>
          ) : (
            <p className="mt-1.5 text-xs text-ash">
              New products start with the default sizes from Website settings. XS and 3XL are optional extras.
            </p>
          )}
        </fieldset>
      </Panel>

      <Panel title="Images" id="images" description="JPG, PNG, WebP or AVIF, up to 5 MB each. Images upload as soon as you choose them and go live when you save.">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
          <ImageField label="Front mockup" hint="Required to publish." value={frontImage} onChange={touch(setFrontImage, "frontImage")} folder={folder} kind="front" error={errors.frontImage} onDiscard={discardImage} />
          <ImageField label="Back mockup" value={backImage} onChange={touch(setBackImage)} folder={folder} kind="back" onDiscard={discardImage} />
          <ImageField label="Artwork only" value={artworkImage} onChange={touch(setArtworkImage)} folder={folder} kind="artwork" aspect="square" onDiscard={discardImage} />
        </div>
        <GalleryField value={galleryImages} onChange={touch(setGalleryImages, "galleryImages")} folder={folder} error={errors.galleryImages} onDiscard={discardImage} />
      </Panel>

      <Panel title="Publishing" id="publishing">
        <label className="flex cursor-pointer items-start gap-3">
          <input type="checkbox" className="mt-1 size-4 accent-(--color-signal)" checked={isFeatured} onChange={(e) => touch(setIsFeatured)(e.target.checked)} />
          <span>
            <span className="block text-sm font-medium text-bone">Feature on the homepage</span>
            <span className="block text-xs text-ash">Featured designs appear in the homepage&apos;s designs section (published ones only).</span>
          </span>
        </label>
        <Field label="Card label" htmlFor="editorialLabel" hint="Optional short tag on the product card, like “Back print”.">
          <input id="editorialLabel" className={inputClass} value={editorialLabel} onChange={(e) => touch(setEditorialLabel)(e.target.value)} maxLength={40} />
        </Field>
        <p className="text-sm text-ash">
          Status: <span className="text-bone">{isPublished ? "Published (visible on the website)" : "Draft (only visible here)"}</span>
        </p>
      </Panel>

      <div className="sticky bottom-0 z-10 -mx-5 border-t border-line bg-void/95 px-5 py-4 lg:-mx-10 lg:px-10">
        {result ? (
          <div className="mb-3 space-y-2">
            <Notice tone={result.ok ? "success" : "error"}>{result.message}</Notice>
            {result.warning ? <Notice tone="info">{result.warning}</Notice> : null}
          </div>
        ) : null}
        <div className="flex flex-wrap items-center justify-end gap-3">
          {dirty ? <span className="mr-auto text-sm text-ash">Unsaved changes</span> : null}
          <button type="button" className={buttonClass.secondary} disabled={pending} onClick={() => submit(false)}>
            {isPublished ? "Unpublish and save as draft" : "Save draft"}
          </button>
          <button type="submit" className={buttonClass.primary} disabled={pending}>
            {pending ? <Loader2 aria-hidden size={16} className="animate-spin" /> : null}
            {isPublished ? "Save changes" : "Publish"}
          </button>
        </div>
      </div>
    </form>
  );
}
