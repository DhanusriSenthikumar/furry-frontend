import type { StatusHistoryEntry } from "@/lib/types";

const STATUS_LABEL: Record<string, string> = {
  pending_payment: "Order placed",
  paid: "Payment received",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  payment_failed: "Payment failed",
  refunded: "Refunded",
};

export default function OrderStatusTimeline({ history }: { history: StatusHistoryEntry[] }) {
  return (
    <ol className="flex flex-col gap-4">
      {history.map((entry, index) => (
        <li key={index} className="flex gap-3">
          <div className="flex flex-col items-center">
            <span
              className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                index === history.length - 1 ? "bg-amber-600" : "bg-zinc-300 dark:bg-zinc-600"
              }`}
            />
            {index < history.length - 1 && <span className="w-px flex-1 bg-zinc-200 dark:bg-zinc-700" />}
          </div>
          <div className="pb-2">
            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              {STATUS_LABEL[entry.status] ?? entry.status}
            </p>
            {entry.note && <p className="text-sm text-zinc-600 dark:text-zinc-400">{entry.note}</p>}
            <p className="text-xs text-zinc-400 dark:text-zinc-500">{new Date(entry.at).toLocaleString()}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
