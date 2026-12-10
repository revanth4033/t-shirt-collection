"use client";

import { useId } from "react";

import type { ProductSize } from "@/types/product";

interface SizeSelectorProps {
  sizes: ProductSize[];
  value: ProductSize | null;
  onChange: (size: ProductSize) => void;
}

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
      <div className="mt-3 grid grid-cols-5 gap-2">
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
    </fieldset>
  );
}
