"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import StatTile from "@/components/StatTile";
import RevenueChart from "@/components/RevenueChart";
import type { AdminStats } from "@/lib/types";

const STATUS_LABEL: Record<string, string> = {
  pending_payment: "Pending payment",
  paid: "Paid",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  payment_failed: "Payment failed",
  refunded: "Refunded",
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<AdminStats>("/admin/stats")
      .then(setStats)
      // Staff-facing, so this can say more than the storefront would — but a
      // shop manager is not the person who configures a database, so it points
      // at who to tell rather than at what to set.
      .catch(() => setError("We couldn't load your dashboard figures just now."));
  }, []);

  if (error) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-300 py-16 text-center dark:border-zinc-700">
        <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">{error}</p>
        <p className="mx-auto mt-1 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
          Everything else in the admin area still works. If this keeps happening, let your technical contact know.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-5 rounded-full bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-amber-700"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!stats) {
    return <p className="text-sm text-zinc-500 dark:text-zinc-400">Loading…</p>;
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatTile label="Gross revenue" value={`$${stats.total_revenue.toFixed(2)}`} />
        <StatTile label="Refunded" value={`−$${stats.total_refunded.toFixed(2)}`} />
        <StatTile label="Net revenue" value={`$${stats.net_revenue.toFixed(2)}`} />
        <StatTile label="Orders" value={String(stats.total_orders)} />
        <StatTile label="Users" value={String(stats.total_users)} />
        <StatTile label="Products" value={String(stats.total_products)} />
      </div>

      {stats.pending_returns > 0 && (
        <Link
          href="/admin/returns"
          className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900 hover:bg-amber-100 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300 dark:hover:bg-amber-950/50"
        >
          {stats.pending_returns} return{stats.pending_returns === 1 ? "" : "s"} waiting on a decision →
        </Link>
      )}

      <div>
        <h2 className="mb-3 text-lg font-semibold text-zinc-900 dark:text-zinc-50">Revenue — last 30 days</h2>
        <RevenueChart points={stats.revenue_last_30_days} />
      </div>

      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
        <div>
          <h2 className="mb-3 text-lg font-semibold text-zinc-900 dark:text-zinc-50">Orders by status</h2>
          {Object.keys(stats.orders_by_status).length === 0 ? (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">No orders yet.</p>
          ) : (
            <table className="w-full text-sm">
              <tbody>
                {Object.entries(stats.orders_by_status).map(([status, count]) => (
                  <tr key={status} className="border-b border-zinc-100 dark:border-zinc-800">
                    <td className="py-1.5 text-zinc-700 dark:text-zinc-300">{STATUS_LABEL[status] ?? status}</td>
                    <td className="py-1.5 text-right tabular-nums font-medium text-zinc-900 dark:text-zinc-50">{count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div>
          <h2 className="mb-3 text-lg font-semibold text-zinc-900 dark:text-zinc-50">Top products</h2>
          {stats.top_products.length === 0 ? (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">No sales yet.</p>
          ) : (
            <table className="w-full text-sm">
              <tbody>
                {stats.top_products.map((p) => (
                  <tr key={p.product_id} className="border-b border-zinc-100 dark:border-zinc-800">
                    <td className="py-1.5 text-zinc-700 dark:text-zinc-300">{p.name}</td>
                    <td className="py-1.5 text-right tabular-nums font-medium text-zinc-900 dark:text-zinc-50">
                      {p.units_sold} sold
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
