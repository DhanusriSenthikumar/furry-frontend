import type { Metadata } from "next";
import Link from "next/link";
import FacetSidebar, { type FacetGroup } from "@/components/FacetSidebar";
import PriceStockFilter from "@/components/PriceStockFilter";
import ProductCard from "@/components/ProductCard";
import SortSelect from "@/components/SortSelect";
import { LeafIcon, PawIcon } from "@/components/icons";
import {
  CARE_LABEL,
  CARE_OPTIONS,
  LIGHT_LABEL,
  LIGHT_OPTIONS,
  PLANT_TYPE_LABEL,
  PLANT_TYPE_OPTIONS,
  WATER_LABEL,
  WATER_OPTIONS,
} from "@/lib/plants";
import type { Category, Product } from "@/lib/types";

type SearchParams = {
  category_id?: string;
  plant_type?: string;
  light_needs?: string;
  water_needs?: string;
  care_level?: string;
  pot_included?: string;
  q?: string;
  sort?: string;
  brand?: string;
  min_price?: string;
  max_price?: string;
  in_stock?: string;
  min_rating?: string;
  on_sale?: string;
};

/** Rating facet tiers, best first — the shape shoppers expect from a marketplace. */
const RATING_TIERS = [4, 3, 2];

/** Every filter is a plain query param, so results stay linkable and cacheable. */
const FILTER_KEYS = [
  "category_id",
  "plant_type",
  "light_needs",
  "water_needs",
  "care_level",
  "pot_included",
  "q",
  "sort",
  "brand",
  "min_price",
  "max_price",
  "in_stock",
  "min_rating",
  "on_sale",
] as const;

export const metadata: Metadata = {
  title: "Shop plants — indoor, outdoor, herbs & succulents",
  description:
    "Buy indoor plants, outdoor plants, succulents, herbs, seeds, planters, potting mix and plant care essentials. Filter by light, watering, and care level.",
  alternates: { canonical: "/plants" },
};

async function getJson<T>(path: string, fallback: T): Promise<T> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
  try {
    const res = await fetch(`${apiUrl}${path}`, { cache: "no-store" });
    if (!res.ok) return fallback;
    return res.json();
  } catch {
    return fallback;
  }
}

