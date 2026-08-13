import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PriceTag from "@/components/PriceTag";
import AddToCartButton from "@/components/AddToCartButton";
import BackInStockButton from "@/components/BackInStockButton";
import WishlistButton from "@/components/WishlistButton";
import ProductGallery from "@/components/ProductGallery";
import ProductViewTracker from "@/components/ProductViewTracker";
import QuestionsSection from "@/components/QuestionsSection";
import RecentlyViewedSection from "@/components/RecentlyViewedSection";
import ReviewsSection from "@/components/ReviewsSection";
import SubscribeAndSave from "@/components/SubscribeAndSave";
import { DropletIcon, LeafIcon, RulerIcon, StarIcon, SunIcon } from "@/components/icons";
import {
  CARE_DETAIL,
  CARE_LABEL,
  LIGHT_DETAIL,
  LIGHT_LABEL,
  PLANT_TYPE_LABEL,
  WATER_CADENCE,
  WATER_LABEL,
  formatMatureHeight,
} from "@/lib/plants";
import type { PlantDetails, Product } from "@/lib/types";

async function getProduct(slug: string): Promise<Product | null> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
  try {
    const res = await fetch(`${apiUrl}/products/${slug}`, { cache: "no-store" });
    if (res.status === 404) return null;
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

const PET_TYPE_LABEL: Record<string, string> = {
  dog: "Dog",
  cat: "Cat",
  rabbit: "Rabbit",
  bird: "Bird",
  fish: "Fish",
  reptile: "Reptile",
  other: "Other",
};

/** Care rows for a plant. Each is a one-line "what" plus a plain-English "how". */
function PlantCarePanel({ plant }: { plant: PlantDetails }) {
  const height = formatMatureHeight(plant.mature_height_cm);
  const rows = [
    { icon: <SunIcon width={18} height={18} />, label: LIGHT_LABEL[plant.light_needs], detail: LIGHT_DETAIL[plant.light_needs] },
    { icon: <DropletIcon width={18} height={18} />, label: WATER_LABEL[plant.water_needs], detail: WATER_CADENCE[plant.water_needs] },
    { icon: <LeafIcon width={18} height={18} />, label: CARE_LABEL[plant.care_level], detail: CARE_DETAIL[plant.care_level] },
    ...(height
      ? [{ icon: <RulerIcon width={18} height={18} />, label: `Grows to ${height}`, detail: "Mature size in good conditions" }]
      : []),
  ];

  return (
    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-900/40 dark:bg-emerald-950/20">
      <div className="mb-3 flex items-center gap-2">
        <LeafIcon className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
        <span className="text-sm font-bold text-emerald-900 dark:text-emerald-200">Care guide</span>
      </div>
      <ul className="flex flex-col gap-3">
        {rows.map((row) => (
          <li key={row.label} className="flex items-start gap-3">
            <span className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400">{row.icon}</span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-zinc-900 dark:text-zinc-50">{row.label}</span>
              <span className="block text-xs text-zinc-600 dark:text-zinc-400">{row.detail}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 border-t border-emerald-200 pt-3 text-xs text-zinc-600 dark:border-emerald-900/40 dark:text-zinc-400">
        {plant.pot_included ? "Ships in a matching pot, ready to display." : "Pot sold separately."}
      </p>
    </div>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) {
    return { title: "Product not found" };
  }

  const description =
    product.description ||
    `Buy ${product.name}${product.brand ? ` by ${product.brand}` : ""} from Furry Friends.`;

  return {
    title: product.name,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title: product.name,
      description,
      type: "website",
      url: `/products/${product.slug}`,
      images: product.images.length > 0 ? [{ url: product.images[0], alt: product.name }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: product.name,
      description,
      images: product.images.length > 0 ? [product.images[0]] : undefined,
    },
  };
}

/** Product structured data so search engines can show price, stock, and rating. */
function ProductJsonLd({ product }: { product: Product }) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images,
    sku: product.slug,
    ...(product.brand ? { brand: { "@type": "Brand", name: product.brand } } : {}),
    ...(product.category_name ? { category: product.category_name } : {}),
    offers: {
      "@type": "Offer",
      url: `${siteUrl}/products/${product.slug}`,
      priceCurrency: "USD",
      price: product.price,
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
    ...(product.rating_count > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.rating,
            reviewCount: product.rating_count,
          },
        }
      : {}),
  };

  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
  );
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) {
    notFound();
  }

  const isPlant = product.product_kind === "plant";
  const accent = isPlant ? "emerald" : "amber";

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <ProductJsonLd product={product} />
      <ProductViewTracker productId={product.id} />
      <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
        <ProductGallery images={product.images} alt={product.name} accent={accent} />

        <div className="flex flex-col gap-4">
          <div>
            <span
              className={`text-xs font-medium uppercase tracking-wide ${
                isPlant ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600"
              }`}
            >
              {product.brand}
            </span>
            <h1 className="mt-1 text-3xl font-bold text-zinc-900 dark:text-zinc-50">{product.name}</h1>
            {product.plant?.botanical_name && (
              <p className="mt-1 text-sm italic text-zinc-500 dark:text-zinc-400">{product.plant.botanical_name}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400">
            <span className="flex items-center gap-1">
              <StarIcon className="text-amber-500" />
              {product.rating.toFixed(1)} ({product.rating_count} reviews)
            </span>
            <span>·</span>
            <span>{product.category_name}</span>
            {product.plant && (
              <>
                <span>·</span>
                <span>{PLANT_TYPE_LABEL[product.plant.plant_type]}</span>
              </>
            )}
            {product.suitable_pet_types.length > 0 && (
              <>
                <span>·</span>
                <span>{product.suitable_pet_types.map((t) => PET_TYPE_LABEL[t] ?? t).join(", ")}</span>
              </>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <PriceTag
              price={product.price}
              compareAt={product.compare_at_price}
              discountPercent={product.discount_percent}
              accent={accent}
              className="text-2xl font-bold text-zinc-900 dark:text-zinc-50"
            />
            {product.on_sale && (
              <span className="text-sm font-semibold text-red-600 dark:text-red-400">
                You save ${(product.compare_at_price - product.price).toFixed(2)}
              </span>
            )}
          </div>

          <p className="text-zinc-700 dark:text-zinc-300">{product.description}</p>

          {product.plant && <PlantCarePanel plant={product.plant} />}

          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {product.stock > 0 ? `${product.stock} in stock` : "Currently out of stock"}
          </p>

          <div className="mt-2 flex items-center gap-3">
            <AddToCartButton product={product} />
            <WishlistButton productId={product.id} />
          </div>

          {product.stock <= 0 && <BackInStockButton productId={product.id} accent={accent} />}

          <SubscribeAndSave productId={product.id} inStock={product.stock > 0} accent={accent} />
        </div>
      </div>

      <ReviewsSection productId={product.id} />
      <QuestionsSection productId={product.id} accent={accent} />
      <RecentlyViewedSection excludeId={product.id} wrapperClassName="mt-12" />
    </div>
  );
}
