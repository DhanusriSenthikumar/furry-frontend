"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { ACCENTS, type Accent } from "@/lib/accents";
import type { Product } from "@/lib/types";

export default function AddToCartButton({
  product,
  className = "",
  accent = "amber",
}: {
  product: Product;
  className?: string;
  /** Plants carry the emerald accent even inside a mixed grid. */
  accent?: Accent;
}) {
  const { user } = useAuth();
  const { addItem } = useCart();
  const router = useRouter();
  const pathname = usePathname();
  const [added, setAdded] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleClick() {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    setBusy(true);
    try {
      await addItem(product.id, 1);
      setAdded(true);
      setTimeout(() => setAdded(false), 1500);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      disabled={product.stock <= 0 || busy}
      onClick={handleClick}
      className={`rounded-full px-5 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:bg-zinc-300 disabled:text-zinc-500 dark:disabled:bg-zinc-700 dark:disabled:text-zinc-400 ${ACCENTS[accent].button} ${className}`}
    >
      {product.stock <= 0 ? "Out of stock" : added ? "Added" : "Add to Cart"}
    </button>
  );
}
