"use client";

import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";

/**
 * Records that the signed-in customer opened this product. Renders nothing.
 *
 * History is kept server-side rather than in localStorage so it follows the
 * customer between devices and can feed the recommendation engine — the same
 * reason the cart and wishlist live on the server. Signed-out visitors are not
 * tracked at all, and a failed write is ignored: browsing must never break
 * because a side-channel did.
 */
export default function ProductViewTracker({ productId }: { productId: string }) {
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading || !user) return;
    api.post(`/products/${productId}/view`).catch(() => {});
  }, [productId, user, loading]);

  return null;
}
