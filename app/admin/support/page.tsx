"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError } from "@/lib/api";
import { timeAgo, formatDateTime } from "@/lib/dates";
import {
  TICKET_PRIORITIES,
  TICKET_PRIORITY_TONE,
  TICKET_STATUSES,
  TICKET_STATUS_TONE,
  awaitingLabel,
} from "@/lib/support";
import { SendIcon } from "@/components/icons";
import type { SupportStats, Ticket, TicketPriority, TicketStatus, TicketSummary } from "@/lib/types";

const selectClass =
  "rounded-lg border border-zinc-300 px-2.5 py-1.5 text-xs font-medium text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50";

function StatTile({ label, value, emphasis = false }: { label: string; value: number; emphasis?: boolean }) {
  return (
    <div
      className={`rounded-xl border p-3 ${
        emphasis && value > 0
          ? "border-amber-300 bg-amber-50 dark:border-amber-900/50 dark:bg-amber-950/30"
          : "border-zinc-200 dark:border-zinc-800"
      }`}
    >
      <p className="text-xl font-bold tabular-nums text-zinc-900 dark:text-zinc-50">{value}</p>
      <p className="text-xs text-zinc-500 dark:text-zinc-400">{label}</p>
    </div>
  );
}

/** The open thread, with the reply box and the triage controls. */
function TicketPanel({
  ticketId,
  onChanged,
  onClose,
}: {
  ticketId: string;
  onChanged: () => void;
  onClose: () => void;
}) {
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    api
      .get<Ticket>(`/support/tickets/${ticketId}`)
      .then((data) => {
        if (!cancelled) setTicket(data);
      })
      .catch(() => {
        if (!cancelled) setTicket(null);
      });
    return () => {
      cancelled = true;
    };
  }, [ticketId]);

  // Switching rows keeps the previous thread in state until the new one lands.
  // Matching on the id rather than clearing it means the panel shows a loading
  // state instead of one ticket's messages under another ticket's header.
  const showing = ticket?.id === ticketId ? ticket : null;

  async function send(event: React.FormEvent) {
    event.preventDefault();
    if (!reply.trim()) return;

    setBusy(true);
    setError(null);
    try {
      setTicket(await api.post<Ticket>(`/support/tickets/${ticketId}/reply`, { body: reply }));
      setReply("");
      onChanged();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not send the reply.");
    } finally {
      setBusy(false);
    }
  }

  async function triage(patch: { status?: TicketStatus; priority?: TicketPriority; assigned_to?: string }) {
    setError(null);
    try {
      setTicket(await api.patch<Ticket>(`/admin/support/tickets/${ticketId}`, patch));
      onChanged();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not update the ticket.");
    }
  }

  if (!showing) {
    return <div className="rounded-xl border border-zinc-200 p-6 text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">Loading…</div>;
  }

  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-200 p-4 dark:border-zinc-800">
        <div className="min-w-0">
          <p className="font-semibold text-zinc-900 dark:text-zinc-50">{showing.subject}</p>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            {showing.user_name} · {showing.user_email} · opened {formatDateTime(showing.created_at)}
            {showing.order_id && (
              <>
                {" · "}
                <Link href={`/orders/${showing.order_id}`} className="font-medium text-amber-700 hover:underline dark:text-amber-400">
                  Order #{showing.order_id.slice(-8)}
                </Link>
              </>
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 text-xs font-semibold text-zinc-500 hover:underline dark:text-zinc-400"
        >
          Close
        </button>
      </div>

      {/* Triage: three independent one-click controls rather than a form, so
          reprioritising doesn't require also deciding a status. */}
      <div className="flex flex-wrap items-center gap-2 border-b border-zinc-200 p-3 dark:border-zinc-800">
        <select
          value={showing.status}
          onChange={(e) => triage({ status: e.target.value as TicketStatus })}
          aria-label="Status"
          className={selectClass}
        >
          {TICKET_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <select
          value={showing.priority}
          onChange={(e) => triage({ priority: e.target.value as TicketPriority })}
          aria-label="Priority"
          className={selectClass}
        >
          {TICKET_PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {priority}
            </option>
          ))}
        </select>

        <input
          type="text"
          defaultValue={showing.assigned_to}
          onBlur={(e) => {
            if (e.target.value !== showing.assigned_to) triage({ assigned_to: e.target.value });
          }}
          placeholder="Assign to…"
          aria-label="Assigned to"
          className={`${selectClass} w-36`}
        />

        <span className="ml-auto text-xs font-medium text-zinc-500 dark:text-zinc-400">
          {awaitingLabel(showing.awaiting)}
        </span>
      </div>

      <div className="flex max-h-96 flex-col gap-3 overflow-y-auto p-4">
        {showing.messages.map((message) => (
          <div key={message.id} className={`flex flex-col ${message.is_staff ? "items-end" : "items-start"}`}>
            <div
              className={`max-w-[85%] rounded-xl px-3.5 py-2.5 ${
                message.is_staff
                  ? "bg-amber-50 text-zinc-800 dark:bg-amber-500/10 dark:text-zinc-200"
                  : "bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200"
              }`}
            >
              <p className="text-xs font-bold text-zinc-500 dark:text-zinc-400">
                {message.is_staff ? `${message.author_name} · Staff` : showing.user_name}
              </p>
              <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed">{message.body}</p>
            </div>
            <p className="mt-0.5 px-1 text-[11px] text-zinc-400 dark:text-zinc-500">
              {formatDateTime(message.created_at)}
            </p>
          </div>
        ))}
      </div>

      {error && <p className="px-4 pb-2 text-sm text-rose-600 dark:text-rose-400">{error}</p>}

      {showing.status === "closed" ? (
        <p className="border-t border-zinc-200 p-4 text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
          This ticket is closed. Reopen it above to reply.
        </p>
      ) : (
        <form onSubmit={send} className="flex flex-col gap-2 border-t border-zinc-200 p-4 dark:border-zinc-800">
          <textarea
            rows={3}
            maxLength={4000}
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            placeholder="Reply to the customer…"
            className="w-full resize-y rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
          />
          <button
            type="submit"
            disabled={busy || !reply.trim()}
            className="flex w-fit items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-amber-700 disabled:opacity-50"
          >
            <SendIcon className="h-4 w-4" />
            {busy ? "Sending…" : "Send reply"}
          </button>
        </form>
      )}
    </div>
  );
}

