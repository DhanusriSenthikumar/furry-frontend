"use client";

import { useState } from "react";
import Link from "next/link";
import { ACCENTS, type Accent } from "@/lib/accents";

export type FacetOption = {
  label: string;
  /** Where clicking goes — applying the facet, or clearing it when already active. */
  href: string;
  active: boolean;
  /** How many products in the range carry this value. */
  count?: number;
};

export type FacetGroup = {
  title: string;
  options: FacetOption[];
};

/**
 * The marketplace filter panel: a typeable filter-finder over a stack of facet
 * groups. Every option is a plain link so results stay linkable and cacheable —
 * the only client state here is the text that narrows the option list.
 */
export default function FacetSidebar({
  groups,
  clearHref,
  hasFilters,
  accent = "emerald",
  children,
}: {
  groups: FacetGroup[];
  clearHref: string;
  hasFilters: boolean;
  accent?: Accent;
  /** Extra controls rendered as a final group — the price and stock filters. */
  children?: React.ReactNode;
}) {
  const [needle, setNeedle] = useState("");
  const theme = ACCENTS[accent];
  const term = needle.trim().toLowerCase();

  const visible = groups
    .map((group) => {
      // A group whose own title matches keeps all of its options, so typing
      // "light" shows the whole Light group rather than nothing.
      if (!term || group.title.toLowerCase().includes(term)) return group;
      return { ...group, options: group.options.filter((o) => o.label.toLowerCase().includes(term)) };
    })
    .filter((group) => group.options.length > 0);

  return (
    <div className="flex flex-col gap-1 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-[15px] font-extrabold text-zinc-900 dark:text-zinc-50">Filters</span>
        {hasFilters && (
          <Link href={clearHref} className={`text-xs font-bold hover:underline ${theme.text}`}>
            Clear all
          </Link>
        )}
      </div>

      <input
        type="search"
        value={needle}
        onChange={(e) => setNeedle(e.target.value)}
        placeholder="Search in filters…"
        aria-label="Search in filters"
        className={`mb-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-2 text-[12.5px] text-zinc-900 outline-none placeholder:text-zinc-400 focus:ring-2 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 ${theme.focus}`}
      />

      {visible.map((group) => (
        <div key={group.title} className="flex flex-col gap-0.5 border-t border-zinc-100 pt-3 pb-1 dark:border-zinc-800">
          <div className="mb-1.5 text-[11px] font-extrabold uppercase tracking-[0.1em] text-zinc-500 dark:text-zinc-400">
            {group.title}
          </div>
          {group.options.map((option) => (
            <Link
              key={option.label}
              href={option.href}
              aria-pressed={option.active}
              className="flex items-center gap-2.5 py-1 text-[13px] text-zinc-800 transition-colors hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-zinc-50"
            >
              <span
                aria-hidden
                className={`grid h-4 w-4 shrink-0 place-items-center rounded-[4px] border-[1.5px] text-[10px] leading-none ${
                  option.active ? theme.checked : "border-zinc-300 bg-white dark:border-zinc-600 dark:bg-zinc-900"
                }`}
              >
                {option.active ? "✓" : ""}
              </span>
              <span className="flex-1">{option.label}</span>
              {option.count !== undefined && (
                <span className="text-[11.5px] text-zinc-400 dark:text-zinc-500">{option.count}</span>
              )}
            </Link>
          ))}
        </div>
      ))}

      {children && (
        <div className="border-t border-zinc-100 pt-3 dark:border-zinc-800">{children}</div>
      )}
    </div>
  );
}
