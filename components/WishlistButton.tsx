"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useWishlist } from "@/context/WishlistContext";
import { HeartIcon } from "@/components/icons";

/** `pill` is the labelled button on product detail; `icon` is the heart that rides on a card image. */
export type WishlistVariant = "pill" | "icon";

export default function WishlistButton({
  productId,
  className = "",
  variant = "pill",
}: {
  productId: string;
  className?: string;
  variant?: WishlistVariant;
}) {
  const { user } = useAuth();
  const { has, toggle } = useWishlist();
  const router = useRouter();
  const pathname = usePathname();
  const [busy, setBusy] = useState(false);

  const active = has(productId);

  async function handleClick() {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    setBusy(true);
    try {
      await toggle(productId);
    } finally {
      setBusy(false);
    }
  }

  const label = active ? "Remove from wishlist" : "Add to wishlist";

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={busy}
        aria-pressed={active}
        aria-label={label}
        title={label}
        className={`grid h-8 w-8 place-items-center rounded-full bg-white shadow-md transition-colors dark:bg-zinc-900 ${
          active ? "text-rose-500" : "text-zinc-400 hover:text-rose-500"
        } ${className}`}
      >
        <HeartIcon filled={active} width={16} height={16} />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy}
      aria-pressed={active}
      aria-label={label}
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-sm font-medium transition-colors ${
        active
          ? "border-rose-400 bg-rose-50 text-rose-600 dark:border-rose-500 dark:bg-rose-950 dark:text-rose-400"
          : "border-zinc-300 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
      } ${className}`}
    >
      <HeartIcon filled={active} />
      {active ? "Wishlisted" : "Wishlist"}
    </button>
  );
}
