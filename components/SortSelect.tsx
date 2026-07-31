"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { ACCENTS, type Accent } from "@/lib/accents";

export const SORT_OPTIONS = [
  { value: "", label: "Relevance" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "rating", label: "Highest rated" },
  { value: "discount", label: "Biggest saving" },
  { value: "newest", label: "Newest" },
];

/**
 * `pill` is the standalone rounded control on the pet shop toolbar; `inline`
 * is the squared select that sits beside a "Sort by" label in the results bar.
 */
export type SortVariant = "pill" | "inline";

export default function SortSelect({
  value,
  basePath = "/products",
  accent = "amber",
  variant = "pill",
}: {
  value: string;
  basePath?: string;
  accent?: Accent;
  variant?: SortVariant;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const theme = ACCENTS[accent];

  function updateSort(next: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (next) {
      params.set("sort", next);
    } else {
      params.delete("sort");
    }
    const qs = params.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  }

  const inline = variant === "inline";

  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => updateSort(e.target.value)}
        aria-label="Sort results"
        className={`w-full cursor-pointer appearance-none border bg-white pr-10 text-sm font-semibold text-zinc-800 transition-colors focus:outline-none focus:ring-2 dark:bg-zinc-900 dark:text-zinc-100 ${theme.focus} ${
          inline
            ? "rounded-lg border-zinc-200 py-2 pl-3 dark:border-zinc-800"
            : "rounded-full border-zinc-300 py-2.5 pl-4 font-medium shadow-sm hover:border-zinc-400 dark:border-zinc-700"
        }`}
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {inline ? option.label : `Sort: ${option.label}`}
          </option>
        ))}
      </select>
      <svg
        viewBox="0 0 24 24"
        width="16"
        height="16"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400"
      >
        <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
