"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import type { Product, Wishlist } from "@/lib/types";

type WishlistContextValue = {
  items: Product[];
  loading: boolean;
  has: (productId: string) => boolean;
  addItem: (productId: string) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  toggle: (productId: string) => Promise<void>;
};

const WishlistContext = createContext<WishlistContextValue | null>(null);
const EMPTY: Wishlist = { items: [] };

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState<Wishlist>(EMPTY);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) {
      setWishlist(EMPTY);
      return;
    }
    setLoading(true);
    try {
      const data = await api.get<Wishlist>("/wishlist");
      setWishlist(data);
    } catch {
      setWishlist(EMPTY);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    // Wishlist is server-backed and re-synced whenever auth state changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
  }, [refresh]);

  const addItem = useCallback(async (productId: string) => {
    const data = await api.post<Wishlist>("/wishlist/items", { product_id: productId });
    setWishlist(data);
  }, []);

  const removeItem = useCallback(async (productId: string) => {
    const data = await api.delete<Wishlist>(`/wishlist/items/${productId}`);
    setWishlist(data);
  }, []);

  const has = useCallback((productId: string) => wishlist.items.some((p) => p.id === productId), [wishlist.items]);

  const toggle = useCallback(
    async (productId: string) => {
      if (has(productId)) {
        await removeItem(productId);
      } else {
        await addItem(productId);
      }
    },
    [has, addItem, removeItem]
  );

  const value = useMemo<WishlistContextValue>(
    () => ({ items: wishlist.items, loading, has, addItem, removeItem, toggle }),
    [wishlist, loading, has, addItem, removeItem, toggle]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider");
  return ctx;
}
