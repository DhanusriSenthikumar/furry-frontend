"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import type { Order, PaymentGateway } from "@/lib/types";

type StripeIntent = { payment_id: string; client_secret: string };
type RazorpayOrder = { payment_id: string; razorpay_order_id: string; amount: number; currency: string; key_id: string };

const GATEWAYS: { value: PaymentGateway; label: string; description: string }[] = [
  { value: "cod", label: "Cash on Delivery", description: "Pay in cash when your order arrives." },
  { value: "stripe", label: "Card via Stripe", description: "Pay by card using Stripe." },
  { value: "razorpay", label: "Razorpay", description: "Pay via UPI, cards, or netbanking through Razorpay." },
];

export default function PaymentStep({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [selected, setSelected] = useState<PaymentGateway>("cod");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleConfirm() {
    setError(null);
    setInfo(null);
    setSubmitting(true);
    try {
      if (selected === "cod") {
        await api.post<Order>("/payments/cod/confirm", { order_id: orderId });
        router.push(`/orders/${orderId}`);
        return;
      }

      if (selected === "stripe") {
        const intent = await api.post<StripeIntent>("/payments/stripe/create-intent", { order_id: orderId });
        setInfo(
          `Stripe payment intent created (id: ${intent.payment_id}). In a live environment this would open Stripe's card form to complete the charge.`
        );
        return;
      }

      const razorpayOrder = await api.post<RazorpayOrder>("/payments/razorpay/create-order", { order_id: orderId });
      setInfo(
        `Razorpay order created (id: ${razorpayOrder.razorpay_order_id}). In a live environment this would open Razorpay's checkout widget to complete the payment.`
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not start payment.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Choose a payment method</h2>

      <div className="flex flex-col gap-2">
        {GATEWAYS.map((gateway) => (
          <label
            key={gateway.value}
            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${
              selected === gateway.value
                ? "border-amber-500 bg-amber-50 dark:bg-amber-950"
                : "border-zinc-200 dark:border-zinc-800"
            }`}
          >
            <input
              type="radio"
              name="gateway"
              className="mt-1"
              checked={selected === gateway.value}
              onChange={() => {
                setSelected(gateway.value);
                setInfo(null);
                setError(null);
              }}
            />
            <div>
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">{gateway.label}</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{gateway.description}</p>
            </div>
          </label>
        ))}
      </div>

      {/* A card gateway that isn't accepting payments is the store's problem,
          not the customer's — so this names the one thing they can act on
          rather than explaining what is misconfigured behind it. */}
      {error && (
        <p className="text-sm text-red-600">
          {error}
          {(selected === "stripe" || selected === "razorpay") &&
            " — card payment is unavailable right now. You can pay with Cash on Delivery instead."}
        </p>
      )}
      {info && <p className="text-sm text-zinc-700 dark:text-zinc-300">{info}</p>}

      <button
        type="button"
        onClick={handleConfirm}
        disabled={submitting}
        className="w-fit rounded-full bg-amber-600 px-6 py-3 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
      >
        {submitting ? "Processing…" : selected === "cod" ? "Confirm order" : "Start payment"}
      </button>
    </div>
  );
}
