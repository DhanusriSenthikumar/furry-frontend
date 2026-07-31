"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import PriceTag from "@/components/PriceTag";
import ReturnStatusBadge from "@/components/ReturnStatusBadge";
import type { ReturnRequest } from "@/lib/types";

function ReturnsList() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  // Set by the request form so the return you just filed is easy to spot.
  const highlight = searchParams.get("highlight");
  const [returns, setReturns] = useState<ReturnRequest[] | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login?next=/returns");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (user) {
      api.get<ReturnRequest[]>("/returns").then(setReturns).catch(() => setReturns([]));
    }
  }, [user]);

  if (loading || !user || returns === null) {
    return <div className="px-4 py-16 text-center text-zinc-500 dark:text-zinc-400">Loading…</div>;
  }

  if (returns.length === 0) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-4 px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">No returns</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          You can start one from any delivered order.
        </p>
        <Link
          href="/orders"
          className="rounded-full bg-amber-600 px-6 py-3 text-sm font-semibold text-white hover:bg-amber-700"
        >
          View your orders
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Your returns</h1>

      <div className="mt-8 flex flex-col gap-4">
        {returns.map((ret) => (
          <div
            key={ret.id}
            className={`rounded-xl border p-4 ${
              ret.id === highlight
                ? "border-amber-400 dark:border-amber-900/60"
                : "border-zinc-200 dark:border-zinc-800"
            }`}
          >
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
                </p>
              </div>
              <ReturnStatusBadge status={ret.status} />
            </div>

            <ul className="mt-3 flex flex-col gap-1 text-sm text-zinc-700 dark:text-zinc-300">
              {ret.items.map((item) => (
                <li key={item.product_id}>
                  {item.name} × {item.quantity}
                </li>
              ))}
            </ul>

            <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-3 text-sm dark:border-zinc-800">
              <span className="text-zinc-500 dark:text-zinc-400">
                {ret.status === "refunded" ? "Refunded" : "Estimated refund"}
              </span>
              <PriceTag
                price={ret.status === "refunded" ? ret.refund_amount : ret.refund_estimate}
                className="font-semibold text-zinc-900 dark:text-zinc-50"
              />
            </div>

            {ret.resolution_note && (
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{ret.resolution_note}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ReturnsPage() {
  // useSearchParams needs a Suspense boundary above it.
  return (
    <Suspense fallback={<div className="px-4 py-16 text-center text-zinc-500 dark:text-zinc-400">Loading…</div>}>
      <ReturnsList />
    </Suspense>
  );
}
