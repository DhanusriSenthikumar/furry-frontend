"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError } from "@/lib/api";
import { timeAgo } from "@/lib/dates";
import { ChatIcon, LifebuoyIcon } from "@/components/icons";
import { TICKET_CATEGORIES, TICKET_STATUS_TONE } from "@/lib/support";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import ListSkeleton from "@/components/ListSkeleton";
import type { Order, Ticket, TicketCategory, TicketSummary } from "@/lib/types";

const inputClass =
  "w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50";

function NewTicketForm({ onCreated }: { onCreated: () => void }) {
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState<TicketCategory>("order");
  const [orderId, setOrderId] = useState("");
  const [body, setBody] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    // Offered as a picker rather than a free-text reference so staff always get
    // an id that resolves, and the customer never has to find one.
    api.get<Order[]>("/orders").then(setOrders).catch(() => setOrders([]));
  }, []);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const ticket = await api.post<Ticket>("/support/tickets", {
        subject,
        category,
        body,
        order_id: orderId || null,
      });
      onCreated();
      // Straight into the thread — the customer has just written a message and
      // the next thing they want is to see it sent.
      router.push(`/support/${ticket.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not open the ticket. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800">
      <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Start a conversation</h2>

      <label className="flex flex-col gap-1.5 text-sm font-medium text-zinc-700 dark:text-zinc-300">
        What&apos;s it about?
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as TicketCategory)}
          className={inputClass}
        >
          {TICKET_CATEGORIES.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      {orders.length > 0 && (
        <label className="flex flex-col gap-1.5 text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Related order <span className="font-normal text-zinc-400">(optional)</span>
          <select value={orderId} onChange={(e) => setOrderId(e.target.value)} className={inputClass}>
            <option value="">Not about a specific order</option>
            {orders.map((order) => (
              <option key={order.id} value={order.id}>
                #{order.id.slice(-8)} — {order.items.length} item(s), ${order.total.toFixed(2)}
              </option>
            ))}
          </select>
        </label>
      )}

      <label className="flex flex-col gap-1.5 text-sm font-medium text-zinc-700 dark:text-zinc-300">
        Subject
        <input
          type="text"
          required
          minLength={3}
          maxLength={140}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="A short summary"
          className={inputClass}
        />
      </label>

      <label className="flex flex-col gap-1.5 text-sm font-medium text-zinc-700 dark:text-zinc-300">
        How can we help?
        <textarea
          required
          rows={5}
          maxLength={4000}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Tell us what happened, and what you'd like us to do about it."
          className={`${inputClass} resize-y`}
        />
      </label>

      {error && <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="self-start rounded-full bg-amber-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-amber-700 disabled:opacity-60"
      >
        {submitting ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}

function SupportInbox() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [tickets, setTickets] = useState<TicketSummary[] | null>(null);
  const [composing, setComposing] = useState(searchParams.get("new") === "1");

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login?next=/support");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (user) {
      api.get<TicketSummary[]>("/support/tickets").then(setTickets).catch(() => setTickets([]));
    }
  }, [user]);

  if (loading || !user || tickets === null) {
    return <ListSkeleton rows={2} />;
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
      <PageHeader
        title="Support"
        subtitle="Message our team about anything. We reply on the thread and in your notifications."
        backHref="/account"
        action={
          !composing && tickets.length > 0 ? (
            <button
              type="button"
              onClick={() => setComposing(true)}
              className="rounded-full bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-amber-700"
            >
              New ticket
            </button>
          ) : undefined
        }
      />

      {composing && (
        <div className="mb-8">
          <NewTicketForm onCreated={() => setComposing(false)} />
          <button
            type="button"
            onClick={() => setComposing(false)}
            className="mt-3 text-sm font-medium text-zinc-500 hover:underline dark:text-zinc-400"
          >
            Cancel
          </button>
        </div>
      )}

      {tickets.length === 0 && !composing ? (
        <EmptyState
          icon={<LifebuoyIcon className="h-6 w-6" />}
          title="Nothing here yet"
          body="If something isn't right with an order, or you just have a question, start a ticket and we'll pick it up."
        >
          <button
            type="button"
            onClick={() => setComposing(true)}
            className="rounded-full bg-amber-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-amber-700"
          >
            Start a ticket
          </button>
        </EmptyState>
      ) : (
        <ul className="flex flex-col gap-3">
          {tickets.map((ticket) => (
            <li key={ticket.id}>
              <Link
                href={`/support/${ticket.id}`}
                className="block rounded-2xl border border-zinc-200 p-4 transition-colors hover:border-amber-300 hover:bg-amber-50/30 dark:border-zinc-800 dark:hover:border-amber-900/50 dark:hover:bg-amber-500/3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="font-semibold text-zinc-900 dark:text-white">
                    {ticket.subject}
                    {ticket.customer_unread && (
                      <span className="ml-2 inline-block h-2 w-2 rounded-full bg-amber-500 align-middle" aria-label="New reply" />
                    )}
                  </p>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                      TICKET_STATUS_TONE[ticket.status] ?? TICKET_STATUS_TONE.closed
                    }`}
                  >
                    {ticket.status}
                  </span>
                </div>

                {ticket.preview && (
                  <p className="mt-1.5 line-clamp-2 text-sm text-zinc-500 dark:text-zinc-400">{ticket.preview}</p>
                )}

                <p className="mt-2 flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500">
                  <ChatIcon className="h-3.5 w-3.5" />
                  {ticket.message_count} message{ticket.message_count === 1 ? "" : "s"} · updated{" "}
                  {timeAgo(ticket.last_message_at)}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function SupportPage() {
  // useSearchParams needs a Suspense boundary above it.
  return (
    <Suspense fallback={<div className="px-4 py-16 text-center text-zinc-500 dark:text-zinc-400">Loading…</div>}>
      <SupportInbox />
    </Suspense>
  );
}
