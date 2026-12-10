"use client";

import { useEffect, useRef } from "react";

import { buttonClass } from "./ui";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  children: React.ReactNode;
  confirmLabel: string;
  tone?: "primary" | "danger";
  onCancel: () => void;
  onConfirm: () => void;
}

/** Native modal dialog (focus trap, Escape to cancel), same look as the product delete dialog. */
export function ConfirmDialog({ open, title, children, confirmLabel, tone = "primary", onCancel, onConfirm }: ConfirmDialogProps) {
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
        onCancel();
      }}
      aria-label={title}
      className="m-auto w-[min(28rem,calc(100vw-2rem))] border border-line-strong bg-coal p-0 text-bone backdrop:bg-void/80"
    >
      <div className="p-6">
        <h2 className="text-lg font-semibold">{title}</h2>
        <div className="mt-3 space-y-2 text-sm text-ash">{children}</div>
      </div>
      <div className="flex justify-end gap-3 border-t border-line px-6 py-4">
        <button type="button" className={buttonClass.secondary} onClick={onCancel} autoFocus>
          Cancel
        </button>
        <button type="button" className={tone === "danger" ? buttonClass.danger : buttonClass.primary} onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