export default async function PlantsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;

  const query = new URLSearchParams();
  for (const key of FILTER_KEYS) {
    const value = params[key];
    if (value) query.set(key, value);
  }
  query.set("product_kind", "plant");
  query.set("page_size", "48");

  const [products, categories, brands, catalogue] = await Promise.all([
    getJson<Product[]>(`/products?${query.toString()}`, []),
    getJson<Category[]>("/categories?kind=plant", []),
    getJson<string[]>("/products/brands?product_kind=plant", []),
    // The unfiltered range, used only for the facet counts and price ceiling.
    // 100 is the API's ceiling — asking for more 422s and leaves every count 0.
    getJson<Product[]>("/products?product_kind=plant&page_size=100", []),
  ]);

  const withParam = (key: string, value?: string) => {
    const next = new URLSearchParams();
    for (const k of FILTER_KEYS) {
      const v = params[k];
      if (v) next.set(k, v);
    }
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    const qs = next.toString();
    return qs ? `/plants?${qs}` : "/plants";
  };

  const withoutParams = (keys: string[]) => {
    const next = new URLSearchParams();
    for (const k of FILTER_KEYS) {
      const v = params[k];
      if (v && !keys.includes(k)) next.set(k, v);
    }
    const qs = next.toString();
    return qs ? `/plants?${qs}` : "/plants";
  };

  /** Facet rows behave as toggles: clicking the active one clears it. */
  const toggleParam = (key: keyof SearchParams, value: string) =>
    withParam(key, params[key] === value ? undefined : value);

  const countBy = (predicate: (product: Product) => boolean) => catalogue.filter(predicate).length;

  const facetGroups: FacetGroup[] = [
    {
      title: "Category",
      options: categories.map((category) => ({
        label: category.name,
        href: toggleParam("category_id", category.id),
        active: params.category_id === category.id,
        count: countBy((p) => p.category_id === category.id),
      })),
    },
    {
      title: "Plant type",
      options: PLANT_TYPE_OPTIONS.map((type) => ({
        label: PLANT_TYPE_LABEL[type],
        href: toggleParam("plant_type", type),
        active: params.plant_type === type,
        count: countBy((p) => p.plant?.plant_type === type),
      })),
    },
    {
      title: "Light",
      options: LIGHT_OPTIONS.map((light) => ({
        label: LIGHT_LABEL[light],
        href: toggleParam("light_needs", light),
        active: params.light_needs === light,
        count: countBy((p) => p.plant?.light_needs === light),
      })),
    },
    {
      title: "Watering",
      options: WATER_OPTIONS.map((water) => ({
        label: WATER_LABEL[water],
        href: toggleParam("water_needs", water),
        active: params.water_needs === water,
        count: countBy((p) => p.plant?.water_needs === water),
      })),
    },
    {
      title: "Care level",
      options: CARE_OPTIONS.map((care) => ({
        label: CARE_LABEL[care],
        href: toggleParam("care_level", care),
        active: params.care_level === care,
        count: countBy((p) => p.plant?.care_level === care),
      })),
    },
    {
      title: "Pot",
      options: [
        {
          label: "Pot included",
          href: toggleParam("pot_included", "true"),
          active: params.pot_included === "true",
          count: countBy((p) => p.plant?.pot_included === true),
        },
      ],
    },
    {
      title: "Grower",
      options: brands.map((brand) => ({
        label: brand,
        href: toggleParam("brand", brand),
        active: params.brand === brand,
        count: countBy((p) => p.brand === brand),
      })),
    },
    {
      title: "Customer rating",
      options: RATING_TIERS.map((tier) => ({
        label: `${tier}★ & up`,
        href: toggleParam("min_rating", String(tier)),
        active: params.min_rating === String(tier),
        count: countBy((p) => p.rating >= tier),
      })),
    },
    {
      title: "Deals",
      options: [
        {
          label: "On sale",
          href: toggleParam("on_sale", "true"),
          active: params.on_sale === "true",
          count: countBy((p) => p.on_sale),
        },
      ],
    },
  ].filter((group) => group.options.length > 0);

  const hasFilters = FILTER_KEYS.some((key) => key !== "sort" && params[key]);
  const priceCeiling = catalogue.length > 0 ? Math.ceil(Math.max(...catalogue.map((p) => p.price))) : undefined;

  /** The "Applied" row — each pill drops just its own filter. */
  const appliedChips = [
    { label: categories.find((c) => c.id === params.category_id)?.name, href: withParam("category_id") },
    {
      label: params.plant_type ? PLANT_TYPE_LABEL[params.plant_type as keyof typeof PLANT_TYPE_LABEL] : undefined,
      href: withParam("plant_type"),
    },
    {
      label: params.light_needs ? LIGHT_LABEL[params.light_needs as keyof typeof LIGHT_LABEL] : undefined,
      href: withParam("light_needs"),
    },
    {
      label: params.water_needs ? WATER_LABEL[params.water_needs as keyof typeof WATER_LABEL] : undefined,
      href: withParam("water_needs"),
    },
    {
      label: params.care_level ? CARE_LABEL[params.care_level as keyof typeof CARE_LABEL] : undefined,
      href: withParam("care_level"),
    },
    { label: params.pot_included ? "Pot included" : undefined, href: withParam("pot_included") },
    { label: params.brand, href: withParam("brand") },
    {
      label:
        params.min_price || params.max_price
          ? `$${params.min_price || "0"}–${params.max_price ? `$${params.max_price}` : "any"}`
          : undefined,
      href: withoutParams(["min_price", "max_price"]),
    },
    { label: params.in_stock ? "In stock only" : undefined, href: withParam("in_stock") },
    { label: params.min_rating ? `${params.min_rating}★ & up` : undefined, href: withParam("min_rating") },
    { label: params.on_sale ? "On sale" : undefined, href: withParam("on_sale") },
    { label: params.q ? `“${params.q}”` : undefined, href: withParam("q") },
  ].filter((chip): chip is { label: string; href: string } => Boolean(chip.label));

  return (
    // Desktop runs this page as a locked shell exactly one viewport tall (less
    // the 64px navbar): nothing here scrolls except the filter rail and the card
    // grid, each with its own scrollbar. Below lg it is an ordinary flowing page.
    <div className="bg-[#F1F4F0] lg:flex lg:h-[calc(100dvh-4rem)] lg:flex-col lg:overflow-hidden dark:bg-zinc-950">
      {/* Range strip — the plant shop's own delivery promise, above its header. */}
      <div className="bg-[#0B2A1D] text-[12px] text-emerald-200/90 lg:shrink-0">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-2 sm:px-6">
          <span>
            Plants ship in moisture-locked boxes · <strong className="text-white">Free delivery over $35</strong>
          </span>
          <span className="hidden sm:inline">14-day plant guarantee · Care guide with every order</span>
        </div>
      </div>

      {/* Store header. Search used to own most of this band; it now lives in the
          navbar, so the row carries identity and result context in one line. */}
      <div className="border-b border-emerald-100 bg-white lg:shrink-0 dark:border-zinc-800 dark:bg-black">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3 sm:px-6">
          <span className="flex shrink-0 items-center gap-2.5">
            <span className="grid h-[30px] w-[30px] place-items-center rounded-[9px] bg-emerald-600 text-white">
              <LeafIcon className="h-4 w-4" />
            </span>
            <h1 className="text-[19px] font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
              Plant shop
            </h1>
          </span>

          <span className="text-[12.5px] text-zinc-500 dark:text-zinc-400">
            Showing <strong className="text-zinc-700 dark:text-zinc-200">{products.length}</strong> of{" "}
            {catalogue.length} plant products
          </span>

          <div className="ml-auto flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="flex items-center gap-2">
              <span className="text-[12.5px] font-bold text-zinc-500 dark:text-zinc-400">Sort by</span>
              <SortSelect value={params.sort ?? ""} basePath="/plants" accent="emerald" variant="inline" />
            </span>

            <Link
              href="/products"
              className="flex shrink-0 items-center gap-1.5 text-[13px] font-semibold text-amber-700 hover:text-amber-800 dark:text-amber-500 dark:hover:text-amber-400"
            >
              <PawIcon className="h-4 w-4" />
              Back to pet supplies
            </Link>
          </div>
        </div>
      </div>

      {/* Category rail */}
      <div className="border-b border-emerald-100 bg-white lg:shrink-0 dark:border-zinc-800 dark:bg-black">
        <div className="mx-auto flex max-w-7xl items-center gap-6 overflow-x-auto px-4 text-[13.5px] font-semibold text-zinc-600 dark:text-zinc-400 sm:px-6">
          <Link
            href={withParam("category_id")}
            className={`flex h-[42px] shrink-0 items-center border-b-[2.5px] transition-colors ${
              params.category_id
                ? "border-transparent hover:text-emerald-700 dark:hover:text-emerald-400"
                : "border-emerald-600 text-emerald-700 dark:text-emerald-400"
            }`}
          >
            All plants
          </Link>
          {categories.map((category) => (
            <Link
              key={category.id}
              href={toggleParam("category_id", category.id)}
              className={`flex h-[42px] shrink-0 items-center border-b-[2.5px] transition-colors ${
                params.category_id === category.id
                  ? "border-emerald-600 text-emerald-700 dark:text-emerald-400"
                  : "border-transparent hover:text-emerald-700 dark:hover:text-emerald-400"
              }`}
            >
              {category.name}
            </Link>
          ))}
        </div>
      </div>

      {/* Results — the only region of the shell that is allowed to scroll. */}
      <div className="mx-auto w-full max-w-7xl px-4 pb-12 pt-5 sm:px-6 lg:min-h-0 lg:flex-1 lg:pb-5">
        <div className="flex flex-col gap-5 lg:h-full lg:flex-row lg:items-stretch lg:gap-6">
          <aside className="lg:h-full lg:w-[262px] lg:min-h-0 lg:shrink-0">
            <FacetSidebar groups={facetGroups} clearHref="/plants" hasFilters={hasFilters} accent="emerald">
              <PriceStockFilter
                initialMin={params.min_price ?? ""}
                initialMax={params.max_price ?? ""}
                initialInStock={params.in_stock === "true"}
                basePath="/plants"
                accent="emerald"
                sliderMax={priceCeiling}
              />
            </FacetSidebar>
          </aside>

          <div className="flex min-w-0 flex-1 flex-col gap-3.5 lg:h-full lg:min-h-0 lg:overflow-hidden">
            {/* Applied filters — fixed above the grid's scroll area. */}
            {appliedChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
                <span className="text-[12px] font-extrabold uppercase tracking-[0.08em] text-zinc-500 dark:text-zinc-400">
                  Applied
                </span>
                {appliedChips.map((chip) => (
                  <Link
                    key={chip.label}
                    href={chip.href}
                    className="flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[12.5px] font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-950/70"
                  >
                    {chip.label}
                    <span aria-hidden>✕</span>
                    <span className="sr-only">Remove filter</span>
                  </Link>
                ))}
              </div>
            )}

            {/* The card grid — its own scroll region, independent of the filters. */}
            <div className="scrollbar-slim lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:overscroll-contain lg:pr-1">
              {products.length === 0 ? (
                <div className="rounded-xl border border-dashed border-zinc-300 bg-white py-20 text-center dark:border-zinc-700 dark:bg-zinc-900">
                  {/* Two different situations that used to share one message:
                      a search that excluded everything, and a shelf that is
                      genuinely empty. Only the first one is the shopper's to fix. */}
                  <p className="text-sm font-medium text-zinc-600 dark:text-zinc-300">
                    {hasFilters ? "No plants match your filters" : "No plants to show just yet"}
                  </p>
                  <p className="mx-auto mt-1 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
                    {hasFilters
                      ? "Try widening your search — fewer filters, or a broader price range."
                      : "We're busy restocking the greenhouse. Check back shortly."}
                  </p>
                  {hasFilters && (
                    <Link
                      href="/plants"
                      className="mt-4 inline-block rounded-full bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                    >
                      Clear filters
                    </Link>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 xl:grid-cols-4">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
