"use client";

import { useState } from "react";
import StoreSearchBar from "@/components/StoreSearchBar";
import { CloseIcon, SearchIcon } from "@/components/icons";

/**
 * Store-wide search from the navbar.
 *
 * Search used to live in each catalogue page's own header band, which meant it
 * only existed on two routes and cost a full row of vertical space on both.
 * It now belongs to the chrome: the icon expands the same marketplace search
 * block over the bar, reachable from every page. The scope dropdown picks which
 * catalogue the search lands in rather than filtering a results page, since the
 * navbar is not sitting on one.
 */
const SCOPES = [{ value: "/plants", label: "Plants" }];

export default function NavbarSearch({ className = "" }: { className?: string }) {
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} aria-label="Search the store" className={className}>
        <SearchIcon className="h-5 w-5" />
      </button>
    );
  }

  return (
    <div
      role="search"
      // Laid over the whole bar rather than squeezed between the icons, so the
      // field keeps its full width without the logo and actions reflowing.
      className="absolute inset-x-0 top-0 z-10 flex h-16 items-center gap-2 bg-white px-4 sm:px-6 dark:bg-zinc-950"
      onKeyDown={(event) => event.key === "Escape" && setOpen(false)}
    >
      <StoreSearchBar
        initialQuery=""
        basePath="/products"
        accent="amber"
        placeholder="Search food, treats, toys, plants…"
        variant="bar"
        scopes={SCOPES}
        scopeAllLabel="Pet supplies"
        scopeMode="path"
        onNavigate={() => setOpen(false)}
      />
      <button
        type="button"
        onClick={() => setOpen(false)}
        aria-label="Close search"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-white"
      >
        <CloseIcon />
      </button>
    </div>
  );
}
