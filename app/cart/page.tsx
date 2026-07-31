"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import PriceTag from "@/components/PriceTag";

export default function CartPage() {
  const { user, loading: authLoading } = useAuth();
  const { items, subtotal, loading: cartLoading, updateQuantity, removeItem } = useCart();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login?next=/cart");
    }
  }, [authLoading, user, router]);

  if (authLoading || !user || cartLoading) {
    return <div className="px-4 py-16 text-center text-zinc-500 dark:text-zinc-400">Loading…</div>;
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-4 px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Your cart is empty</h1>
        <p className="text-zinc-600 dark:text-zinc-400">Browse our products to get started.</p>
        <Link href="/products" className="rounded-full bg-amber-600 px-6 py-3 text-sm font-semibold text-white hover:bg-amber-700">
          Shop products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Your Cart</h1>

      <div className="mt-8 flex flex-col gap-4">
        {items.map((item) => {
          const image = item.product.images[0] ?? "https://placehold.co/200x200.png?text=Pet+Product";
          return (
            <div
              key={item.product.id}
              className="flex items-center gap-4 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800"
            >
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-800">
                <Image src={image} alt={item.product.name} fill sizes="80px" className="object-cover" />
              </div>

              <div className="min-w-0 flex-1">
                <Link href={`/products/${item.product.slug}`} className="line-clamp-1 font-semibold text-zinc-900 hover:underline dark:text-zinc-50">
                  {item.product.name}
                </Link>
                <PriceTag price={item.product.price} className="text-sm text-zinc-600 dark:text-zinc-400" />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                  className="h-8 w-8 rounded-full border border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="w-6 text-center">{item.quantity}</span>
                <button
                  type="button"
                  onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                  className="h-8 w-8 rounded-full border border-zinc-300 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <PriceTag price={item.product.price * item.quantity} className="w-20 text-right font-semibold text-zinc-900 dark:text-zinc-50" />

              <button
                type="button"
                onClick={() => removeItem(item.product.id)}
                className="text-sm text-zinc-400 hover:text-red-600"
                aria-label="Remove item"
              >
                Remove
              </button>
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex flex-col items-end gap-4 border-t border-zinc-200 pt-6 dark:border-zinc-800">
        <div className="flex items-baseline gap-3">
          <span className="text-zinc-600 dark:text-zinc-400">Subtotal</span>
          <PriceTag price={subtotal} className="text-2xl font-bold text-zinc-900 dark:text-zinc-50" />
        </div>
        <Link
          href="/checkout"
          className="rounded-full bg-amber-600 px-8 py-3 text-sm font-semibold text-white hover:bg-amber-700"
        >
          Proceed to checkout
        </Link>
      </div>
    </div>
  );
}
