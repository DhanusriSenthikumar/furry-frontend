"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { api, ApiError } from "@/lib/api";
import type { StockAlertDemand } from "@/lib/types";

function daysWaiting(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "";
  const days = Math.floor((Date.now() - parsed.getTime()) / 86_400_000);
  if (days <= 0) return "since today";
  return `${days} day${days === 1 ? "" : "s"}`;
}

/**
 * The restock queue ranked by demand rather than by how empty the shelf is:
 * every product customers have asked to be told about, most-wanted first.
 * Restocking a row here emails everyone on it and clears it from the list.
 */
export default function AdminStockAlertsPage() {
  const [rows, setRows] = useState<StockAlertDemand[] | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function load() {
    api
      .get<StockAlertDemand[]>("/admin/stock-alerts")
      .then(setRows)
      .catch(() => setRows([]));
  }

  useEffect(load, []);

  async function restock(row: StockAlertDemand) {
    const quantity = Number(drafts[row.product_id]);
    if (!Number.isFinite(quantity) || quantity <= 0) return;

    setError(null);
    setNotice(null);
    setBusyId(row.product_id);
    try {
      // The plain product update — the backend flushes the waiting list on any
      // stock change, so there's no separate "notify" step to forget.
      await api.put(`/products/${row.product_id}`, { stock: quantity });
      setNotice(
        `${row.name} restocked to ${quantity}. ${row.waiting} ${
          row.waiting === 1 ? "person was" : "people were"
        } emailed.`
      );
      setDrafts((d) => {
        const next = { ...d };
        delete next[row.product_id];
        return next;
      });
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not update the stock level.");
    } finally {
      setBusyId(null);
    }
  }

  if (rows === null) {
    return <p className="text-sm text-zinc-500 dark:text-zinc-400">Loading…</p>;
  }

  const totalWaiting = rows.reduce((sum, row) => sum + row.waiting, 0);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Waiting lists</h2>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          {rows.length === 0
            ? "Nobody is waiting on anything right now."
            : `${totalWaiting} customer${totalWaiting === 1 ? "" : "s"} waiting across ${rows.length} product${
                rows.length === 1 ? "" : "s"
              }. Restocking emails everyone on that list once.`}
        </p>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {notice && <p className="text-sm text-emerald-700 dark:text-emerald-400">{notice}</p>}

      <div className="flex flex-col gap-3">
        {rows.map((row) => (
          <div
            key={row.product_id}
            className="flex flex-wrap items-center gap-4 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800"
          >
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-800">
              <Image
                src={row.image || "https://placehold.co/120x120.png?text=%20"}
                alt={row.name}
                fill
                sizes="56px"
                className="object-cover"
              />
            </div>

            <div className="min-w-0 flex-1">
              <Link
                href={`/products/${row.slug}`}
                className="text-sm font-semibold text-amber-700 hover:underline dark:text-amber-400"
              >
                {row.name}
              </Link>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                {row.stock > 0 ? `${row.stock} in stock` : "Out of stock"} · longest wait{" "}
                {daysWaiting(row.oldest_request)}
              </p>
            </div>

            <div className="text-right">
              <div className="text-lg font-bold tabular-nums text-zinc-900 dark:text-zinc-50">{row.waiting}</div>
              <div className="text-[11px] uppercase tracking-wide text-zinc-500 dark:text-zinc-400">waiting</div>
            </div>

            <div className="flex items-center gap-2">
              <label className="sr-only" htmlFor={`stock-${row.product_id}`}>
                New stock level for {row.name}
              </label>
              <input
                id={`stock-${row.product_id}`}
                type="number"
                min={1}
                value={drafts[row.product_id] ?? ""}
                onChange={(e) => setDrafts((d) => ({ ...d, [row.product_id]: e.target.value }))}
                placeholder="Qty"
                className="w-20 rounded-lg border border-zinc-300 px-2 py-1.5 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
              />
              <button
                type="button"
                onClick={() => restock(row)}
                disabled={busyId === row.product_id || !(drafts[row.product_id] ?? "").trim()}
                className="rounded-full bg-amber-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
              >
                {busyId === row.product_id ? "Saving…" : "Restock"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
