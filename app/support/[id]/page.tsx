"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useNotifications } from "@/context/NotificationContext";
import { api, ApiError } from "@/lib/api";
import { formatDateTime } from "@/lib/dates";
import { SendIcon } from "@/components/icons";
import { TICKET_STATUS_TONE } from "@/lib/support";
import type { Ticket } from "@/lib/types";

export default function TicketThreadPage() {
  const { id } = useParams<{ id: string }>();
  const { user, loading } = useAuth();
  const { refresh: refreshNotifications } = useNotifications();
  const router = useRouter();

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/login?next=/support/${id}`);
    }
  }, [loading, user, router, id]);

  useEffect(() => {
    if (!user) return;
    api
      .get<Ticket>(`/support/tickets/${id}`)
      .then((data) => {
        setTicket(data);
        // Fetching the thread marks it read server-side, so the bell's badge is
        // now stale — pull the corrected count rather than guessing at it.
        refreshNotifications();
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : "Could not load this ticket."));
  }, [user, id, refreshNotifications]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [ticket?.messages.length]);

  async function handleReply(event: React.FormEvent) {
    event.preventDefault();
    if (!reply.trim()) return;

    setSending(true);
    setError(null);
    try {
      setTicket(await api.post<Ticket>(`/support/tickets/${id}/reply`, { body: reply }));
      setReply("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not send your reply.");
    } finally {
      setSending(false);
    }
  }

  async function handleClose() {
    if (!window.confirm("Close this ticket? You can always open a new one.")) return;
    try {
      setTicket(await api.post<Ticket>(`/support/tickets/${id}/close`));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not close the ticket.");
    }
  }

  if (loading || !user || (!ticket && !error)) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
        <div className="h-8 w-64 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-800" />
        <div className="mt-8 h-72 animate-pulse rounded-2xl bg-zinc-100 dark:bg-zinc-800" />
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-4 px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">{error}</h1>
        <Link href="/support" className="rounded-full bg-amber-600 px-6 py-3 text-sm font-semibold text-white hover:bg-amber-700">
          Back to support
        </Link>
      </div>
    );
  }

  const closed = ticket.status === "closed";

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <Link href="/support" className="text-sm font-medium text-zinc-500 hover:underline dark:text-zinc-400">
        ← All tickets
      </Link>

      <header className="mt-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">{ticket.subject}</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Opened {formatDateTime(ticket.created_at)}
            {ticket.order_id && (
              <>
                {" · "}
                <Link href={`/orders/${ticket.order_id}`} className="font-medium text-amber-700 hover:underline dark:text-amber-400">
                  Order #{ticket.order_id.slice(-8)}
                </Link>
              </>
            )}
          </p>
        </div>
        <span
          className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold capitalize ${
            TICKET_STATUS_TONE[ticket.status] ?? TICKET_STATUS_TONE.closed
          }`}
        >
          {ticket.status}
        </span>
      </header>

      {/* Staff messages sit left and tinted, the customer's own sit right —
          the shape of the thread tells you who said what before you read it. */}
      <div className="mt-8 flex flex-col gap-4">
        {ticket.messages.map((message) => (
          <div
            key={message.id}
            className={`flex flex-col ${message.is_staff ? "items-start" : "items-end"}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                message.is_staff
                  ? "bg-violet-50 text-zinc-800 dark:bg-violet-500/10 dark:text-zinc-200"
                  : "bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200"
              }`}
            >
              <p className="text-xs font-bold text-zinc-500 dark:text-zinc-400">
                {message.is_staff ? `${message.author_name} · Support` : "You"}
              </p>
              <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed">{message.body}</p>
            </div>
            <p className="mt-1 px-1 text-[11px] text-zinc-400 dark:text-zinc-500">
              {formatDateTime(message.created_at)}
            </p>
          </div>
        ))}
        <div ref={endRef} />
      </div>

      {error && <p className="mt-4 text-sm text-rose-600 dark:text-rose-400">{error}</p>}

      {closed ? (
        <div className="mt-8 rounded-2xl border border-dashed border-zinc-300 px-5 py-6 text-center dark:border-zinc-700">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            This ticket is closed. If it comes up again, open a new one and we&apos;ll pick it straight up.
          </p>
          <Link
            href="/support?new=1"
            className="mt-3 inline-block rounded-full bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-amber-700"
          >
            Start a new ticket
          </Link>
        </div>
      ) : (
        <form onSubmit={handleReply} className="mt-8 flex flex-col gap-3">
          <textarea
            rows={4}
            maxLength={4000}
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            placeholder="Write a reply…"
            className="w-full resize-y rounded-xl border border-zinc-300 px-4 py-3 text-sm text-zinc-900 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
          />
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={sending || !reply.trim()}
              className="flex items-center gap-2 rounded-full bg-amber-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-amber-700 disabled:opacity-50"
            >
              <SendIcon className="h-4 w-4" />
              {sending ? "Sending…" : "Send reply"}
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="ml-auto text-sm font-medium text-zinc-500 hover:underline dark:text-zinc-400"
            >
              Mark as resolved &amp; close
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
