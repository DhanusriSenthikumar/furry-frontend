"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ACCENTS, type Accent } from "@/lib/accents";

/** Price range + in-stock toggle. Both write to the URL so results stay shareable. */
export default function PriceStockFilter({
  initialMin,
  initialMax,
  initialInStock,
  basePath = "/products",
  accent = "amber",
  sliderMax,
}: {
  initialMin: string;
  initialMax: string;
  initialInStock: boolean;
  /** Which storefront the filters belong to — /products or /plants. */
  basePath?: string;
  accent?: Accent;
  /** Top of the catalogue's price range. Supplying it adds an "up to" slider. */
  sliderMax?: number;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [min, setMin] = useState(initialMin);
  const [max, setMax] = useState(initialMax);
  const theme = ACCENTS[accent];

  function push(changes: Record<string, string>) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }
    }
    const qs = next.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  }

  function applyPrice(e: React.FormEvent) {
    e.preventDefault();
    // Swap reversed bounds rather than returning nothing.
    const lo = min && max && Number(min) > Number(max) ? max : min;
    const hi = min && max && Number(min) > Number(max) ? min : max;
    setMin(lo);
    setMax(hi);
    push({ min_price: lo, max_price: hi });
  }

  const inputClass = `w-full min-w-0 rounded-lg border border-zinc-300 px-2.5 py-1.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 ${theme.focus}`;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-zinc-400 dark:text-zinc-500">Price</h3>
        {sliderMax !== undefined && sliderMax > 0 && (
          <div className="mb-3">
            <p className="mb-1.5 text-[13px] text-zinc-600 dark:text-zinc-300">
              Up to <strong className="text-zinc-900 dark:text-zinc-50">${max || sliderMax}</strong>
            </p>
            <input
              type="range"
              min={0}
              max={sliderMax}
              step={1}
              value={max || sliderMax}
              aria-label="Maximum price"
              onChange={(e) => setMax(e.target.value)}
              // Committed on release so dragging doesn't fire a navigation per pixel.
              onMouseUp={(e) => push({ max_price: (e.target as HTMLInputElement).value })}
              onTouchEnd={(e) => push({ max_price: (e.target as HTMLInputElement).value })}
              onKeyUp={(e) => push({ max_price: (e.target as HTMLInputElement).value })}
              className={`w-full ${theme.checkbox}`}
            />
          </div>
        )}
        <form onSubmit={applyPrice} className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={0}
              step="0.01"
              inputMode="decimal"
              value={min}
              onChange={(e) => setMin(e.target.value)}
              placeholder="Min"
              aria-label="Minimum price"
              className={inputClass}
            />
            <span className="text-zinc-400">–</span>
            <input
              type="number"
              min={0}
              step="0.01"
              inputMode="decimal"
              value={max}
              onChange={(e) => setMax(e.target.value)}
              placeholder="Max"
              aria-label="Maximum price"
              className={inputClass}
            />
          </div>
          <button
            type="submit"
            className={`w-fit rounded-full border border-zinc-300 px-3 py-1.5 text-xs font-semibold text-zinc-700 transition-colors dark:border-zinc-700 dark:text-zinc-300 ${theme.outlineHover}`}
          >
            Apply
          </button>
        </form>
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
        <input
          type="checkbox"
          checked={initialInStock}
          onChange={(e) => push({ in_stock: e.target.checked ? "true" : "" })}
          className={`h-4 w-4 rounded border-zinc-300 dark:border-zinc-600 ${theme.checkbox}`}
        />
        In stock only
      </label>
    </div>
  );
}
