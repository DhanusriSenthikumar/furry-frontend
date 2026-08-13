import type { OrderStatus } from "@/lib/types";

/**
 * How an order status is written and coloured, everywhere it appears.
 *
 * The status is stored as a snake_case enum, which is the right shape for an
 * API and the wrong shape for a customer — "pending_payment" is a database
 * value, not a sentence. Every surface reads its wording from here so the order
 * list, the order page, the timeline, and the admin queue can never describe
 * the same order three different ways.
 *
 * Tailwind only sees complete literal strings, so the classes stay spelled out.
 */
type StatusPresentation = {
  /** What the customer reads. */
  label: string;
  /** What the timeline calls it — a moment rather than a state. */
  event: string;
  tone: string;
};

const STATUS: Record<OrderStatus, StatusPresentation> = {
  pending_payment: {
    label: "Awaiting payment",
    event: "Order placed",
    tone: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
  },
  paid: {
    label: "Paid",
    event: "Payment received",
    tone: "bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-400",
  },
  processing: {
    label: "Being packed",
    event: "Processing",
    tone: "bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-400",
  },
  shipped: {
    label: "On its way",
    event: "Shipped",
    tone: "bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400",
  },
  delivered: {
    label: "Delivered",
    event: "Delivered",
    tone: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
  },
  cancelled: {
    label: "Cancelled",
    event: "Cancelled",
    tone: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
  },
  payment_failed: {
    label: "Payment failed",
    event: "Payment failed",
    tone: "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400",
  },
  refunded: {
    label: "Refunded",
    event: "Refunded",
    tone: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
  },
};

/** Falls back to a de-underscored version so an unknown status still reads. */
export function orderStatus(status: OrderStatus | string): StatusPresentation {
  return (
    STATUS[status as OrderStatus] ?? {
      label: String(status).replace(/_/g, " "),
      event: String(status).replace(/_/g, " "),
      tone: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
    }
  );
}

/** A one-line summary of what an order contains, for a list row. */
export function summariseItems(items: { name: string; quantity: number }[]): string {
  if (items.length === 0) return "No items";
  const units = items.reduce((total, item) => total + item.quantity, 0);
  const first = items[0].name;
  if (items.length === 1) return items[0].quantity > 1 ? `${first} ×${items[0].quantity}` : first;
  return `${first} and ${items.length - 1} more · ${units} items`;
}
