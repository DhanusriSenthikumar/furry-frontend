"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError } from "@/lib/api";
import { ACCENTS, type Accent } from "@/lib/accents";
import { CheckIcon, RepeatIcon } from "@/components/icons";
import type { Address, SubscriptionOffer } from "@/lib/types";

/**
 * The Subscribe & Save box on a product page.
 *
 * Pet food, litter and treatments get bought on a rhythm. The pitch — the
 * discount and the price it lands at — is shown to signed-out visitors too,
 * because it is a reason to sign up rather than a reward for having done so.
 *
 * Everything numeric here comes from the server's offer, so the saving quoted
 * on the page is the one the subscription is actually created with.
 */
export default function SubscribeAndSave({
  productId,
  inStock,
  accent = "amber",
}: {
  productId: string;
  inStock: boolean;
  accent?: Accent;
}) {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const [offer, setOffer] = useState<SubscriptionOffer | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [intervalDays, setIntervalDays] = useState(30);
  const [quantity, setQuantity] = useState(1);
  const [addressId, setAddressId] = useState("");
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    api
      .get<SubscriptionOffer>(`/products/${productId}/subscription-offer`)
      .then(setOffer)
      .catch(() => setOffer(null));
  }, [productId]);

  // Re-runs on sign-in, because `subscribed` is answered per user.
  useEffect(load, [load, user]);

  useEffect(() => {
    if (!user || !open) return;
    api
      .get<Address[]>("/users/me/addresses")
      .then((list) => {
        setAddresses(list);
        setAddressId((current) => current || (list.find((a) => a.is_default) ?? list[0])?.id || "");
      })
      .catch(() => setAddresses([]));
  }, [user, open]);

  if (!offer || !offer.enabled) return null;

  const classes = ACCENTS[accent];

  async function handleSubscribe() {
    if (!user) {
      router.push(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }

    const address = addresses.find((a) => a.id === addressId);
    if (!address) {
      setError("Add a delivery address to your account first.");
      return;
    }

    setBusy(true);
    setError(null);
    try {
      await api.post("/subscriptions", {
        product_id: productId,
        quantity,
        interval_days: intervalDays,
        shipping_address: {
          name: address.name,
          line1: address.line1,
          line2: address.line2,
          city: address.city,
          state: address.state,
          zip: address.zip,
          phone: address.phone,
        },
      });
      router.push("/subscriptions");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not start the subscription.");
      setBusy(false);
    }
  }

  // Already on a plan for this product — point at it rather than offering a
  // second one, which is nearly always a mis-click.
  if (offer.subscribed) {
    return (
      <div className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 ${classes.soft}`}>
        <span className="flex items-center gap-2 text-sm font-semibold">
          <CheckIcon className="h-4 w-4" />
          You subscribe to this
        </span>
        <Link href="/subscriptions" className="shrink-0 text-xs font-semibold hover:underline">
          Manage
        </Link>
      </div>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`flex w-full items-center justify-between gap-3 rounded-xl border border-dashed px-4 py-3 text-left transition-colors border-zinc-300 dark:border-zinc-700 ${classes.outlineHover}`}
      >
        <span className="flex items-center gap-2.5">
          <RepeatIcon className="h-4.5 w-4.5 shrink-0 text-zinc-400" />
          <span>
            <span className="block text-sm font-semibold text-zinc-800 dark:text-zinc-200">
              Subscribe &amp; save {offer.discount_percent}%
            </span>
            <span className="block text-xs text-zinc-500 dark:text-zinc-400">
              ${offer.subscription_price.toFixed(2)} per delivery — cancel any time
            </span>
          </span>
        </span>
        <span className="shrink-0 text-xs font-bold text-emerald-600 dark:text-emerald-400">
          Save ${offer.saving_per_delivery.toFixed(2)}
        </span>
      </button>
    );
  }

  const selectClass =
    "w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50";

  return (
    <div className={`flex flex-col gap-3 rounded-xl border px-4 py-4 ${classes.soft}`}>
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-sm font-bold">Subscribe &amp; save {offer.discount_percent}%</span>
        <span className="text-sm font-bold">${(offer.subscription_price * quantity).toFixed(2)} / delivery</span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <label className="flex flex-col gap-1 text-xs font-semibold">
          Deliver
          <select
            value={intervalDays}
            onChange={(e) => setIntervalDays(Number(e.target.value))}
            className={selectClass}
          >
            {offer.intervals.map((option) => (
              <option key={option.days} value={option.days}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs font-semibold">
          Quantity
          <select value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} className={selectClass}>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      </div>

      {user && addresses.length > 0 && (
        <label className="flex flex-col gap-1 text-xs font-semibold">
          Deliver to
          <select value={addressId} onChange={(e) => setAddressId(e.target.value)} className={selectClass}>
            {addresses.map((address) => (
              <option key={address.id} value={address.id}>
                {address.label} — {address.line1}, {address.city}
              </option>
            ))}
          </select>
        </label>
      )}

      {user && addresses.length === 0 && (
        <p className="text-xs">
          <Link href="/account/addresses" className="font-semibold underline">
            Add a delivery address
          </Link>{" "}
          to set this up.
        </p>
      )}

      {!inStock && (
        <p className="text-xs">
          Out of stock today — we&apos;ll place the first order as soon as it&apos;s back.
        </p>
      )}

      {error && <p className="text-xs font-medium text-rose-700 dark:text-rose-400">{error}</p>}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleSubscribe}
          disabled={busy}
          className={`flex-1 rounded-lg px-4 py-2 text-sm font-semibold transition-colors disabled:opacity-50 ${classes.button}`}
        >
          {busy ? "Setting up…" : "Start subscription"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-700 transition-colors hover:bg-white/60 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          Cancel
        </button>
      </div>

      <p className="text-[11px] leading-relaxed opacity-80">
        Nothing is charged automatically — each delivery arrives as an order you approve. Pause, skip or
        cancel whenever you like.
      </p>
    </div>
  );
}
