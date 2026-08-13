import Image from "next/image";
import Link from "next/link";
import AddToCartButton from "@/components/AddToCartButton";
import PriceTag from "@/components/PriceTag";
import WishlistButton from "@/components/WishlistButton";
import { LeafIcon } from "@/components/icons";
import { CARE_LABEL, LIGHT_LABEL, WATER_LABEL } from "@/lib/plants";
import type { Product } from "@/lib/types";

export default function ProductCard({ product }: { product: Product }) {
  const isPlant = product.product_kind === "plant";
  const image =
    product.images[0] ?? `https://placehold.co/600x600.png?text=${isPlant ? "Plant" : "Pet+Product"}`;
  const outOfStock = product.stock <= 0;
  const lowStock = !outOfStock && product.stock <= 5;
  // Cards appear in mixed grids (home, wishlist, search), so plants carry their
  // own accent and a care hint rather than relying on the page they sit on.
  const accent = isPlant ? "emerald" : "amber";
  const accentText = isPlant ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600";
  const hoverAccent = isPlant
    ? "hover:border-emerald-200 hover:shadow-emerald-900/10 dark:hover:border-emerald-900/40"
    : "hover:border-amber-200 hover:shadow-amber-900/10 dark:hover:border-amber-900/40";
  const imageBg = isPlant
    ? "from-emerald-100 to-emerald-50 dark:from-zinc-800 dark:to-zinc-900"
    : "from-amber-100 to-amber-50 dark:from-zinc-800 dark:to-zinc-900";
  const ratingBadge = isPlant ? "bg-emerald-600" : "bg-amber-600";
  const badgeChrome = isPlant
    ? "bg-emerald-950/85 text-emerald-100"
    : "bg-amber-950/85 text-amber-100";

  // Plants lead with their care profile; pet products with who they're for.
  const meta = product.plant
    ? [
        LIGHT_LABEL[product.plant.light_needs],
        WATER_LABEL[product.plant.water_needs],
        CARE_LABEL[product.plant.care_level],
      ].join(" · ")
    : product.suitable_pet_types.length > 0
      ? `For ${product.suitable_pet_types.join(", ")}`
      : "";

  return (
    <article
      // `isolate` keeps the wishlist/cart z-10s scoped to this card. Without it
      // they share the root stacking context with the sticky header and, being
      // later in the DOM, scroll straight over it.
      className={`group relative isolate flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-900 ${hoverAccent}`}
    >
      <div className={`relative aspect-square w-full overflow-hidden bg-gradient-to-br ${imageBg}`}>
        <Image
          src={image}
          alt={product.name}
          fill
          sizes="(min-width: 1280px) 20vw, (min-width: 640px) 33vw, 50vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />

        {/* Category badge — leaf-marked for plants so mixed grids stay readable */}
        <span
          className={`absolute left-2.5 top-2.5 flex items-center gap-1 rounded-md px-2 py-1 text-[10.5px] font-extrabold uppercase tracking-wider backdrop-blur ${badgeChrome}`}
        >
          {isPlant && <LeafIcon className="h-3 w-3" />}
          {product.category_name}
        </span>

        {/* Save toggle sits above the card-wide link */}
        <WishlistButton productId={product.id} variant="icon" className="absolute right-2 top-2 z-10" />

        {/* Sale flash — sits under the category badge so both stay readable */}
        {product.on_sale && (
          <span className="absolute left-2.5 top-9 rounded-md bg-red-600 px-2 py-1 text-[10.5px] font-extrabold uppercase tracking-wider text-white shadow-sm">
            Save {product.discount_percent}%
          </span>
        )}

        {/* Stock badges */}
        {outOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/60 backdrop-blur-[1px] dark:bg-black/50">
            <span className="rounded-full bg-zinc-900 px-3 py-1 text-xs font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900">
              Out of stock
            </span>
          </div>
        )}
        {lowStock && (
          <span
            className={`absolute bottom-2.5 left-2.5 rounded-full px-2.5 py-1 text-[10px] font-semibold text-white shadow-sm ${
              isPlant ? "bg-emerald-600" : "bg-amber-600"
            }`}
          >
            Only {product.stock} left
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3.5">
        <span className={`text-[10.5px] font-extrabold uppercase tracking-[0.09em] ${accentText}`}>
          {product.brand}
        </span>

        <Link
          href={`/products/${product.slug}`}
          // The pseudo-element stretches the link across the whole card while
          // leaving the wishlist and cart buttons clickable above it.
          className={`text-sm font-semibold leading-snug text-zinc-900 transition-colors after:absolute after:inset-0 dark:text-zinc-50 ${
            isPlant
              ? "group-hover:text-emerald-700 dark:group-hover:text-emerald-400"
              : "group-hover:text-amber-700 dark:group-hover:text-amber-400"
          }`}
        >
          <span className="line-clamp-2">{product.name}</span>
        </Link>

        {meta && <p className="text-[11.5px] text-zinc-500 dark:text-zinc-400">{meta}</p>}

        {product.rating_count > 0 && (
          <div className="flex items-center gap-1.5">
            <span className={`rounded px-1.5 py-0.5 text-[11px] font-bold text-white ${ratingBadge}`}>
              {product.rating.toFixed(1)} ★
            </span>
            <span className="text-[11.5px] text-zinc-400 dark:text-zinc-500">
              {product.rating_count.toLocaleString("en-US")} ratings
            </span>
          </div>
        )}

        <PriceTag
          price={product.price}
          compareAt={product.compare_at_price}
          discountPercent={product.discount_percent}
          accent={accent}
          className="text-lg font-extrabold text-zinc-900 dark:text-zinc-50"
        />

        <AddToCartButton
          product={product}
          accent={accent}
          className="relative z-10 mt-auto w-full rounded-lg px-0 py-2 text-[13px]"
        />
      </div>
    </article>
  );
}
