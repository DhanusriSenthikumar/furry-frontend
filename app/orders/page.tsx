"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/dates";
import { summariseItems } from "@/lib/orders";
import PriceTag from "@/components/PriceTag";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import ListSkeleton from "@/components/ListSkeleton";
import OrderStatusBadge from "@/components/OrderStatusBadge";
import { BoxIcon, RepeatIcon, TruckIcon } from "@/components/icons";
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
    return <ListSkeleton rows={3} />;
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
      <PageHeader
        title="Your orders"
        subtitle={
          orders.length > 0
            ? `${orders.length} order${orders.length === 1 ? "" : "s"} placed with us.`
            : undefined
        }
        backHref="/account"
      />

      {orders.length === 0 ? (
        <EmptyState
          icon={<BoxIcon className="h-6 w-6" />}
          title="No orders yet"
          body="Once you place an order it'll appear here, with tracking and the option to start a return."
          actionHref="/products"
          actionLabel="Start shopping"
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {orders.map((order) => (
            <li key={order.id}>
              <Link
                href={`/orders/${order.id}`}
                className="group flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-amber-200 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-amber-900/50"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 font-semibold text-zinc-900 dark:text-zinc-50">
                      Order #{order.id.slice(-8)}
                      {/* A repeat delivery reads differently from a basket the
                          customer assembled, so it says which it was. */}
                      {order.source === "subscription" && (
                        <span
                          title="Subscription delivery"
                          className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700 dark:bg-sky-500/10 dark:text-sky-400"
                        >
                          <RepeatIcon className="h-3 w-3" />
                          Subscription
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 truncate text-sm text-zinc-500 dark:text-zinc-400">
                      {formatDate(order.created_at)} · {summariseItems(order.items)}
                    </p>
                  </div>
                  <OrderStatusBadge status={order.status} />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
                  <span className="flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
                    {order.shipment?.tracking_number && (
                      <span className="inline-flex items-center gap-1.5">
                        <TruckIcon className="h-3.5 w-3.5" />
                        {order.shipment.carrier_name}
                        {order.shipment.estimated_delivery && ` · ${order.shipment.estimated_delivery}`}
                      </span>
                    )}
                    {order.can_return && (
                      <span className="font-medium text-emerald-600 dark:text-emerald-400">
                        Returnable
                      </span>
                    )}
                    {order.refunded_amount > 0 && (
                      <span className="font-medium text-emerald-600 dark:text-emerald-400">
                        ${order.refunded_amount.toFixed(2)} refunded
                      </span>
                    )}
                  </span>

                  <span className="flex items-center gap-2">
                    <PriceTag price={order.total} className="font-bold text-zinc-900 dark:text-zinc-50" />
                    <span
                      aria-hidden
                      className="text-amber-600 transition-transform group-hover:translate-x-0.5 dark:text-amber-400"
                    >
                      →
                    </span>
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
