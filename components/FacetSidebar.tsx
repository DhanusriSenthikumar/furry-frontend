"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDownIcon } from "@/components/icons";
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

/** Groups past this point start collapsed — the long tail is browsable, not in the way. */
const OPEN_BY_DEFAULT = 4;
/** Options shown before a group folds the rest behind "show more". */
const VISIBLE_PER_GROUP = 5;
/** Below this many options the finder costs more room than it saves. */
const SEARCHABLE_FROM = 14;

/**
 * The marketplace filter panel. Every option is a plain link so results stay
 * linkable and cacheable — the only client state here is presentational: what
 * is collapsed, what is expanded, and the text narrowing the option list.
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
  const [openOverride, setOpenOverride] = useState<Record<string, boolean>>({});
  const [showAll, setShowAll] = useState<Record<string, boolean>>({});

  const theme = ACCENTS[accent];
  const term = needle.trim().toLowerCase();

  // An option matching nothing in the range is a dead end. Hiding those is the
  // single biggest thing that shortens this panel — but never hide the filter
  // that is currently applied, or there'd be no way to switch it off here.
  const pruned = groups
    .map((group) => ({
      ...group,
      options: group.options.filter((o) => o.active || o.count === undefined || o.count > 0),
    }))
    .filter((group) => group.options.length > 0);

  const visible = pruned
    .map((group) => {
      // A group whose own title matches keeps all of its options, so typing
      // "light" shows the whole Light group rather than nothing.
      if (!term || group.title.toLowerCase().includes(term)) return group;
      return { ...group, options: group.options.filter((o) => o.label.toLowerCase().includes(term)) };
    })
    .filter((group) => group.options.length > 0);

  const activeCount = pruned.reduce((n, g) => n + g.options.filter((o) => o.active).length, 0);
  const searchable = pruned.reduce((n, g) => n + g.options.length, 0) >= SEARCHABLE_FROM;

  const isOpen = (group: FacetGroup, index: number) => {
    if (term) return true; // searching reveals everything it matched
    const hasActive = group.options.some((o) => o.active);
    return openOverride[group.title] ?? (index < OPEN_BY_DEFAULT || hasActive);
  };

  return (
    // On desktop this is a fixed panel: the title row and the finder stay put
    // while only the facet list scrolls, and the rounded border stays intact
    // because the scroll container is nested inside it rather than being it.
    <div className="flex flex-col rounded-xl border border-zinc-200 bg-white lg:h-full lg:overflow-hidden dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-center justify-between gap-2 px-4 py-3.5 lg:shrink-0">
        <span className="flex items-center gap-2 text-[15px] font-extrabold text-zinc-900 dark:text-zinc-50">
          Filters
          {activeCount > 0 && (
            <span
              className={`grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[11px] font-bold text-white ${theme.badge}`}
            >
              {activeCount}
            </span>
          )}
        </span>
        {hasFilters && (
          <Link href={clearHref} className={`text-xs font-bold hover:underline ${theme.text}`}>
            Clear all
          </Link>
        )}
      </div>

      {searchable && (
        <div className="px-4 pb-3 lg:shrink-0">
          <input
            type="search"
            value={needle}
            onChange={(e) => setNeedle(e.target.value)}
            placeholder="Search filters…"
            aria-label="Search filters"
            className={`w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-2 text-[12.5px] text-zinc-900 outline-none placeholder:text-zinc-400 focus:ring-2 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 ${theme.focus}`}
          />
        </div>
      )}

      <div className="scrollbar-slim flex flex-col lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:overscroll-contain">
        {visible.map((group, index) => {
          const open = isOpen(group, index);
          const expanded = showAll[group.title] || Boolean(term);
          const shown = expanded ? group.options : group.options.slice(0, VISIBLE_PER_GROUP);
          const hidden = group.options.length - shown.length;
  
          return (
            <div key={group.title} className="border-t border-zinc-100 dark:border-zinc-800">
              <button
                type="button"
                onClick={() => setOpenOverride((prev) => ({ ...prev, [group.title]: !open }))}
                aria-expanded={open}
                className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left"
              >
                <span className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-zinc-500 dark:text-zinc-400">
                  {group.title}
                </span>
                <ChevronDownIcon
                  className={`h-3.5 w-3.5 shrink-0 text-zinc-400 transition-transform ${open ? "" : "-rotate-90"}`}
                />
              </button>
  
              {open && (
                <div className="flex flex-col gap-0.5 px-4 pb-3">
                  {shown.map((option) => (
                    <Link
                      key={option.label}
                      href={option.href}
                      aria-pressed={option.active}
                      className="flex items-center gap-2.5 py-1 text-[13px] text-zinc-800 transition-colors hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-zinc-50"
                    >
                      <span
                        aria-hidden
                        className={`grid h-4 w-4 shrink-0 place-items-center rounded-[4px] border-[1.5px] text-[10px] leading-none ${
                          option.active
                            ? theme.checked
                            : "border-zinc-300 bg-white dark:border-zinc-600 dark:bg-zinc-900"
                        }`}
                      >
                        {option.active ? "✓" : ""}
                      </span>
                      <span className="flex-1 truncate">{option.label}</span>
                      {option.count !== undefined && (
                        <span className="text-[11.5px] tabular-nums text-zinc-400 dark:text-zinc-500">
                          {option.count}
                        </span>
                      )}
                    </Link>
                  ))}
  
                  {hidden > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowAll((prev) => ({ ...prev, [group.title]: true }))}
                      className={`mt-1 w-fit text-[12px] font-bold hover:underline ${theme.text}`}
                    >
                      Show {hidden} more
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {children && <div className="border-t border-zinc-100 px-4 py-3.5 dark:border-zinc-800">{children}</div>}
      </div>
    </div>
  );
}
