"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError } from "@/lib/api";
import { formatDateTime } from "@/lib/dates";
import PriceTag from "@/components/PriceTag";
import ListSkeleton from "@/components/ListSkeleton";
import OrderStatusBadge from "@/components/OrderStatusBadge";
import OrderStatusTimeline from "@/components/OrderStatusTimeline";
import OrderTotals from "@/components/OrderTotals";
import ShipmentTracker from "@/components/ShipmentTracker";
import type { Order } from "@/lib/types";

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user, loading } = useAuth();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/login?next=/orders/${id}`);
    }
  }, [loading, user, router, id]);

  useEffect(() => {
    if (user) {
      api
        .get<Order>(`/orders/${id}`)
        .then(setOrder)
        .catch((err) => setError(err instanceof ApiError ? err.message : "Could not load order."));
    }
  }, [user, id]);

  async function handleCancel() {
    if (!confirm("Cancel this order? Items will be returned to stock and any payment refund is handled separately.")) {
      return;
    }
    setCancelError(null);
    setCancelling(true);
    try {
      const updated = await api.post<Order>(`/orders/${id}/cancel`, { reason: "" });
      setOrder(updated);
    } catch (err) {
      setCancelError(err instanceof ApiError ? err.message : "Could not cancel this order.");
    } finally {
      setCancelling(false);
    }
  }

  if (loading || !user) {
    return <div className="px-4 py-16 text-center text-zinc-500 dark:text-zinc-400">Loading…</div>;
  }

  if (error) {
    return <div className="px-4 py-16 text-center text-red-600">{error}</div>;
  }

  if (!order) {
    return <ListSkeleton rows={2} maxWidth="max-w-2xl" />;
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6">
      <Link href="/orders" className="text-sm text-amber-700 hover:underline dark:text-amber-400">
        ← Back to orders
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Order #{order.id.slice(-8)}</h1>
        <OrderStatusBadge status={order.status} />
      </div>
      <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
        Placed {formatDateTime(order.created_at)}
        {order.source === "subscription" && " · Subscription delivery"}
      </p>

      <div className="mt-6 flex flex-col gap-3 rounded-xl border border-zinc-200 p-6 dark:border-zinc-800">
        {order.items.map((item) => (
          <div key={item.product_id} className="flex items-center justify-between text-sm">
            <span className="text-zinc-700 dark:text-zinc-300">
              {item.name} × {item.quantity}
            </span>
            <PriceTag price={item.price * item.quantity} className="text-zinc-900 dark:text-zinc-50" />
          </div>
        ))}
        <div className="mt-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
          <OrderTotals totals={order} />
        </div>
        {order.refunded_amount > 0 && (
          <div className="flex items-center justify-between border-t border-zinc-200 pt-3 text-sm dark:border-zinc-800">
            <span className="text-zinc-600 dark:text-zinc-400">Refunded</span>
            <span className="font-semibold text-emerald-700 dark:text-emerald-400">
              −${order.refunded_amount.toFixed(2)}
            </span>
          </div>
        )}
      </div>

      {order.shipment && (
        <div className="mt-4">
          <ShipmentTracker shipment={order.shipment} />
        </div>
      )}

      {order.can_return && (
        <div className="mt-4 flex flex-col items-start gap-2 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Something not right? You can send items back for a refund.
          </p>
          <Link
            href={`/orders/${order.id}/return`}
            className="rounded-full border border-amber-300 px-5 py-2 text-sm font-semibold text-amber-800 transition-colors hover:bg-amber-50 dark:border-amber-900/60 dark:text-amber-400 dark:hover:bg-amber-950/30"
          >
            Start a return
          </Link>
        </div>
      )}

      {!order.can_return && order.status === "delivered" && order.return_blocked_reason && (
        <p className="mt-4 text-sm text-zinc-500 dark:text-zinc-400">{order.return_blocked_reason}.</p>
      )}

      {order.can_cancel && (
        <div className="mt-4 flex flex-col items-start gap-2 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Changed your mind? You can cancel until the order ships.
          </p>
          {cancelError && <p className="text-sm text-red-600">{cancelError}</p>}
          <button
            type="button"
            onClick={handleCancel}
            disabled={cancelling}
            className="rounded-full border border-red-300 px-5 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 disabled:opacity-60 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/30"
          >
            {cancelling ? "Cancelling…" : "Cancel order"}
          </button>
        </div>
      )}

      <div className="mt-6">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Order status</h2>
        <div className="mt-3">
          <OrderStatusTimeline history={order.status_history} />
        </div>
      </div>

      <div className="mt-6">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Shipping address</h2>
        <p className="mt-1 text-sm text-zinc-700 dark:text-zinc-300">
          {order.shipping_address.name}
          <br />
          {order.shipping_address.line1}
          {order.shipping_address.line2 && (
            <>
              <br />
              {order.shipping_address.line2}
            </>
          )}
          <br />
          {order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.zip}
          <br />
          {order.shipping_address.phone}
        </p>
      </div>
    </div>
  );
}
