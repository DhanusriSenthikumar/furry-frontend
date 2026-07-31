"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useWishlist } from "@/context/WishlistContext";
import ProductCard from "@/components/ProductCard";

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
    return <div className="px-4 py-16 text-center text-zinc-500 dark:text-zinc-400">Loading…</div>;
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Your Wishlist</h1>

      {items.length === 0 ? (
        <div className="mt-10 flex flex-col items-center gap-4 text-center">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Your wishlist is empty.</p>
          <Link href="/products" className="rounded-full bg-amber-600 px-6 py-3 text-sm font-semibold text-white hover:bg-amber-700">
            Shop products
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
