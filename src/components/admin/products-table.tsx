"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { Eye, Pencil, Star, Trash2 } from "lucide-react";

import { deleteProduct, setProductFeatured, setProductPublished } from "@/app/admin/(protected)/products/actions";
import type { AdminProduct } from "@/lib/db/products";
import { formatPrice } from "@/lib/format";
import { imageUrl, storagePathsOf } from "@/lib/storage/images";

import { ConfirmDeleteDialog } from "./confirm-delete-dialog";
import { buttonClass, Notice, StatusBadge } from "./ui";

const dateFormat = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

export function ProductsTable({ products }: { products: AdminProduct[] }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);
  const [toDelete, setToDelete] = useState<AdminProduct | null>(null);
  const [pending, startTransition] = useTransition();

  const run = (
    id: string,
    task: () => Promise<{ ok: boolean; message?: string; warning?: string }>,
    after?: () => void,
    always?: () => void,
  ) => {
    setBusy(id);
    startTransition(async () => {
      try {
        const result = await task();
        setFeedback({ ok: result.ok, message: result.warning ?? result.message ?? (result.ok ? "Done." : "Something went wrong.") });
        if (result.ok) after?.();
      } catch {
        setFeedback({ ok: false, message: "Couldn't reach the server. Try again." });
      } finally {
        setBusy(null);
        always?.();
      }
    });
  };

  const actions = (product: AdminProduct) => {
    const disabled = pending && busy === product.id;
    return (
      <div className="flex flex-wrap items-center gap-1">
        <Link href={`/admin/products/${product.id}/edit`} className={buttonClass.ghost}>
          <Pencil aria-hidden size={14} /> Edit
        </Link>
        <Link href={`/admin/products/${product.id}/preview`} className={buttonClass.ghost}>
          <Eye aria-hidden size={14} /> Preview
        </Link>
        <button
          type="button"
          className={`${buttonClass.ghost} min-w-[5.5rem]`}
          disabled={disabled}
          onClick={() => run(product.id, () => setProductPublished(product.id, !product.isPublished))}
        >
          {product.isPublished ? "Unpublish" : "Publish"}
        </button>
        <button
          type="button"
          className={buttonClass.ghost}
          disabled={disabled}
          aria-label={product.isFeatured ? `Remove ${product.name} from featured` : `Feature ${product.name}`}
          aria-pressed={product.isFeatured}
          onClick={() => run(product.id, () => setProductFeatured(product.id, !product.isFeatured))}
        >
          <Star aria-hidden size={14} className={product.isFeatured ? "fill-signal text-signal" : undefined} />
        </button>
        <button
          type="button"
          className={`${buttonClass.ghost} hover:text-danger-soft`}
          disabled={disabled}
          aria-label={`Delete ${product.name}`}
          onClick={() => setToDelete(product)}
        >
          <Trash2 aria-hidden size={14} />
        </button>
      </div>
    );
  };

  const thumb = (product: AdminProduct, size: string) => (
    <div className={`relative shrink-0 overflow-hidden border border-line bg-void ${size}`}>
      {product.frontImage ? (
        <Image src={imageUrl(product.frontImage)} alt="" fill sizes="64px" className="object-contain p-0.5" />
      ) : (
        <span className="absolute inset-0 grid place-items-center text-[0.625rem] text-ash">No image</span>
      )}
    </div>
  );

  return (
    <div>
      {feedback ? (
        <div className="mb-4">
          <Notice tone={feedback.ok ? "success" : "error"}>{feedback.message}</Notice>
        </div>
      ) : null}

      {/* Desktop table */}
      <div className="hidden border border-line md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-coal text-xs text-ash">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">
                Product
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Price
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Status
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Featured
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Updated
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {products.map((product) => (
              <tr key={product.id} className={pending && busy === product.id ? "opacity-60" : undefined}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    {thumb(product, "h-14 w-11")}
                    <div className="min-w-0">
                      <Link href={`/admin/products/${product.id}/edit`} className="font-medium text-bone hover:text-signal">
                        {product.name}
                      </Link>
                      <p className="text-xs text-ash">{product.productCode}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-bone tabular-nums">{formatPrice(product.price, product.currency)}</td>
                <td className="px-4 py-3">
                  <StatusBadge published={product.isPublished} />
                </td>
                <td className="px-4 py-3 text-ash">{product.isFeatured ? <span className="text-bone">Featured</span> : "No"}</td>
                <td className="px-4 py-3 whitespace-nowrap text-ash">{dateFormat.format(new Date(product.updatedAt))}</td>
                <td className="px-2 py-2">{actions(product)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile list */}
      <ul className="divide-y divide-line border border-line md:hidden">
        {products.map((product) => (
          <li key={product.id} className="p-4">
            <div className="flex gap-3">
              {thumb(product, "h-20 w-16")}
              <div className="min-w-0 flex-1">
                <Link href={`/admin/products/${product.id}/edit`} className="font-medium text-bone">
                  {product.name}
                </Link>
                <p className="flex gap-3 text-xs text-ash">
                  <span>{product.productCode}</span>
                  <span className="text-bone tabular-nums">{formatPrice(product.price, product.currency)}</span>
                </p>
                <div className="mt-1.5 flex flex-wrap gap-3">
                  <StatusBadge published={product.isPublished} />
                  {product.isFeatured ? <span className="text-xs text-bone">Featured</span> : null}
                </div>
                <p className="mt-1 text-xs text-ash">Updated {dateFormat.format(new Date(product.updatedAt))}</p>
              </div>
            </div>
            <div className="mt-2 -ml-2.5">{actions(product)}</div>
          </li>
        ))}
      </ul>

      <ConfirmDeleteDialog
        open={toDelete !== null}
        productName={toDelete?.name ?? ""}
        imageCount={toDelete ? storagePathsOf([toDelete.frontImage, toDelete.backImage, toDelete.artworkImage, ...toDelete.galleryImages]).length : 0}
        pending={pending && busy === toDelete?.id}
        onCancel={() => setToDelete(null)}
        onConfirm={() => toDelete && run(toDelete.id, () => deleteProduct(toDelete.id), undefined, () => setToDelete(null))}
      />
    </div>
  );
}
