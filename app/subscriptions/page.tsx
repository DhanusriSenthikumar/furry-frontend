"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError } from "@/lib/api";
import { relativeDay, formatDate } from "@/lib/dates";
import PriceTag from "@/components/PriceTag";
import { PauseIcon, PlayIcon, RepeatIcon, SkipIcon, TrashIcon } from "@/components/icons";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import ListSkeleton from "@/components/ListSkeleton";
import type { Subscription } from "@/lib/types";

const STATUS_TONE: Record<string, string> = {
  active: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
  paused: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
  cancelled: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
};

/** "Every 30 days" reads better than "30-day interval" on a card. */
function cadence(days: number) {
  if (days === 7) return "Every week";
  if (days === 14) return "Every 2 weeks";
  if (days === 30) return "Every month";
  if (days % 30 === 0) return `Every ${days / 30} months`;
  if (days % 7 === 0) return `Every ${days / 7} weeks`;
  return `Every ${days} days`;
}

function SubscriptionCard({
  subscription,
  onAction,
  busy,
}: {
  subscription: Subscription;
  onAction: (action: string, subscription: Subscription) => void;
  busy: boolean;
}) {
  const active = subscription.status === "active";

  return (
    <article className="rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800">
      <div className="flex gap-4">
        {subscription.product_image ? (
          <Image
            src={subscription.product_image}
            alt=""
            width={72}
            height={72}
            className="h-18 w-18 shrink-0 rounded-xl object-cover"
          />
        ) : (
          <span className="flex h-18 w-18 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-400 dark:bg-zinc-800">
            <RepeatIcon className="h-6 w-6" />
          </span>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <Link
                href={`/products/${subscription.product_slug}`}
                className="font-semibold text-zinc-900 hover:underline dark:text-white"
              >
                {subscription.product_name}
              </Link>
              <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">
                {cadence(subscription.interval_days)} · Qty {subscription.quantity}
              </p>
            </div>
            <span
              className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                STATUS_TONE[subscription.status] ?? STATUS_TONE.cancelled
              }`}
            >
              {subscription.status}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
            <span className="text-zinc-600 dark:text-zinc-400">
              Next delivery:{" "}
              <strong className="font-semibold text-zinc-900 dark:text-white">
                {active && subscription.next_delivery_at
                  ? `${relativeDay(subscription.next_delivery_at)} (${formatDate(subscription.next_delivery_at)})`
                  : "—"}
              </strong>
            </span>
            <span className="text-zinc-600 dark:text-zinc-400">
              Per delivery: <PriceTag price={subscription.estimated_total} className="font-semibold text-zinc-900 dark:text-white" />{" "}
              <span className="text-xs text-emerald-600 dark:text-emerald-400">
                ({subscription.discount_percent}% off)
              </span>
            </span>
          </div>

          {subscription.orders_placed > 0 && (
            <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">
              {subscription.orders_placed} delivered so far
              {subscription.last_ordered_at && ` · last on ${formatDate(subscription.last_ordered_at)}`}
            </p>
          )}

          {/* Surfaced rather than hidden: a plan that silently stopped
              delivering is the worst possible failure mode for this feature. */}
          {subscription.last_error && (
            <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
              {subscription.last_error}
              {subscription.status === "paused" && " — resume when you're ready."}
            </p>
          )}

          {active && !subscription.in_stock && !subscription.last_error && (
            <p className="mt-3 rounded-lg bg-zinc-50 px-3 py-2 text-xs text-zinc-600 dark:bg-zinc-800/60 dark:text-zinc-400">
              Out of stock right now. We&apos;ll place the order as soon as it&apos;s back.
            </p>
          )}
        </div>
      </div>

      {subscription.status !== "cancelled" && (
        <div className="mt-4 flex flex-wrap gap-2 border-t border-zinc-100 pt-4 dark:border-zinc-800">
          {active ? (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={() => onAction("skip", subscription)}
                className="flex items-center gap-1.5 rounded-full border border-zinc-300 px-3.5 py-2 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <SkipIcon className="h-3.5 w-3.5" />
                Skip next
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => onAction("pause", subscription)}
                className="flex items-center gap-1.5 rounded-full border border-zinc-300 px-3.5 py-2 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <PauseIcon className="h-3.5 w-3.5" />
                Pause
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={() => onAction("resume", subscription)}
              className="flex items-center gap-1.5 rounded-full bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-amber-700 disabled:opacity-50"
            >
              <PlayIcon className="h-3.5 w-3.5" />
              Resume
            </button>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={() => onAction("cancel", subscription)}
            className="ml-auto flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50 disabled:opacity-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
          >
            <TrashIcon className="h-3.5 w-3.5" />
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}

export default function SubscriptionsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [subscriptions, setSubscriptions] = useState<Subscription[] | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login?next=/subscriptions");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (user) {
      api.get<Subscription[]>("/subscriptions").then(setSubscriptions).catch(() => setSubscriptions([]));
    }
  }, [user]);

  async function handleAction(action: string, subscription: Subscription) {
    if (action === "cancel" && !window.confirm(`Cancel your ${subscription.product_name} subscription?`)) {
      return;
    }

    setBusyId(subscription.id);
    setError(null);
    try {
      // The server answers with the updated plan, so the card is replaced with
      // the truth rather than a guess at what the action did.
      const updated =
        action === "cancel"
          ? await api.delete<Subscription>(`/subscriptions/${subscription.id}`)
          : await api.post<Subscription>(`/subscriptions/${subscription.id}/${action}`);

      setSubscriptions((prev) =>
        (prev ?? []).map((s) => (s.id === updated.id ? updated : s)).filter((s) => s.status !== "cancelled")
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusyId(null);
    }
  }

  if (loading || !user || subscriptions === null) {
    return <ListSkeleton rows={2} rowClassName="h-44" />;
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
      <PageHeader
        title="Subscriptions"
        subtitle="Repeat deliveries, on your schedule. Pause, skip, or cancel any time — nothing is charged automatically."
        backHref="/account"
      />

      {error && (
        <p className="mb-4 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-400">
          {error}
        </p>
      )}

      {subscriptions.length === 0 ? (
        <EmptyState
          icon={<RepeatIcon className="h-6 w-6" />}
          title="No subscriptions yet"
          body="Set up repeat delivery on the things that run out — food, litter, treatments — and save on every order. Look for “Subscribe & Save” on any product page."
          actionHref="/products"
          actionLabel="Browse products"
        />
      ) : (
      <div className="flex flex-col gap-4">
        {subscriptions.map((subscription) => (
          <SubscriptionCard
            key={subscription.id}
            subscription={subscription}
            onAction={handleAction}
            busy={busyId === subscription.id}
          />
        ))}
      </div>
      )}
    </div>
  );
}
