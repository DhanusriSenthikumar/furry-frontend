"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { BellIcon } from "@/components/icons";
import { ACCENTS, type Accent } from "@/lib/accents";
import { api, ApiError } from "@/lib/api";
import type { StockAlertStatus } from "@/lib/types";

/**
 * The out-of-stock half of the buy box. Without it an empty shelf is a dead end
 * — the shopper leaves and we never learn they wanted it.
 */
export default function BackInStockButton({
  productId,
  accent = "amber",
}: {
  productId: string;
  accent?: Accent;
}) {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [status, setStatus] = useState<StockAlertStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    api
      .get<StockAlertStatus>(`/products/${productId}/stock-alert`)
      .then(setStatus)
      .catch(() => setStatus(null));
  }, [productId]);

  // Re-runs on sign-in, because `subscribed` is answered per user.
  useEffect(load, [load, user]);

  async function handleClick() {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }

    setBusy(true);
    setError(null);
    try {
      if (status?.subscribed) {
        await api.delete(`/products/${productId}/stock-alert`);
        setStatus((s) => (s ? { ...s, subscribed: false, waiting: Math.max(0, s.waiting - 1) } : s));
      } else {
        setStatus(await api.post<StockAlertStatus>(`/products/${productId}/stock-alert`));
      }
    } catch (err) {
      // The usual 400 here is the happy one: it came back into stock while the
      // page was open. Say so rather than reporting a failure.
      setError(
        err instanceof ApiError && err.status === 400
          ? "Good news — this is back in stock. Refresh to add it to your cart."
          : "Could not update your alert. Please try again."
      );
    } finally {
      setBusy(false);
    }
  }

  const subscribed = status?.subscribed ?? false;
  const waiting = status?.waiting ?? 0;
  const classes = ACCENTS[accent];

  return (
    <div className="flex flex-col gap-1.5">
      <button
        type="button"
        onClick={handleClick}
        disabled={busy}
        aria-pressed={subscribed}
        className={`inline-flex w-fit items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors disabled:opacity-60 ${
          subscribed
            ? classes.soft
            : `border-zinc-300 text-zinc-700 dark:border-zinc-700 dark:text-zinc-200 ${classes.outlineHover}`
        }`}
      >
        <BellIcon filled={subscribed} />
        {subscribed ? "We'll email you" : "Email me when it's back"}
      </button>

      {error ? (
        <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
      ) : subscribed ? (
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          One email when it&apos;s back, then we&apos;ll stop. Tap again to cancel.
        </p>
      ) : (
        waiting > 0 && (
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {waiting} {waiting === 1 ? "person is" : "people are"} waiting for this.
          </p>
        )
      )}
    </div>
  );
}
