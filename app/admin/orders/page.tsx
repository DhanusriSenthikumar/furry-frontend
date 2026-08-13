"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError } from "@/lib/api";
import PriceTag from "@/components/PriceTag";
import { orderStatus } from "@/lib/orders";
import { formatDate } from "@/lib/dates";
import type { Carrier, CarrierOption, Order, OrderStatus } from "@/lib/types";

const STATUSES: OrderStatus[] = [
  "pending_payment",
  "paid",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "payment_failed",
  "refunded",
];

// Reaching these through the status dropdown would skip the machinery that
// makes them mean something: shipping needs a tracking number, and a refund has
// to go through a return so the money is recorded against it.
const VIA_OWN_FLOW: Partial<Record<OrderStatus, string>> = {
  shipped: "use Add tracking",
  refunded: "refund a return",
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [carriers, setCarriers] = useState<CarrierOption[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  // Which order's ship form is open, and what's typed into it.
  const [shippingId, setShippingId] = useState<string | null>(null);
  const [carrier, setCarrier] = useState<Carrier>("ups");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [eta, setEta] = useState("");

  function loadOrders() {
    api.get<Order[]>("/orders/all?page_size=100").then(setOrders).catch(() => setOrders([]));
  }

  useEffect(loadOrders, []);

  useEffect(() => {
    // Served by the backend so the picker can't drift from the tracking-URL
    // templates that build the customer's link.
    api.get<CarrierOption[]>("/orders/carriers").then(setCarriers).catch(() => setCarriers([]));
  }, []);

  async function handleStatusChange(orderId: string, status: OrderStatus) {
    setUpdatingId(orderId);
    setError(null);
    try {
      await api.patch<Order>(`/orders/${orderId}/status`, { status, note: `Updated by admin to ${status}` });
      loadOrders();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not update order status.");
    } finally {
      setUpdatingId(null);
    }
  }

  function openShipForm(order: Order) {
    setShippingId(order.id);
    setError(null);
    setCarrier(order.shipment?.carrier ?? "ups");
    setTrackingNumber(order.shipment?.tracking_number ?? "");
    setEta(order.shipment?.estimated_delivery ?? "");
  }

  async function handleShip(orderId: string) {
    setUpdatingId(orderId);
    setError(null);
    try {
      await api.post<Order>(`/orders/${orderId}/shipment`, {
        carrier,
        tracking_number: trackingNumber,
        estimated_delivery: eta,
      });
      setShippingId(null);
      setTrackingNumber("");
      setEta("");
      loadOrders();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save the tracking details.");
    } finally {
      setUpdatingId(null);
    }
  }

  if (orders === null) {
    return <p className="text-sm text-zinc-500 dark:text-zinc-400">Loading…</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Orders</h2>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {orders.length === 0 ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">No orders yet.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {orders.map((order) => {
            const busy = updatingId === order.id;
            const canShip = !["pending_payment", "cancelled", "refunded"].includes(order.status);

            return (
              <div key={order.id} className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <Link
                      href={`/orders/${order.id}`}
                      className="font-semibold text-zinc-900 hover:underline dark:text-zinc-50"
                    >
                      Order #{order.id.slice(-8)}
                    </Link>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {formatDate(order.created_at)} · {order.items.length} item(s)
                      {order.refunded_amount > 0 && ` · $${order.refunded_amount.toFixed(2)} refunded`}
                    </p>
                  </div>
                  <PriceTag price={order.total} className="font-semibold text-zinc-900 dark:text-zinc-50" />
                  <select
                    value={order.status}
                    disabled={busy}
                    onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                    className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
                  >
                    {STATUSES.map((status) => (
                      <option
                        key={status}
                        value={status}
                        // Keep the current value selectable so the dropdown can render it.
                        disabled={status !== order.status && status in VIA_OWN_FLOW}
                      >
                        {orderStatus(status).label}
                        {status !== order.status && VIA_OWN_FLOW[status] ? ` (${VIA_OWN_FLOW[status]})` : ""}
                      </option>
                    ))}
                  </select>
                  {canShip && (
                    <button
                      type="button"
                      onClick={() => (shippingId === order.id ? setShippingId(null) : openShipForm(order))}
                      className="rounded-full border border-zinc-300 px-4 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
                    >
                      {order.shipment ? "Edit tracking" : "Add tracking"}
                    </button>
                  )}
                </div>

                {order.shipment && shippingId !== order.id && (
                  <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                    {order.shipment.carrier_name} · {order.shipment.tracking_number}
                    {order.shipment.estimated_delivery && ` · ETA ${order.shipment.estimated_delivery}`}
                  </p>
                )}

                {shippingId === order.id && (
                  <div className="mt-4 flex flex-wrap items-end gap-3 border-t border-zinc-100 pt-3 dark:border-zinc-800">
                    <label className="flex flex-col gap-1 text-xs text-zinc-500 dark:text-zinc-400">
                      Carrier
                      <select
                        value={carrier}
                        onChange={(e) => setCarrier(e.target.value as Carrier)}
                        className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
                      >
                        {carriers.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="flex flex-1 flex-col gap-1 text-xs text-zinc-500 dark:text-zinc-400">
                      Tracking number
                      <input
                        type="text"
                        value={trackingNumber}
                        onChange={(e) => setTrackingNumber(e.target.value)}
                        placeholder="1Z999AA10123456784"
                        className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
                      />
                    </label>

                    <label className="flex flex-col gap-1 text-xs text-zinc-500 dark:text-zinc-400">
                      Estimated delivery
                      <input
                        type="text"
                        value={eta}
                        onChange={(e) => setEta(e.target.value)}
                        placeholder="2–3 business days"
                        className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
                      />
                    </label>

                    <button
                      type="button"
                      disabled={busy || !trackingNumber.trim()}
                      onClick={() => handleShip(order.id)}
                      className="rounded-full bg-amber-600 px-5 py-2 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
                    >
                      {busy ? "Saving…" : order.shipment ? "Update" : "Mark shipped"}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
