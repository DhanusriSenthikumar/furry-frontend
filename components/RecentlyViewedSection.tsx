"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import ProductCard from "@/components/ProductCard";
import type { Product } from "@/lib/types";

/**
 * "Recently viewed" rail, backed by the server-side browsing history. Renders
 * nothing for signed-out visitors and nothing when there is no history worth
 * showing — an empty heading is worse than no section.
 */
export default function RecentlyViewedSection({
  title = "Recently viewed",
  /** Product to leave out — its own page shouldn't list itself. */
  excludeId,
  limit = 6,
  /** Page-level chrome. Product pages already sit inside a padded container, so
   * they pass a bare wrapper rather than nesting a second gutter. */
  wrapperClassName = "mx-auto w-full max-w-6xl px-4 py-10 sm:px-6",
}: {
  title?: string;
  excludeId?: string;
  limit?: number;
  wrapperClassName?: string;
}) {
  const { user, loading } = useAuth();
  const [products, setProducts] = useState<Product[] | null>(null);

  useEffect(() => {
    if (loading || !user) return;
    let active = true;
    api
      .get<Product[]>(`/products/recently-viewed?limit=${limit + 1}`)
      .then((res) => active && setProducts(res))
      .catch(() => active && setProducts([]));
    return () => {
      active = false;
    };
  }, [user, loading, limit]);

  if (!user || !products) return null;

  const shown = products.filter((product) => product.id !== excludeId).slice(0, limit);
  if (shown.length === 0) return null;

  return (
    <section className={wrapperClassName}>
      <h2 className="mb-5 text-xl font-bold text-zinc-900 dark:text-zinc-50">{title}</h2>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {shown.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
