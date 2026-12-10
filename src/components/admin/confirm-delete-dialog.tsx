"use client";

import { useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";

import { buttonClass } from "./ui";

interface ConfirmDeleteDialogProps {
  open: boolean;
  productName: string;
  imageCount: number;
  pending: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

/** Native modal dialog: traps focus, closes on Escape, and names exactly what will be deleted. */
export function ConfirmDeleteDialog({ open, productName, imageCount, pending, onCancel, onConfirm }: ConfirmDeleteDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={(event) => {
        event.preventDefault();
        if (!pending) onCancel();
      }}
      aria-labelledby="delete-title"
      className="m-auto w-[min(28rem,calc(100vw-2rem))] border border-line-strong bg-coal p-0 text-bone backdrop:bg-void/80"
    >
      <div className="p-6">
        <h2 id="delete-title" className="text-lg font-semibold">
          Delete “{productName}”?
        </h2>
        <p className="mt-3 text-sm text-ash">
          This permanently removes the product
          {imageCount > 0 ? ` and its ${imageCount} uploaded image${imageCount === 1 ? "" : "s"}` : ""} from the
          database. It can&apos;t be undone.
        </p>
        <p className="mt-2 text-sm text-ash">To hide it from the website instead, move it to drafts.</p>
      </div>
      <div className="flex justify-end gap-3 border-t border-line px-6 py-4">
        <button type="button" className={buttonClass.secondary} onClick={onCancel} disabled={pending} autoFocus>
          Cancel
        </button>
        <button type="button" className={buttonClass.danger} onClick={onConfirm} disabled={pending}>
          {pending ? <Loader2 aria-hidden size={16} className="animate-spin" /> : null}
          Delete product
        </button>
      </div>
    </dialog>
  );
}
