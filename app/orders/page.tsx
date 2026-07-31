"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import PriceTag from "@/components/PriceTag";
import type { Order } from "@/lib/types";

export default function OrdersPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[] | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login?next=/orders");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (user) {
      api.get<Order[]>("/orders").then(setOrders).catch(() => setOrders([]));
    }
  }, [user]);

  if (loading || !user || orders === null) {
    return <div className="px-4 py-16 text-center text-zinc-500 dark:text-zinc-400">Loading…</div>;
  }

  if (orders.length === 0) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-4 px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">No orders yet</h1>
        <Link href="/products" className="rounded-full bg-amber-600 px-6 py-3 text-sm font-semibold text-white hover:bg-amber-700">
          Shop products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Your orders</h1>

      <div className="mt-8 flex flex-col gap-4">
        {orders.map((order) => (
          <Link
            key={order.id}
            href={`/orders/${order.id}`}
            className="flex items-center justify-between rounded-xl border border-zinc-200 p-4 hover:shadow-md dark:border-zinc-800"
          >
            <div>
              <p className="font-semibold text-zinc-900 dark:text-zinc-50">Order #{order.id.slice(-8)}</p>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                {new Date(order.created_at).toLocaleDateString()} · {order.items.length} item(s) · {order.status}
              </p>
            </div>
            <PriceTag price={order.total} className="font-semibold text-zinc-900 dark:text-zinc-50" />
          </Link>
        ))}
      </div>
    </div>
  );
}
