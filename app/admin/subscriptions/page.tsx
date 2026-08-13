"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError } from "@/lib/api";
import { formatDate, relativeDay } from "@/lib/dates";
import PriceTag from "@/components/PriceTag";
import { RepeatIcon } from "@/components/icons";
import type { Subscription, SubscriptionRun, SubscriptionStats } from "@/lib/types";

const STATUS_TONE: Record<string, string> = {
  active: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
  paused: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
  cancelled: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
};

const STATUSES = ["", "active", "paused", "cancelled"];

function StatTile({ label, value, emphasis = false }: { label: string; value: number; emphasis?: boolean }) {
  return (
    <div
      className={`rounded-xl border p-3 ${
        emphasis && value > 0
          ? "border-amber-300 bg-amber-50 dark:border-amber-900/50 dark:bg-amber-950/30"
          : "border-zinc-200 dark:border-zinc-800"
      }`}
    >
      <p className="text-xl font-bold tabular-nums text-zinc-900 dark:text-zinc-50">{value}</p>
      <p className="text-xs text-zinc-500 dark:text-zinc-400">{label}</p>
    </div>
  );
}

/**
 * Repeat deliveries, and the handle that places the ones that have fallen due.
 *
 * In a deployment a scheduler calls the same endpoint on a timer; this button is
 * the manual equivalent. It is safe to press at any time and safe to press twice
 * — the backend claims each due row before acting on it, so a delivery is placed
 * exactly once no matter how many callers are racing.
 */
export default function AdminSubscriptionsPage() {
  const [rows, setRows] = useState<Subscription[] | null>(null);
  const [stats, setStats] = useState<SubscriptionStats | null>(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [running, setRunning] = useState(false);
  const [lastRun, setLastRun] = useState<SubscriptionRun | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    const query = statusFilter ? `?status=${statusFilter}` : "";
    api
      .get<Subscription[]>(`/admin/subscriptions${query}`)
      .then(setRows)
      .catch(() => setRows([]));
    api.get<SubscriptionStats>("/admin/subscriptions/stats").then(setStats).catch(() => setStats(null));
  }, [statusFilter]);

  useEffect(load, [load]);

  async function runDue() {
    setRunning(true);
    setError(null);
    try {
      setLastRun(await api.post<SubscriptionRun>("/admin/subscriptions/run"));
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "The delivery run could not be started.");
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Subscriptions</h2>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Repeat deliveries. Run the queue to place every order that has fallen due.
          </p>
        </div>
        <button
          type="button"
          onClick={runDue}
          disabled={running}
          className="flex shrink-0 items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-amber-700 disabled:opacity-60"
        >
          <RepeatIcon className="h-4 w-4" />
          {running ? "Running…" : `Run due${stats?.due_now ? ` (${stats.due_now})` : ""}`}
        </button>
      </div>

      {stats && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatTile label="Due now" value={stats.due_now} emphasis />
          <StatTile label="Active" value={stats.active} />
          <StatTile label="Paused" value={stats.paused} />
          <StatTile label="Cancelled" value={stats.cancelled} />
        </div>
      )}

      {error && <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}

      {lastRun && (
        <div className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
            {lastRun.ordered} order{lastRun.ordered === 1 ? "" : "s"} placed
            {lastRun.failed > 0 && `, ${lastRun.failed} will retry`}
            {lastRun.paused > 0 && `, ${lastRun.paused} paused`}
            {lastRun.skipped > 0 && `, ${lastRun.skipped} skipped`}
            {lastRun.claimed === 0 && " — nothing was due"}
          </p>
          {lastRun.released_stale > 0 && (
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Freed {lastRun.released_stale} row(s) left claimed by an earlier run that didn&apos;t finish.
            </p>
          )}
          {lastRun.details.length > 0 && (
            <ul className="mt-2 flex flex-col gap-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              {lastRun.details.map((detail, index) => (
                <li key={index}>{detail}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {STATUSES.map((status) => (
          <button
            key={status || "all"}
            type="button"
            onClick={() => setStatusFilter(status)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors ${
              statusFilter === status
                ? "bg-amber-600 text-white"
                : "border border-zinc-300 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-900"
            }`}
          >
            {status || "All"}
          </button>
        ))}
      </div>

      {rows === null ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="rounded-xl border border-dashed border-zinc-300 py-12 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
          No subscriptions yet.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {rows.map((row) => (
            <li key={row.id} className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <Link
                    href={`/products/${row.product_slug}`}
                    className="font-semibold text-zinc-900 hover:underline dark:text-zinc-50"
                  >
                    {row.product_name}
                  </Link>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Qty {row.quantity} · every {row.interval_days} days · {row.discount_percent}% off ·{" "}
                    {row.orders_placed} delivered
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                    STATUS_TONE[row.status] ?? STATUS_TONE.cancelled
                  }`}
                >
                  {row.status}
                </span>
              </div>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs">
                <span className="text-zinc-500 dark:text-zinc-400">
                  Next:{" "}
                  {row.status === "active" && row.next_delivery_at
                    ? `${relativeDay(row.next_delivery_at)} (${formatDate(row.next_delivery_at)})`
                    : "—"}
                  {!row.in_stock && row.status === "active" && (
                    <span className="ml-2 font-semibold text-amber-700 dark:text-amber-400">out of stock</span>
                  )}
                </span>
                <PriceTag price={row.estimated_total} className="font-semibold text-zinc-900 dark:text-zinc-50" />
              </div>

              {row.last_error && (
                <p className="mt-2 rounded-lg bg-amber-50 px-3 py-1.5 text-xs text-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
                  {row.last_error}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
