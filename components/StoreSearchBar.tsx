"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { ACCENTS, type Accent } from "@/lib/accents";
import type { ProductKind, ProductSuggestion } from "@/lib/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

/**
 * `pill` is the compact toolbar control used on the pet shop; `bar` is the
 * marketplace-width search block that anchors the plant range header.
 */
export type SearchVariant = "pill" | "bar";

export type SearchScope = { value: string; label: string };

function SearchIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth={2} {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.2-3.2" strokeLinecap="round" />
    </svg>
  );
}

export default function StoreSearchBar({
  initialQuery,
  basePath = "/products",
  accent = "amber",
  productKind,
  placeholder = "Search products…",
  variant = "pill",
  scopes,
  scopeParam = "category_id",
  scopeAllLabel = "All products",
  activeScope = "",
  scopeMode = "param",
  onNavigate,
}: {
  initialQuery: string;
  /** Which storefront the control belongs to — /products or /plants. */
  basePath?: string;
  accent?: Accent;
  /** Scopes the typeahead to one catalogue line; omit to search everything. */
  productKind?: ProductKind;
  placeholder?: string;
  variant?: SearchVariant;
  /** `bar` only — the scope dropdown that sits inside the search block. */
  scopes?: SearchScope[];
  scopeParam?: string;
  scopeAllLabel?: string;
  activeScope?: string;
  /**
   * How the scope dropdown behaves. `param` narrows the current results page by
   * setting a query param on it — what a storefront header wants. `path` treats
   * each scope value as a destination and only decides where submitting lands,
   * which is what the global navbar needs: it is not sitting on a results page,
   * so it has no params to preserve and nothing to re-filter.
   */
  scopeMode?: "param" | "path";
  /** Fired after any navigation, so a host can dismiss itself. */
  onNavigate?: () => void;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(initialQuery);
  const [pathScope, setPathScope] = useState(activeScope);
  const [suggestions, setSuggestions] = useState<ProductSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(-1);
  const boxRef = useRef<HTMLDivElement>(null);
  const theme = ACCENTS[accent];

  // Debounced typeahead. In-flight requests are aborted so a fast typist never
  // sees an older response overwrite a newer one.
  useEffect(() => {
    const term = query.trim();
    // Short terms simply aren't fetched; the stale list is filtered out below
    // rather than cleared here, which would be a setState inside the effect body.
    if (term.length < 2) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const kindParam = productKind ? `&product_kind=${productKind}` : "";
        const res = await fetch(`${API_URL}/products/suggest?q=${encodeURIComponent(term)}${kindParam}`, {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!res.ok) return;
        setSuggestions(await res.json());
        setHighlighted(-1);
      } catch {
        // aborted or offline — leave the previous suggestions alone
      }
    }, 200);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, productKind]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function updateParam(key: string, value: string) {
    const next = new URLSearchParams(searchParams.toString());
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    const qs = next.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
    onNavigate?.();
  }

  function submitSearch() {
    setOpen(false);
    const term = query.trim();
    if (scopeMode === "path") {
      const target = pathScope || basePath;
      router.push(term ? `${target}?q=${encodeURIComponent(term)}` : target);
      onNavigate?.();
      return;
    }
    updateParam("q", term);
  }

  function goToProduct(slug: string) {
    setOpen(false);
    router.push(`/products/${slug}`);
    onNavigate?.();
  }

  // Only ever show results that match what's currently typed.
  const visible = query.trim().length < 2 ? [] : suggestions;
  const showSuggestions = open && visible.length > 0;

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!open || visible.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlighted((i) => (i + 1) % visible.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlighted((i) => (i <= 0 ? visible.length - 1 : i - 1));
    } else if (e.key === "Enter" && highlighted >= 0) {
      e.preventDefault();
      goToProduct(visible[highlighted].slug);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  const suggestionList = showSuggestions && (
    <ul
      id="product-suggestions"
      role="listbox"
      className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-lg dark:border-zinc-700 dark:bg-zinc-900"
    >
      {visible.map((suggestion, index) => (
        <li key={suggestion.slug} role="option" aria-selected={index === highlighted}>
          <button
            type="button"
            onMouseEnter={() => setHighlighted(index)}
            onClick={() => goToProduct(suggestion.slug)}
            className={`flex w-full items-center gap-3 px-3 py-2 text-left transition-colors ${
              index === highlighted ? theme.highlight : ""
            }`}
          >
            {suggestion.image && (
              <Image
                src={suggestion.image}
                alt=""
                width={32}
                height={32}
                className="h-8 w-8 shrink-0 rounded-md object-cover"
              />
            )}
            <span className="min-w-0 flex-1 truncate text-sm text-zinc-800 dark:text-zinc-100">{suggestion.name}</span>
            <span className="shrink-0 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              ${suggestion.price.toFixed(2)}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );

  const inputProps = {
    type: "search" as const,
    value: query,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      setQuery(e.target.value);
      setOpen(true);
    },
    onFocus: () => setOpen(true),
    onKeyDown: handleKeyDown,
    role: "combobox" as const,
    "aria-expanded": showSuggestions,
    "aria-controls": "product-suggestions",
    "aria-autocomplete": "list" as const,
    placeholder,
  };

  if (variant === "bar") {
    return (
      <div ref={boxRef} className="relative w-full min-w-0 flex-1 lg:max-w-3xl">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitSearch();
          }}
          className="flex items-stretch overflow-hidden rounded-[10px] border-[1.5px] border-zinc-900 bg-white dark:border-zinc-100 dark:bg-zinc-900"
        >
          {scopes && scopes.length > 0 && (
            <select
              value={scopeMode === "path" ? pathScope : activeScope}
              onChange={(e) =>
                scopeMode === "path" ? setPathScope(e.target.value) : updateParam(scopeParam, e.target.value)
              }
              aria-label="Search within"
              className="hidden shrink-0 cursor-pointer border-0 bg-zinc-100 px-3 text-[13px] font-semibold text-zinc-600 outline-none dark:bg-zinc-800 dark:text-zinc-300 sm:block"
            >
              <option value="">{scopeAllLabel}</option>
              {scopes.map((scope) => (
                <option key={scope.value} value={scope.value}>
                  {scope.label}
                </option>
              ))}
            </select>
          )}
          <input
            {...inputProps}
            className="min-w-0 flex-1 border-0 bg-transparent px-3.5 py-2.5 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-zinc-50 sm:px-4"
          />
          <button
            type="submit"
            className={`shrink-0 px-4 text-sm font-bold transition-colors sm:px-6 ${theme.button}`}
          >
            <span className="hidden sm:inline">Search</span>
            <SearchIcon className="sm:hidden" />
          </button>
        </form>
        {suggestionList}
      </div>
    );
  }

  return (
    <div ref={boxRef} className="relative flex-1 sm:w-72 sm:flex-none">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitSearch();
        }}
      >
        <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
        <input
          {...inputProps}
          className={`w-full rounded-full border border-zinc-300 bg-white py-2.5 pl-10 pr-4 text-sm text-zinc-900 shadow-sm transition-colors placeholder:text-zinc-400 focus:outline-none focus:ring-2 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 ${theme.focus}`}
        />
      </form>
      {suggestionList}
    </div>
  );
}
