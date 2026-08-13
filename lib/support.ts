import type { TicketCategory, TicketPriority, TicketStatus } from "@/lib/types";

/**
 * Shared presentation for support tickets.
 *
 * Lives here rather than beside either screen because the customer's thread and
 * the staff queue must agree on what "pending" looks like — a ticket that reads
 * as one colour to the customer and another to whoever is answering it is a
 * support problem of its own.
 *
 * Tailwind only sees complete literal strings, so these stay spelled out.
 */
export const TICKET_STATUS_TONE: Record<TicketStatus, string> = {
  open: "bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-400",
  pending: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
  resolved: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
  closed: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
};

/** Priority is staff-only, so these read as a triage signal rather than a badge. */
export const TICKET_PRIORITY_TONE: Record<TicketPriority, string> = {
  low: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
  normal: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
  high: "bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-400",
  urgent: "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400",
};

export const TICKET_CATEGORIES: { value: TicketCategory; label: string }[] = [
  { value: "order", label: "An order" },
  { value: "delivery", label: "Delivery" },
  { value: "refund", label: "Refund or return" },
  { value: "product", label: "A product" },
  { value: "account", label: "My account" },
  { value: "other", label: "Something else" },
];

export const TICKET_STATUSES: TicketStatus[] = ["open", "pending", "resolved", "closed"];
export const TICKET_PRIORITIES: TicketPriority[] = ["low", "normal", "high", "urgent"];

/** How the "who owes a reply" column reads to staff. */
export function awaitingLabel(awaiting: string): string {
  if (awaiting === "staff") return "Waiting on us";
  if (awaiting === "customer") return "Waiting on customer";
  return "No reply needed";
}
