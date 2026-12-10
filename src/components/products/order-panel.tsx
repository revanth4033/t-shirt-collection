"use client";

import { useId, useRef, useState } from "react";

import { WhatsAppIcon } from "@/components/ui/whatsapp-icon";
import { getWhatsAppOrderUrl, toWhatsAppPhone } from "@/lib/whatsapp";
import type { ProductSize } from "@/types/product";

import { SizeSelector } from "./size-selector";

export interface OrderProduct {
  name: string;
  productCode: string;
  slug: string;
  /** Display colour, e.g. "Black". */
  colour: string;
  /** Formatted price, e.g. "₹699". */
  price: string;
}

interface OrderPanelProps {
  sizes: ProductSize[];
  product: OrderProduct;
  /** From the CMS website settings: digits with country code. Empty when not configured. */
  whatsappNumber: string;
}

const ACTION =
  "mt-6 inline-flex h-16 w-full items-center justify-center gap-3 font-condensed text-2xl tracking-[0.04em]";
const PRIMARY = `${ACTION} bg-signal text-void transition-colors duration-(--duration-fast) ease-out-soft hover:bg-bone`;

/**
 * Size choice plus the WhatsApp enquiry. The order link exists only once a
 * size is chosen; before that the same button explains what's missing and
 * moves focus to the sizes. The message is built from the product shown on
 * this page and the chosen size.
 */
export function OrderPanel({ sizes, product, whatsappNumber }: OrderPanelProps) {
  const [size, setSize] = useState<ProductSize | null>(null);
  const [needsSize, setNeedsSize] = useState(false);
  const sizesRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const phone = toWhatsAppPhone(whatsappNumber);

  const choose = (next: ProductSize) => {
    setSize(next);
    setNeedsSize(false);
  };

  const askForSize = () => {
    setNeedsSize(true);
    sizesRef.current?.querySelector<HTMLInputElement>('input[type="radio"]')?.focus();
  };

  // A size can only be chosen after hydration, so `window` is always available here.
  const orderUrl =
    phone && size
      ? getWhatsAppOrderUrl(phone, {
          productName: product.name,
          productCode: product.productCode,
          size,
          colour: product.colour,
          price: product.price,
          productUrl: `${window.location.origin}/products/${product.slug}`,
        })
      : null;

  return (
    <div>
      <div ref={sizesRef}>
        <SizeSelector sizes={sizes} value={size} onChange={choose} />
      </div>

      {needsSize && !size ? (
        <p id={errorId} role="alert" className="mt-3 text-sm text-danger-soft">
          Choose a size first, then we&apos;ll open WhatsApp with your order details.
        </p>
      ) : null}

      {!phone ? (
        <>
          <button
            type="button"
            disabled
            aria-describedby={hintId}
            className={`${ACTION} cursor-not-allowed border border-dashed border-line-strong text-ash`}
          >
            <WhatsAppIcon />
            Order via WhatsApp
          </button>
          <p id={hintId} className="mt-3 text-sm text-ash">
            WhatsApp ordering is unavailable right now. Please check back soon.
          </p>
        </>
      ) : orderUrl ? (
        <>
          <a href={orderUrl} target="_blank" rel="noopener noreferrer" aria-describedby={hintId} className={PRIMARY}>
            <WhatsAppIcon />
            Order via WhatsApp
            <span className="sr-only"> (opens WhatsApp in a new tab)</span>
          </a>
          <p id={hintId} className="mt-3 text-sm text-ash">
            Opens WhatsApp with {product.name}, size {size}, ready to send.
          </p>
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={askForSize}
            aria-describedby={needsSize ? errorId : hintId}
            className={PRIMARY}
          >
            <WhatsAppIcon />
            Order via WhatsApp
          </button>
          <p id={hintId} className="mt-3 text-sm text-ash">
            Choose a size and we&apos;ll open WhatsApp with this design&apos;s details, ready to send.
          </p>
        </>
      )}
    </div>
  );
}
