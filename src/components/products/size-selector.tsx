"use client";

import { useId } from "react";

import type { ProductSize } from "@/types/product";

interface SizeSelectorProps {
  sizes: ProductSize[];
  value: ProductSize | null;
  onChange: (size: ProductSize) => void;
}

/**
 * Tile columns by number of sizes, so rows always balance. They follow the
 * width of the panel the selector sits in (container query, 28rem), not the
 * viewport: the same selector fills a phone, a tablet's half-width column and
 * the desktop side column. Up to five sizes keep the original five columns.
 */
const COLUMNS: Record<number, string> = {
  6: "grid-cols-3 @md:grid-cols-6", // S–XXXL: 3 + 3, or one row of 6
  7: "grid-cols-4 @md:grid-cols-7", // XS–XXXL: 4 + 3, or one row of 7
};

/**
 * Native radio group styled as size tiles: one selection at a time, arrow
 * keys move between sizes, and it works the same on touch.
 */
export function SizeSelector({ sizes, value, onChange }: SizeSelectorProps) {
  const name = useId();

  return (
    <fieldset>
      <legend className="flex w-full items-baseline justify-between text-sm text-ash">
        <span>Size</span>
        <span className="text-bone">{value ? `Selected: ${value}` : "Choose a size"}</span>
      </legend>
      <div className="@container mt-3">
        <div className={`grid gap-2 ${COLUMNS[sizes.length] ?? "grid-cols-5"}`}>
          {sizes.map((size) => (
            <label
              key={size}
              className="relative flex h-14 cursor-pointer items-center justify-center border border-line-strong font-condensed text-2xl text-bone transition-colors duration-(--duration-fast) select-none hover:border-bone has-checked:border-signal has-checked:bg-signal has-checked:text-void has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-signal"
            >
              <input
                type="radio"
                name={name}
                value={size}
                checked={value === size}
                onChange={() => onChange(size)}
                className="sr-only"
              />
              {size}
            </label>
          ))}
        </div>
      </div>
    </fieldset>
  );
}
