"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import type { LabelledImage } from "@/lib/product-images";

interface ProductGalleryProps {
  productName: string;
  images: LabelledImage[];
}

const SWIPE_THRESHOLD = 40;

/**
 * Main image with labelled thumbnails. Thumbnails, the arrow buttons, the
 * keyboard's left and right arrow keys and horizontal swipes all change the
 * image. All images stay mounted so switching is instant.
 */
export function ProductGallery({ productName, images }: ProductGalleryProps) {
  const [active, setActive] = useState(0);
  const swipeStart = useRef<number | null>(null);
  const count = images.length;
  const hasMany = count > 1;

  const show = (index: number) => setActive((index + count) % count);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!hasMany) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      show(active + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      show(active - 1);
    }
  };

  const onPointerDown = (event: React.PointerEvent) => {
    if (event.pointerType !== "mouse") swipeStart.current = event.clientX;
  };

  const onPointerUp = (event: React.PointerEvent) => {
    if (swipeStart.current === null) return;
    const distance = event.clientX - swipeStart.current;
    swipeStart.current = null;
    if (Math.abs(distance) >= SWIPE_THRESHOLD) show(active + (distance < 0 ? 1 : -1));
  };

  return (
    <section
      aria-label={`${productName} images`}
      className="flex flex-col gap-4 lg:flex-row-reverse lg:gap-5"
      onKeyDown={onKeyDown}
    >
      <div className="relative flex-1">
        <div
          className="relative aspect-4/5 touch-pan-y overflow-hidden bg-coal select-none md:aspect-auto md:h-[clamp(28rem,min(calc(100svh-12rem),80vw),56rem)]"
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (swipeStart.current = null)}
        >
          <div
            aria-hidden
            className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_42%,rgb(24_37_26/0.95),transparent_75%)]"
          />
          {images.map((image, index) => (
            <Image
              key={image.src}
              src={image.src}
              alt={image.alt}
              fill
              priority={index === 0}
              sizes="(min-width: 1024px) 50vw, 100vw"
              draggable={false}
              aria-hidden={index !== active}
              className={`object-contain transition-opacity duration-(--duration-base) ease-out-soft ${
                image.label === "Artwork" ? "p-[12%]" : "p-[5%]"
              } ${index === active ? "opacity-100" : "opacity-0"}`}
            />
          ))}
        </div>

        {hasMany ? (
          <div className="absolute right-0 bottom-0 flex items-center bg-void/85">
            <p className="px-4 text-xs text-ash tabular-nums" aria-hidden>
              {active + 1} / {count}
            </p>
            <button
              type="button"
              className="inline-flex size-12 items-center justify-center border-l border-line text-bone transition-colors hover:text-signal"
              aria-label="Previous image"
              onClick={() => show(active - 1)}
            >
              <ChevronLeft aria-hidden size={20} strokeWidth={1.5} />
            </button>
            <button
              type="button"
              className="inline-flex size-12 items-center justify-center border-l border-line text-bone transition-colors hover:text-signal"
              aria-label="Next image"
              onClick={() => show(active + 1)}
            >
              <ChevronRight aria-hidden size={20} strokeWidth={1.5} />
            </button>
          </div>
        ) : null}

        <p className="sr-only" aria-live="polite">
          {`Image ${active + 1} of ${count}: ${images[active].label}`}
        </p>
      </div>

      {hasMany ? (
        <ul className="flex gap-3 overflow-x-auto pb-1 lg:w-24 lg:flex-col lg:overflow-visible lg:pb-0">
          {images.map((image, index) => {
            const selected = index === active;
            return (
              <li key={image.src} className="w-20 shrink-0 sm:w-24">
                <button
                  type="button"
                  aria-label={`Show ${image.label.toLowerCase()} view`}
                  aria-current={selected ? "true" : undefined}
                  onClick={() => show(index)}
                  className="group block w-full text-left"
                >
                  <span
                    className={`relative block aspect-4/5 overflow-hidden bg-coal outline outline-1 -outline-offset-1 transition-[outline-color] duration-(--duration-fast) ${
                      selected ? "outline-signal" : "outline-line group-hover:outline-line-strong"
                    }`}
                  >
                    <Image
                      src={image.src}
                      alt=""
                      fill
                      sizes="96px"
                      className={`object-contain ${image.label === "Artwork" ? "p-[14%]" : "p-[6%]"}`}
                    />
                  </span>
                  <span
                    className={`mt-2 block text-xs transition-colors ${
                      selected ? "text-bone" : "text-ash group-hover:text-bone"
                    }`}
                  >
                    {image.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </section>
  );
}
