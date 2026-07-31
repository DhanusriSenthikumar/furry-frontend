"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError } from "@/lib/api";
import PriceTag from "@/components/PriceTag";
import type { ReturnEligibility, ReturnReason, ReturnRequest } from "@/lib/types";

const REASONS: { value: ReturnReason; label: string }[] = [
  { value: "damaged", label: "Arrived damaged" },
  { value: "wrong_item", label: "Wrong item sent" },
  { value: "not_as_described", label: "Not as described" },
  { value: "no_longer_needed", label: "No longer needed" },
  { value: "arrived_late", label: "Arrived too late" },
  { value: "other", label: "Something else" },
];

/** Per-line state: how many to send back, and why. */
type Selection = { quantity: number; reason: ReturnReason };

export default function ReturnRequestPage() {
  const { id } = useParams<{ id: string }>();
  const { user, loading } = useAuth();
  const router = useRouter();

  const [eligibility, setEligibility] = useState<ReturnEligibility | null>(null);
  const [selections, setSelections] = useState<Record<string, Selection>>({});
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/login?next=/orders/${id}/return`);
    }
  }, [loading, user, router, id]);

  useEffect(() => {
    if (user) {
      api
        .get<ReturnEligibility>(`/returns/eligibility/${id}`)
        .then(setEligibility)
        .catch((err) => setLoadError(err instanceof ApiError ? err.message : "Could not load this order."));
    }
  }, [user, id]);

  function toggle(productId: string, returnable: number) {
    setSelections((current) => {
      const next = { ...current };
      if (next[productId]) {
        delete next[productId];
      } else {
        next[productId] = { quantity: returnable, reason: "damaged" };
      }
      return next;
    });
  }

  function update(productId: string, patch: Partial<Selection>) {
    setSelections((current) => ({ ...current, [productId]: { ...current[productId], ...patch } }));
  }

  const chosen = Object.entries(selections);
  // Mirrors the goods line of the server's refund maths. The real total —
  // including the coupon's share, tax, and shipping on a full return — is
  // computed by the backend and shown once the request is filed.
  const goodsTotal = chosen.reduce((sum, [productId, selection]) => {
    const item = eligibility?.items.find((i) => i.product_id === productId);
    return sum + (item ? item.price * selection.quantity : 0);
  }, 0);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const created = await api.post<ReturnRequest>("/returns", {
        order_id: id,
        items: chosen.map(([product_id, selection]) => ({
          product_id,
          quantity: selection.quantity,
          reason: selection.reason,
        })),
        comment,
      });
      router.push(`/returns?highlight=${created.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not submit this return.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading || !user || (!eligibility && !loadError)) {
    return <div className="px-4 py-16 text-center text-zinc-500 dark:text-zinc-400">Loading…</div>;
  }

  if (loadError) {
    return <div className="px-4 py-16 text-center text-red-600">{loadError}</div>;
  }

  if (!eligibility) {
    return null;
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6">
      <Link href={`/orders/${id}`} className="text-sm text-amber-700 hover:underline dark:text-amber-400">
        ← Back to order
      </Link>

      <h1 className="mt-4 text-2xl font-bold text-zinc-900 dark:text-zinc-50">Return items</h1>
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        Order #{id.slice(-8)}
        {eligibility.return_window_ends &&
          ` · window closes ${new Date(eligibility.return_window_ends).toLocaleDateString()}`}
      </p>

      {!eligibility.can_return ? (
        <div className="mt-8 rounded-xl border border-zinc-200 p-6 dark:border-zinc-800">
          <p className="text-sm text-zinc-700 dark:text-zinc-300">{eligibility.reason}.</p>
          <Link
            href="/returns"
            className="mt-4 inline-block text-sm font-semibold text-amber-700 hover:underline dark:text-amber-400"
          >
            View your returns →
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
          {eligibility.items.map((item) => {
            const selection = selections[item.product_id];
            const exhausted = item.quantity_returnable === 0;

            return (
              <div
                key={item.product_id}
                className={`rounded-xl border p-4 ${
                  selection
                    ? "border-amber-400 bg-amber-50/50 dark:border-amber-900/60 dark:bg-amber-950/20"
                    : "border-zinc-200 dark:border-zinc-800"
                } ${exhausted ? "opacity-60" : ""}`}
              >
                <label className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={Boolean(selection)}
                    disabled={exhausted}
                    onChange={() => toggle(item.product_id, item.quantity_returnable)}
                    className="mt-1 h-4 w-4 accent-amber-600"
                  />
                  <span className="flex-1">
                    <span className="block font-medium text-zinc-900 dark:text-zinc-50">{item.name}</span>
                    <span className="block text-sm text-zinc-500 dark:text-zinc-400">
                      <PriceTag price={item.price} className="inline" /> each ·{" "}
                      {exhausted
                        ? "already returned"
                        : `${item.quantity_returnable} of ${item.quantity_ordered} returnable`}
                    </span>
                  </span>
                </label>

                {selection && (
                  <div className="mt-3 flex flex-wrap items-center gap-3 pl-7">
                    <label className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                      Quantity
                      <select
                        value={selection.quantity}
                        onChange={(e) => update(item.product_id, { quantity: Number(e.target.value) })}
                        className="rounded-lg border border-zinc-300 px-2 py-1 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
                      >
                        {Array.from({ length: item.quantity_returnable }, (_, n) => n + 1).map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="flex flex-1 items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                      Reason
                      <select
                        value={selection.reason}
                        onChange={(e) =>
                          update(item.product_id, { reason: e.target.value as ReturnReason })
                        }
                        className="flex-1 rounded-lg border border-zinc-300 px-2 py-1 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
                      >
                        {REASONS.map((reason) => (
                          <option key={reason.value} value={reason.value}>
                            {reason.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                )}
              </div>
            );
          })}

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Anything else we should know? <span className="font-normal text-zinc-500">(optional)</span>
            </span>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              placeholder="Tell us what went wrong…"
              className="rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
            />
          </label>

          {chosen.length > 0 && (
            <div className="rounded-xl border border-zinc-200 p-4 text-sm dark:border-zinc-800">
              <div className="flex items-center justify-between">
                <span className="text-zinc-600 dark:text-zinc-400">Value of items returned</span>
                <PriceTag price={goodsTotal} className="font-semibold text-zinc-900 dark:text-zinc-50" />
              </div>
              <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                Your refund is worked out when you submit — any discount you used is applied
                proportionally, tax comes back with it, and delivery is refunded if you return
                everything.
              </p>
            </div>
          )}

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={submitting || chosen.length === 0}
            className="w-fit rounded-full bg-amber-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-amber-700 disabled:opacity-60"
          >
            {submitting ? "Submitting…" : "Request return"}
          </button>
        </form>
      )}
    </div>
  );
}
