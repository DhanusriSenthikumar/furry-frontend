"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { TrophyIcon } from "@/components/icons";
import type { RedemptionPreview } from "@/lib/types";

/**
 * Spend loyalty points at checkout.
 *
 * The ceiling comes from the server — the balance, the minimum, and the share
 * of the basket points are allowed to cover are all its business, not the
 * browser's. The slider is bounded by that answer so a customer is never
 * offered a redemption the order endpoint would then quietly clamp.
 *
 * `subtotal` is the basket *after* any coupon, matching what the server prices
 * the redemption against.
 */
export default function RewardsRedeemInput({
  subtotal,
  appliedPoints,
  pending,
  onApply,
  onRemove,
}: {
  subtotal: number;
  appliedPoints: number;
  pending: boolean;
  onApply: (points: number) => void;
  onRemove: () => void;
}) {
  const [preview, setPreview] = useState<RedemptionPreview | null>(null);
  const [points, setPoints] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .get<RedemptionPreview>(`/rewards/preview?subtotal=${subtotal.toFixed(2)}`)
      .then((data) => {
        if (cancelled) return;
        setPreview(data);
        // Default to spending everything allowed — that is what someone opening
        // this control almost always wants, and it is still one click to change.
        setPoints(data.max_points);
      })
      .catch(() => {
        if (!cancelled) setPreview(null);
      });
    return () => {
      cancelled = true;
    };
  }, [subtotal]);

  // Nothing to offer, and no reason to take up space saying so.
  if (!preview || (!preview.eligible && preview.balance === 0)) return null;

  // The redemption rate, derived from the ceiling the server just quoted rather
  // than hard-coded here — the rate is the backend's to set.
  const valueOf = (n: number) =>
    preview.max_points > 0 ? (n * preview.max_value) / preview.max_points : 0;

  if (appliedPoints > 0) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 dark:border-amber-900/50 dark:bg-amber-950/30">
        <span className="flex items-center gap-2 text-sm font-semibold text-amber-900 dark:text-amber-300">
          <TrophyIcon width={16} height={16} />
          {appliedPoints.toLocaleString("en-US")} points applied
        </span>
        <button
          type="button"
          onClick={onRemove}
          className="text-xs font-semibold text-amber-900 hover:underline dark:text-amber-300"
        >
          Remove
        </button>
      </div>
    );
  }

  if (!preview.eligible) {
    return (
      <div className="rounded-xl border border-zinc-200 px-4 py-3 dark:border-zinc-800">
        <p className="flex items-center gap-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
          <TrophyIcon width={16} height={16} className="text-amber-500" />
          {preview.balance.toLocaleString("en-US")} points
        </p>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{preview.reason}</p>
      </div>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center justify-between gap-3 rounded-xl border border-zinc-300 px-4 py-3 text-left transition-colors hover:border-amber-400 hover:bg-amber-50/40 dark:border-zinc-700 dark:hover:border-amber-900/60 dark:hover:bg-amber-500/4"
      >
        <span className="flex items-center gap-2 text-sm font-semibold text-zinc-800 dark:text-zinc-200">
          <TrophyIcon width={16} height={16} className="text-amber-500" />
          Use your {preview.balance.toLocaleString("en-US")} points
        </span>
        <span className="shrink-0 text-xs font-bold text-emerald-600 dark:text-emerald-400">
          Save up to ${preview.max_value.toFixed(2)}
        </span>
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-amber-300 bg-amber-50/50 px-4 py-3.5 dark:border-amber-900/50 dark:bg-amber-950/20">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-sm font-semibold text-zinc-900 dark:text-white">Redeem points</span>
        <span className="text-xs text-zinc-500 dark:text-zinc-400">
          {preview.balance.toLocaleString("en-US")} available
        </span>
      </div>

      <input
        type="range"
        min={0}
        max={preview.max_points}
        step={preview.min_redemption}
        value={points}
        onChange={(e) => setPoints(Number(e.target.value))}
        aria-label="Points to redeem"
        className="w-full accent-amber-600"
      />

      <div className="flex items-baseline justify-between gap-2">
        <span className="text-sm font-bold tabular-nums text-zinc-900 dark:text-white">
          {points.toLocaleString("en-US")} points
        </span>
        <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
          −${valueOf(points).toFixed(2)}
        </span>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          disabled={pending || points < preview.min_redemption}
          onClick={() => onApply(points)}
          className="flex-1 rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-amber-700 disabled:opacity-50"
        >
          {pending ? "Applying…" : "Apply"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-700 transition-colors hover:bg-white dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          Cancel
        </button>
      </div>

      <p className="text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
        Points come off after shipping and tax, so using them never costs you free delivery.{" "}
        <Link href="/rewards" className="font-semibold hover:underline">
          How rewards work
        </Link>
      </p>
    </div>
  );
}
