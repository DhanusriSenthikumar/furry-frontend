"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import type { Cart, CartItem } from "@/lib/types";

type CartContextValue = {
  items: CartItem[];
  count: number;
  subtotal: number;
  loading: boolean;
  addItem: (productId: string, quantity?: number) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  clear: () => Promise<void>;
  refresh: () => Promise<void>;
};

const CartContext = createContext<CartContextValue | null>(null);
const EMPTY_CART: Cart = { items: [], subtotal: 0 };

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [cart, setCart] = useState<Cart>(EMPTY_CART);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) {
      setCart(EMPTY_CART);
      return;
    }
    setLoading(true);
    try {
      const data = await api.get<Cart>("/cart");
      setCart(data);
    } catch {
      setCart(EMPTY_CART);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    // Cart is server-backed and re-synced whenever auth state changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
  }, [refresh]);

  const addItem = useCallback(async (productId: string, quantity = 1) => {
    const data = await api.post<Cart>("/cart/items", { product_id: productId, quantity });
    setCart(data);
  }, []);

  const updateQuantity = useCallback(async (productId: string, quantity: number) => {
    const data = await api.patch<Cart>(`/cart/items/${productId}`, { quantity });
    setCart(data);
  }, []);

  const removeItem = useCallback(async (productId: string) => {
    const data = await api.delete<Cart>(`/cart/items/${productId}`);
    setCart(data);
  }, []);

  const clear = useCallback(async () => {
    await api.delete("/cart");
    setCart(EMPTY_CART);
  }, []);

  const count = useMemo(() => cart.items.reduce((sum, item) => sum + item.quantity, 0), [cart.items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items: cart.items,
      count,
      subtotal: cart.subtotal,
      loading,
      addItem,
      updateQuantity,
      removeItem,
      clear,
      refresh,
    }),
    [cart, count, loading, addItem, updateQuantity, removeItem, clear, refresh]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
