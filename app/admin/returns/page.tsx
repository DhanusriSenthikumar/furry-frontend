"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError } from "@/lib/api";
import PriceTag from "@/components/PriceTag";
import ReturnStatusBadge from "@/components/ReturnStatusBadge";
import type { ReturnRequest, ReturnStatus } from "@/lib/types";

const FILTERS: { value: ReturnStatus | "all"; label: string }[] = [
  { value: "requested", label: "Awaiting review" },
  { value: "approved", label: "Approved" },
  { value: "refunded", label: "Refunded" },
  { value: "rejected", label: "Declined" },
  { value: "all", label: "All" },
];

const REASON_LABEL: Record<string, string> = {
  damaged: "damaged",
  wrong_item: "wrong item",
  not_as_described: "not as described",
  no_longer_needed: "no longer needed",
  arrived_late: "arrived late",
  other: "other",
};

export default function AdminReturnsPage() {
  const [filter, setFilter] = useState<ReturnStatus | "all">("requested");
  const [returns, setReturns] = useState<ReturnRequest[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});
  // Damaged goods shouldn't go back on the shelf, so restock is per-return.
  const [restock, setRestock] = useState<Record<string, boolean>>({});

  const load = useCallback(() => {
    const query = filter === "all" ? "" : `?status=${filter}`;
    api
      .get<ReturnRequest[]>(`/returns/all${query}`)
      .then(setReturns)
      .catch(() => setReturns([]));
  }, [filter]);

  useEffect(load, [load]);

  async function act(returnId: string, path: string, body: unknown) {
    setBusyId(returnId);
    setError(null);
    try {
      await api.post<ReturnRequest>(`/returns/${returnId}/${path}`, body);
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not update this return.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Returns</h2>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => setFilter(option.value)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${
              filter === option.value
                ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-900"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {returns === null ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Loading…</p>
      ) : returns.length === 0 ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Nothing here.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {returns.map((ret) => {
            const busy = busyId === ret.id;
            const shouldRestock = restock[ret.id] ?? true;

            return (
              <div key={ret.id} className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <Link
                      href={`/orders/${ret.order_id}`}
                      className="font-semibold text-zinc-900 hover:underline dark:text-zinc-50"
                    >
                      Order #{ret.order_ref}
                    </Link>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Requested {new Date(ret.created_at).toLocaleDateString()}
                      {ret.resolved_by && ` · handled by ${ret.resolved_by}`}
                    </p>
                  </div>
                  <ReturnStatusBadge status={ret.status} />
                </div>

                <ul className="mt-3 flex flex-col gap-1 text-sm text-zinc-700 dark:text-zinc-300">
                  {ret.items.map((item) => (
                    <li key={item.product_id}>
                      {item.name} × {item.quantity}{" "}
                      <span className="text-zinc-500 dark:text-zinc-400">
                        — {REASON_LABEL[item.reason] ?? item.reason}
                      </span>
                    </li>
                  ))}
                </ul>

                {ret.comment && (
                  <p className="mt-2 rounded-lg bg-zinc-50 p-3 text-sm text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                    “{ret.comment}”
                  </p>
                )}

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3 text-sm dark:border-zinc-800">
                  <span className="text-zinc-500 dark:text-zinc-400">
                    {ret.status === "refunded" ? "Refunded" : "Owed"}
                    {ret.status === "refunded" && ret.refund_method && ` via ${ret.refund_method}`}
                    {ret.status === "refunded" && (ret.restocked ? " · restocked" : " · not restocked")}
                  </span>
                  <PriceTag
                    price={ret.status === "refunded" ? ret.refund_amount : ret.refund_estimate}
                    className="font-semibold text-zinc-900 dark:text-zinc-50"
                  />
                </div>

                {ret.status === "refunded" && (
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                    {ret.refund_breakdown.goods.toFixed(2)} goods
                    {ret.refund_breakdown.discount_share > 0 &&
                      ` − ${ret.refund_breakdown.discount_share.toFixed(2)} discount`}
                    {ret.refund_breakdown.tax_share > 0 && ` + ${ret.refund_breakdown.tax_share.toFixed(2)} tax`}
                    {ret.refund_breakdown.shipping_refund > 0 &&
                      ` + ${ret.refund_breakdown.shipping_refund.toFixed(2)} shipping`}
                  </p>
                )}

                {(ret.status === "requested" || ret.status === "approved") && (
                  <div className="mt-4 flex flex-col gap-3 border-t border-zinc-100 pt-3 dark:border-zinc-800">
                    <input
                      type="text"
                      value={notes[ret.id] ?? ""}
                      onChange={(e) => setNotes({ ...notes, [ret.id]: e.target.value })}
                      placeholder="Note to the customer (shown to them verbatim)"
                      className="rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
                    />

                    {ret.status === "requested" ? (
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => act(ret.id, "approve", { note: notes[ret.id] ?? "" })}
                          className="rounded-full bg-amber-600 px-5 py-2 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => act(ret.id, "reject", { note: notes[ret.id] ?? "" })}
                          className="rounded-full border border-red-300 px-5 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/30"
                        >
                          Decline
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-3">
                        <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                          <input
                            type="checkbox"
                            checked={shouldRestock}
                            onChange={(e) => setRestock({ ...restock, [ret.id]: e.target.checked })}
                            className="h-4 w-4 accent-amber-600"
                          />
                          Put the items back in stock
                        </label>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            act(ret.id, "refund", {
                              note: notes[ret.id] ?? "",
                              restock: shouldRestock,
                            })
                          }
                          className="rounded-full bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                        >
                          {busy ? "Refunding…" : `Refund $${ret.refund_estimate.toFixed(2)}`}
                        </button>
                      </div>
                    )}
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
