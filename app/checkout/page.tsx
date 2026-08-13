"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError } from "@/lib/api";
import PriceTag from "@/components/PriceTag";
import PaymentStep from "@/components/PaymentStep";
import OrderTotals from "@/components/OrderTotals";
import CouponInput from "@/components/CouponInput";
import RewardsRedeemInput from "@/components/RewardsRedeemInput";
import type { Address, Order, OrderQuote } from "@/lib/types";

const FIELDS: { key: keyof FormState; label: string; required?: boolean }[] = [
  { key: "name", label: "Full name", required: true },
  { key: "line1", label: "Address line 1", required: true },
  { key: "line2", label: "Address line 2" },
  { key: "city", label: "City", required: true },
  { key: "state", label: "State", required: true },
  { key: "zip", label: "ZIP code", required: true },
  { key: "phone", label: "Phone", required: true },
];

type FormState = {
  name: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
};

const EMPTY_FORM: FormState = { name: "", line1: "", line2: "", city: "", state: "", zip: "", phone: "" };

export default function CheckoutPage() {
  const { items, subtotal, clear } = useCart();
  const { user, loading } = useAuth();
  const router = useRouter();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);

  // Totals always come from the server so the customer is charged what they saw.
  const [quote, setQuote] = useState<OrderQuote | null>(null);
  const [couponCode, setCouponCode] = useState<string | null>(null);
  // Points the server confirmed it would take, which can be less than was asked
  // for — the basket may have shrunk since the slider was set.
  const [redeemPoints, setRedeemPoints] = useState(0);
  const [quoting, setQuoting] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login?next=/checkout");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (user) {
      api
        .get<Address[]>("/users/me/addresses")
        .then((list) => {
          setAddresses(list);
          const preferred = list.find((a) => a.is_default) ?? list[0];
          if (preferred) {
            setForm({
              name: preferred.name,
              line1: preferred.line1,
              line2: preferred.line2,
              city: preferred.city,
              state: preferred.state,
              zip: preferred.zip,
              phone: preferred.phone,
            });
          }
        })
        .catch(() => setAddresses([]));
    }
  }, [user]);

  const refreshQuote = useCallback(
    async (code: string | null, points: number) => {
      // An empty cart renders its own screen, so the stale quote is never shown.
      if (items.length === 0) return;
      setQuoting(true);
      try {
        const next = await api.post<OrderQuote>("/orders/quote", {
          items: items.map((item) => ({ product_id: item.product.id, quantity: item.quantity })),
          coupon_code: code,
          redeem_points: points,
        });
        setQuote(next);
        // The server is the authority on whether the code stuck, and on how many
        // points it was actually willing to take.
        setCouponCode(next.coupon_code);
        setRedeemPoints(next.redeem_points);
      } catch {
        setQuote(null);
      } finally {
        setQuoting(false);
      }
    },
    [items]
  );

  useEffect(() => {
    if (!user || order) return;
    // Totals are owned by the API; this re-syncs them whenever the cart changes.
    // The code and the points are passed as arguments rather than listed as
    // dependencies so applying either doesn't quote twice.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refreshQuote(couponCode, redeemPoints);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, order, refreshQuote]);

  if (!loading && !user) {
    return null;
  }

  if (order) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Complete your payment</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Order total: <PriceTag price={order.total} className="font-semibold" />
        </p>
        <div className="mt-6 rounded-xl border border-zinc-200 p-5 dark:border-zinc-800">
          <OrderTotals totals={order} />
        </div>
        <div className="mt-8">
          <PaymentStep orderId={order.id} />
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-4 px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Your cart is empty</h1>
        <Link href="/products" className="rounded-full bg-amber-600 px-6 py-3 text-sm font-semibold text-white hover:bg-amber-700">
          Shop products
        </Link>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const newOrder = await api.post<Order>("/orders", {
        items: items.map((item) => ({ product_id: item.product.id, quantity: item.quantity })),
        shipping_address: form,
        coupon_code: couponCode,
        redeem_points: redeemPoints,
      });
      await clear();
      setOrder(newOrder);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong placing your order.");
    } finally {
      setSubmitting(false);
    }
  }

  const payable = quote?.total ?? subtotal;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Checkout</h1>

      <div className="mt-8 grid grid-cols-1 gap-10 md:grid-cols-2">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Shipping address</h2>

          {addresses.length > 0 && (
            <select
              onChange={(e) => {
                const address = addresses.find((a) => a.id === e.target.value);
                if (address) {
                  setForm({
                    name: address.name,
                    line1: address.line1,
                    line2: address.line2,
                    city: address.city,
                    state: address.state,
                    zip: address.zip,
                    phone: address.phone,
                  });
                }
              }}
              className="rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
            >
              {addresses.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label} — {a.line1}, {a.city}
                </option>
              ))}
            </select>
          )}

          {FIELDS.map((field) => (
            <label key={field.key} className="flex flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">
              {field.label}
              <input
                type="text"
                required={field.required}
                value={form[field.key]}
                onChange={(e) => setForm((prev) => ({ ...prev, [field.key]: e.target.value }))}
                className="rounded-lg border border-zinc-300 px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
              />
            </label>
          ))}

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={submitting || quoting}
            className="mt-2 rounded-full bg-amber-600 px-6 py-3 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
          >
            {submitting ? "Placing order…" : `Continue to payment — $${payable.toFixed(2)}`}
          </button>
        </form>

        <div className="flex flex-col gap-4 rounded-xl border border-zinc-200 p-6 dark:border-zinc-800">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Order summary</h2>

          <div className="flex flex-col gap-2">
            {items.map((item) => (
              <div key={item.product.id} className="flex items-center justify-between text-sm">
                <span className="text-zinc-700 dark:text-zinc-300">
                  {item.product.name} × {item.quantity}
                </span>
                <PriceTag price={item.product.price * item.quantity} className="text-zinc-900 dark:text-zinc-50" />
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <CouponInput
              appliedCode={couponCode}
              error={quote?.coupon_error ?? null}
              pending={quoting}
              onApply={(code) => refreshQuote(code, redeemPoints)}
              onRemove={() => refreshQuote(null, redeemPoints)}
            />

            {/* Priced against the subtotal after any coupon, matching what the
                server redeems against — otherwise the ceiling shown here and
                the one it enforces would disagree. */}
            <RewardsRedeemInput
              subtotal={quote ? quote.subtotal - quote.discount : subtotal}
              appliedPoints={redeemPoints}
              pending={quoting}
              onApply={(points) => refreshQuote(couponCode, points)}
              onRemove={() => refreshQuote(couponCode, 0)}
            />
          </div>

          {quote && quote.amount_to_free_shipping > 0 && (
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
              Add <strong>${quote.amount_to_free_shipping.toFixed(2)}</strong> more to qualify for free shipping.
            </p>
          )}

          <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
            {quote ? (
              <OrderTotals totals={{ ...quote, coupon_code: couponCode }} />
            ) : (
              <p className="text-sm text-zinc-500 dark:text-zinc-400">Calculating totals…</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
