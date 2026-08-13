"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import PriceTag from "@/components/PriceTag";
import ReturnStatusBadge from "@/components/ReturnStatusBadge";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import ListSkeleton from "@/components/ListSkeleton";
import { ReturnIcon } from "@/components/icons";
import { formatDate } from "@/lib/dates";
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
    return <ListSkeleton rows={2} />;
  }

  if (returns.length === 0) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
        <PageHeader title="Returns" backHref="/account" />
        <EmptyState
          icon={<ReturnIcon className="h-6 w-6" />}
          title="No returns"
          body="If something isn't right, you can start a return from any delivered order and follow the refund here."
          actionHref="/orders"
          actionLabel="View your orders"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
      <PageHeader
        title="Returns"
        subtitle={`${returns.length} return${returns.length === 1 ? "" : "s"} on your account.`}
        backHref="/account"
      />

      <div className="flex flex-col gap-3">
        {returns.map((ret) => (
          <div
            key={ret.id}
            className={`rounded-2xl border bg-white p-5 dark:bg-zinc-900/50 ${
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
                  Requested {formatDate(ret.created_at)}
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
