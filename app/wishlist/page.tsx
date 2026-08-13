"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useWishlist } from "@/context/WishlistContext";
import ProductCard from "@/components/ProductCard";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import { HeartIcon } from "@/components/icons";

export default function WishlistPage() {
  const { user, loading: authLoading } = useAuth();
  const { items, loading: wishlistLoading } = useWishlist();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login?next=/wishlist");
    }
  }, [authLoading, user, router]);

  if (authLoading || !user || wishlistLoading) {
    // Card-shaped rather than the list skeleton, since this page is a grid.
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6" aria-busy="true">
        <span className="sr-only">Loading…</span>
        <div className="h-9 w-52 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-800" />
        <div className="mt-2 h-4 w-64 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800" />
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-72 animate-pulse rounded-2xl bg-zinc-100 dark:bg-zinc-800" />
          ))}
        </div>
      </div>
    );
  }

  const inStock = items.filter((product) => product.stock > 0).length;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
      <PageHeader
        title="Wishlist"
        subtitle={
          items.length > 0
            ? `${items.length} saved${inStock < items.length ? ` · ${inStock} in stock right now` : ""}`
            : undefined
        }
        backHref="/account"
      />

      {items.length === 0 ? (
        <EmptyState
          icon={<HeartIcon className="h-6 w-6" />}
          title="Nothing saved yet"
          body="Tap the heart on any product to keep it here. We'll tell you if something you've saved comes back in stock."
          actionHref="/products"
          actionLabel="Browse the shop"
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
