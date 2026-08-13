import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import CategoryTile from "@/components/CategoryTile";
import RecentlyViewedSection from "@/components/RecentlyViewedSection";
import RecommendedSection from "@/components/RecommendedSection";
import {
  BathIcon,
  BoneIcon,
  BowlIcon,
  DropletIcon,
  LeafIcon,
  PawIcon,
  PottedPlantIcon,
  SeedlingIcon,
  ShovelIcon,
  SunIcon,
  TagIcon,
  ToyIcon,
} from "@/components/icons";
import type { Category, Product } from "@/lib/types";

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  food: <BowlIcon />,
  treats: <BoneIcon />,
  grooming: <BathIcon />,
  toys: <ToyIcon />,
  accessories: <TagIcon />,
  "indoor-plants": <PottedPlantIcon />,
  "outdoor-plants": <SunIcon />,
  "succulents-cacti": <DropletIcon />,
  "herbs-edibles": <LeafIcon width={40} height={40} />,
  "seeds-bulbs": <SeedlingIcon />,
  "planters-pots": <PottedPlantIcon />,
  "soil-plant-care": <ShovelIcon />,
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

export default async function Home() {
  const [products, categories, plants, plantCategories] = await Promise.all([
    getJson<Product[]>("/products?product_kind=pet&sort=rating&page_size=8", []),
    getJson<Category[]>("/categories?kind=pet", []),
    getJson<Product[]>("/products?product_kind=plant&sort=rating&page_size=8", []),
    getJson<Category[]>("/categories?kind=plant", []),
  ]);

  return (
    <div className="flex flex-col">
      <section className="relative overflow-hidden bg-gradient-to-b from-amber-50 via-amber-50/40 to-white px-4 py-20 dark:from-zinc-900 dark:via-zinc-950 dark:to-black sm:px-6">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-amber-200/40 blur-3xl dark:bg-amber-900/20"
        />
        <div className="relative mx-auto flex max-w-6xl flex-col items-start gap-5">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-white/70 px-3 py-1 text-xs font-semibold text-amber-700 shadow-sm backdrop-blur dark:border-amber-900/40 dark:bg-black/40 dark:text-amber-400">
            <PawIcon className="h-3.5 w-3.5" />
            Trusted by pet parents and plant people
          </span>
          <h1 className="max-w-2xl text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-6xl">
            Everything your pet needs to{" "}
            <span className="bg-gradient-to-r from-amber-600 to-orange-500 bg-clip-text text-transparent">
              look and feel great.
            </span>
          </h1>
          <p className="max-w-xl text-lg text-zinc-600 dark:text-zinc-400">
            Food, treats, grooming, toys, and accessories for dogs, cats, and every other member of the family — plus a
            full range of plants to green up the home they share with you.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <Link
              href="/products"
              className="rounded-full bg-amber-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-amber-700"
            >
              Shop pet supplies
            </Link>
            <Link
              href="/plants"
              className="flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700"
            >
              <LeafIcon className="h-4 w-4" />
              Shop plants
            </Link>
            <Link
              href="/pets/new"
              className="rounded-full border border-zinc-300 bg-white/60 px-6 py-3 text-sm font-semibold text-zinc-800 backdrop-blur transition-colors hover:bg-white dark:border-zinc-700 dark:bg-zinc-900/60 dark:text-zinc-100 dark:hover:bg-zinc-900"
            >
              Get personalized picks
            </Link>
          </div>
          <div className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-sm text-zinc-600 dark:text-zinc-400">
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" /> Free shipping over $49
            </span>
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" /> Vet-recommended brands
            </span>
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" /> Easy 30-day returns
            </span>
          </div>
        </div>
      </section>

      <RecommendedSection />

      <RecentlyViewedSection title="Pick up where you left off" />

      {categories.length > 0 && (
        <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
          <h2 className="mb-6 text-2xl font-bold text-zinc-900 dark:text-zinc-50">Shop pet supplies by category</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <CategoryTile
                key={category.id}
                href={`/products?category_id=${category.id}`}
                title={category.name}
                description={category.description}
                icon={CATEGORY_ICONS[category.slug] ?? <BowlIcon />}
              />
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Top rated pet products</h2>
          <Link href="/products" className="text-sm font-semibold text-amber-700 hover:underline dark:text-amber-400">
            View all →
          </Link>
        </div>
        {products.length === 0 ? (
          /* Whatever the cause — an empty catalogue or an API that didn't
             answer — a shopper can only do one thing about it, so the copy
             offers that rather than describing the fault. */
          <div className="rounded-2xl border border-dashed border-zinc-300 py-16 text-center dark:border-zinc-700">
            <p className="text-base font-semibold text-zinc-900 dark:text-zinc-50">Nothing to show just yet</p>
            <p className="mx-auto mt-1.5 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
              We&apos;re busy restocking the shelves. Check back shortly, or browse the full range.
            </p>
            <Link
              href="/products"
              className="mt-5 inline-block rounded-full bg-amber-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-amber-700"
            >
              Browse the shop
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Plant range — given its own tinted band so it reads as a second storefront. */}
      {(plants.length > 0 || plantCategories.length > 0) && (
        <section className="border-y border-emerald-100 bg-emerald-50/40 py-12 dark:border-emerald-900/30 dark:bg-emerald-950/20">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
                  <LeafIcon className="h-3.5 w-3.5" />
                  Flora &amp; Fauna
                </span>
                <h2 className="mt-1 text-2xl font-bold text-zinc-900 dark:text-zinc-50">Plants for your space</h2>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                  Indoor foliage, sun-loving outdoor blooms, kitchen herbs, and everything to keep them growing.
                </p>
              </div>
              <Link
                href="/plants"
                className="text-sm font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
              >
                Shop all plants →
              </Link>
            </div>

            {plantCategories.length > 0 && (
              <div className="mb-8 flex flex-wrap gap-2">
                {plantCategories.map((category) => (
                  <Link
                    key={category.id}
                    href={`/plants?category_id=${category.id}`}
                    className="rounded-full border border-emerald-200 bg-white px-4 py-2 text-sm font-medium text-emerald-800 transition-colors hover:border-emerald-400 hover:bg-emerald-100 dark:border-emerald-900/40 dark:bg-zinc-900 dark:text-emerald-300 dark:hover:bg-emerald-950/40"
                  >
                    {category.name}
                  </Link>
                ))}
              </div>
            )}

            {plants.length > 0 && (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {plants.map((plant) => (
                  <ProductCard key={plant.id} product={plant} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
