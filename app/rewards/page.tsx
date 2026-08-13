"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/dates";
import { GiftIcon, SparkleIcon, TrophyIcon } from "@/components/icons";
import PageHeader from "@/components/PageHeader";
import type { LoyaltyEntry, LoyaltySummary } from "@/lib/types";

/**
 * Tier colours. Spelled out rather than interpolated so Tailwind sees the
 * complete class names, the same rule the accent tables follow.
 */
const TIER_TONE: Record<string, string> = {
  bronze: "from-amber-700 to-amber-900",
  silver: "from-zinc-400 to-zinc-600",
  gold: "from-amber-400 to-amber-600",
  platinum: "from-violet-500 to-indigo-600",
};

/** Positive movements read as a gain, negative as a spend. */
function entryTone(points: number) {
  return points > 0
    ? "text-emerald-600 dark:text-emerald-400"
    : "text-zinc-500 dark:text-zinc-400";
}

function HistoryRow({ entry }: { entry: LoyaltyEntry }) {
  return (
    <li className="flex items-center justify-between gap-4 border-b border-zinc-100 py-3 last:border-0 dark:border-zinc-800/70">
      <div className="min-w-0">
        <p className="truncate text-sm text-zinc-800 dark:text-zinc-200">{entry.reason}</p>
        <p className="text-xs text-zinc-400 dark:text-zinc-500">{formatDate(entry.created_at)}</p>
      </div>
      <span className={`shrink-0 text-sm font-semibold tabular-nums ${entryTone(entry.points)}`}>
        {entry.points > 0 ? "+" : ""}
        {entry.points.toLocaleString("en-US")}
      </span>
    </li>
  );
}

export default function RewardsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [summary, setSummary] = useState<LoyaltySummary | null>(null);
  const [history, setHistory] = useState<LoyaltyEntry[] | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login?next=/rewards");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    api.get<LoyaltySummary>("/rewards").then(setSummary).catch(() => setSummary(null));
    api
      .get<LoyaltyEntry[]>("/rewards/history?page_size=50")
      .then(setHistory)
      .catch(() => setHistory([]));
  }, [user]);

  if (loading || !user || !summary) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6">
        <div className="h-9 w-48 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-800" />
        <div className="mt-8 h-44 animate-pulse rounded-2xl bg-zinc-100 dark:bg-zinc-800" />
        <div className="mt-6 h-64 animate-pulse rounded-2xl bg-zinc-100 dark:bg-zinc-800" />
      </div>
    );
  }

  const { standing } = summary;
  const pointsPerDollar = summary.points_per_currency;
  const earnRate = Math.round(pointsPerDollar * standing.multiplier);

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6">
      <PageHeader
        title="Rewards"
        subtitle="Earn points on everything you buy, then spend them at checkout."
        backHref="/account"
      />

      {/* Balance and tier — the two numbers the page exists to answer. */}
      <section
        className={`overflow-hidden rounded-2xl bg-linear-to-br ${
          TIER_TONE[standing.tier] ?? TIER_TONE.bronze
        } p-6 text-white shadow-sm sm:p-8`}
      >
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-white/70">Points balance</p>
            <p className="mt-1 text-4xl font-extrabold tabular-nums sm:text-5xl">
              {summary.balance.toLocaleString("en-US")}
            </p>
            <p className="mt-1 text-sm text-white/80">
              Worth ${summary.balance_value.toFixed(2)} off your next order
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 backdrop-blur-sm">
            <TrophyIcon className="h-4.5 w-4.5" />
            <span className="text-sm font-bold">{standing.label} member</span>
          </div>
        </div>

        {standing.next_tier ? (
          <div className="mt-7">
            <div className="flex items-center justify-between text-xs font-medium text-white/80">
              <span>
                {standing.points_to_next_tier.toLocaleString("en-US")} points to {standing.next_tier_label}
              </span>
              <span className="tabular-nums">{standing.progress_percent}%</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/25">
              <div
                className="h-full rounded-full bg-white transition-[width] duration-500"
                style={{ width: `${standing.progress_percent}%` }}
              />
            </div>
          </div>
        ) : (
          <p className="mt-7 text-sm text-white/80">
            You&apos;ve reached the top tier — you earn at the highest rate we offer.
          </p>
        )}
      </section>

      {/* How it works, quoted from the server's own rate card so nothing here
          can promise a rate the checkout won't honour. */}
      <section className="mt-6 grid gap-3 sm:grid-cols-3">
        {[
          {
            Icon: SparkleIcon,
            title: `${earnRate} points per $1`,
            body:
              standing.multiplier > 1
                ? `Includes your ${standing.label} multiplier of ${standing.multiplier}×.`
                : "Credited once your order is delivered.",
          },
          {
            Icon: GiftIcon,
            title: `${summary.points_per_redeemed_currency.toLocaleString("en-US")} points = $1`,
            body: `Redeem from ${summary.min_redemption.toLocaleString("en-US")} points at checkout.`,
          },
          {
            Icon: TrophyIcon,
            title: "Tiers never expire",
            body: "Status is earned on lifetime points, so spending never costs you it.",
          },
        ].map(({ Icon, title, body }) => (
          <div
            key={title}
            className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/40"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
              <Icon className="h-4.5 w-4.5" />
            </span>
            <p className="mt-3 text-sm font-bold text-zinc-900 dark:text-white">{title}</p>
            <p className="mt-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">{body}</p>
          </div>
        ))}
      </section>

      <section className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Points history</h2>
          <Link
            href="/account/referrals"
            className="text-sm font-semibold text-amber-700 hover:underline dark:text-amber-400"
          >
            Earn more by inviting a friend →
          </Link>
        </div>

        <div className="mt-3 rounded-2xl border border-zinc-200 px-5 dark:border-zinc-800">
          {history === null ? (
            <div className="py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">Loading…</div>
          ) : history.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">No points yet</p>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Your first delivered order will start the balance off.
              </p>
              <Link
                href="/products"
                className="mt-4 inline-block rounded-full bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-amber-700"
              >
                Start shopping
              </Link>
            </div>
          ) : (
            <ul>
              {history.map((entry) => (
                <HistoryRow key={entry.id} entry={entry} />
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