/**
 * The support queue. Ordered longest-waiting first by the API, which is the
 * fairest order to work in and the one that keeps anyone from being forgotten.
 */
export default function AdminSupportPage() {
  const [tickets, setTickets] = useState<TicketSummary[] | null>(null);
  const [stats, setStats] = useState<SupportStats | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [openId, setOpenId] = useState<string | null>(null);

  const load = useCallback(() => {
    const query = statusFilter ? `?status=${statusFilter}` : "";
    api
      .get<TicketSummary[]>(`/admin/support/tickets${query}`)
      .then(setTickets)
      .catch(() => setTickets([]));
    api.get<SupportStats>("/admin/support/stats").then(setStats).catch(() => setStats(null));
  }, [statusFilter]);

  useEffect(load, [load]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Support</h2>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Customer conversations, longest-waiting first.
        </p>
      </div>

      {stats && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <StatTile label="Waiting on us" value={stats.awaiting_staff} emphasis />
          <StatTile label="Open" value={stats.open} />
          <StatTile label="Pending" value={stats.pending} />
          <StatTile label="Resolved" value={stats.resolved} />
          <StatTile label="Closed" value={stats.closed} />
        </div>
      )}

      {stats?.oldest_waiting && stats.awaiting_staff > 0 && (
        <p className="rounded-lg bg-amber-50 px-4 py-2.5 text-sm text-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
          The longest-waiting ticket has been unanswered since {timeAgo(stats.oldest_waiting)}.
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        {["", ...TICKET_STATUSES].map((status) => (
          <button
            key={status || "all"}
            type="button"
            onClick={() => setStatusFilter(status)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition-colors ${
              statusFilter === status
                ? "bg-amber-600 text-white"
                : "border border-zinc-300 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-900"
            }`}
          >
            {status || "All"}
          </button>
        ))}
      </div>

      {openId && <TicketPanel ticketId={openId} onChanged={load} onClose={() => setOpenId(null)} />}

      {tickets === null ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Loading…</p>
      ) : tickets.length === 0 ? (
        <p className="rounded-xl border border-dashed border-zinc-300 py-12 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
          Nothing in the queue.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {tickets.map((ticket) => (
            <li key={ticket.id}>
              <button
                type="button"
                onClick={() => setOpenId(ticket.id === openId ? null : ticket.id)}
                className={`w-full rounded-xl border p-4 text-left transition-colors ${
                  ticket.id === openId
                    ? "border-amber-400 dark:border-amber-900/60"
                    : "border-zinc-200 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900/60"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-zinc-900 dark:text-zinc-50">{ticket.subject}</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {ticket.user_name} · {ticket.category} · {ticket.message_count} message
                      {ticket.message_count === 1 ? "" : "s"} · {timeAgo(ticket.last_message_at)}
                      {ticket.assigned_to && ` · ${ticket.assigned_to}`}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {ticket.priority !== "normal" && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ${
                          TICKET_PRIORITY_TONE[ticket.priority]
                        }`}
                      >
                        {ticket.priority}
                      </span>
                    )}
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                        TICKET_STATUS_TONE[ticket.status]
                      }`}
                    >
                      {ticket.status}
                    </span>
                  </div>
                </div>

                {ticket.preview && (
                  <p className="mt-1.5 line-clamp-1 text-sm text-zinc-500 dark:text-zinc-400">{ticket.preview}</p>
                )}

                {ticket.awaiting === "staff" && ticket.status !== "closed" && (
                  <p className="mt-2 text-xs font-semibold text-amber-700 dark:text-amber-400">Waiting on us</p>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
