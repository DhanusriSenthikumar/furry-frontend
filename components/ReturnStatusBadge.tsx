import type { ReturnStatus } from "@/lib/types";

const STYLES: Record<ReturnStatus, { label: string; className: string }> = {
  requested: {
    label: "Awaiting review",
    className: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  },
  approved: {
    label: "Approved",
    className: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  },
  rejected: {
    label: "Declined",
    className: "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-400",
  },
  refunded: {
    label: "Refunded",
    className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400",
  },
};

export default function ReturnStatusBadge({ status }: { status: ReturnStatus }) {
  const style = STYLES[status];
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${style.className}`}>{style.label}</span>
  );
}
