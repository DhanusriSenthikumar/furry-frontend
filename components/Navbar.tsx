"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { CartIcon, HeartIcon, LeafIcon, PawIcon } from "@/components/icons";

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const { count } = useCart();
  const { items: wishlistItems } = useWishlist();

  return (
    <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-black/90">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold text-zinc-900 dark:text-zinc-50">
          <PawIcon className="text-amber-600" />
          Furry Friends
        </Link>

        <div className="hidden items-center gap-6 text-sm font-medium text-zinc-700 dark:text-zinc-300 sm:flex">
          <Link href="/products" className="hover:text-amber-600">
            Pet Shop
          </Link>
          <Link href="/plants" className="flex items-center gap-1.5 hover:text-emerald-600">
            <LeafIcon className="h-4 w-4 text-emerald-600" />
            Plants
          </Link>
          {user && (
            <Link href="/pets" className="hover:text-amber-600">
              My Pets
            </Link>
          )}
          {user?.is_admin && (
            <Link href="/admin" className="hover:text-amber-600">
              Admin
            </Link>
          )}
        </div>

        <div className="flex items-center gap-4">
          {user && (
            <Link
              href="/wishlist"
              className="relative flex items-center text-zinc-700 hover:text-amber-600 dark:text-zinc-300"
            >
              <HeartIcon width={22} height={22} />
              {wishlistItems.length > 0 && (
                <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-rose-600 text-xs font-bold text-white">
                  {wishlistItems.length}
                </span>
              )}
            </Link>
          )}

          <Link href="/cart" className="relative flex items-center text-zinc-700 hover:text-amber-600 dark:text-zinc-300">
            <CartIcon />
            {count > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-amber-600 text-xs font-bold text-white">
                {count}
              </span>
            )}
          </Link>

          {!loading && user && (
            <div className="flex items-center gap-3 text-sm">
              <Link href="/orders" className="hidden text-zinc-700 hover:text-amber-600 dark:text-zinc-300 sm:inline">
                Orders
              </Link>
              <Link href="/account" className="hidden text-zinc-700 hover:text-amber-600 dark:text-zinc-300 sm:inline">
                {user.name}
              </Link>
              <button
                type="button"
                onClick={() => logout()}
                className="rounded-full border border-zinc-300 px-3 py-1.5 text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
              >
                Log out
              </button>
            </div>
          )}

          {!loading && !user && (
            <Link
              href="/login"
              className="rounded-full bg-zinc-900 px-4 py-1.5 text-sm font-semibold text-white hover:bg-zinc-700 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
              Log in
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
