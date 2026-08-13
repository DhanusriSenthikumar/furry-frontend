"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/dates";
import { CheckIcon, CopyIcon, GiftIcon } from "@/components/icons";
import PageHeader from "@/components/PageHeader";
import type { ReferralSummary } from "@/lib/types";

const INVITE_TONE: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
  rewarded: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
  void: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
};

const INVITE_LABEL: Record<string, string> = {
  pending: "Waiting on first order",
  rewarded: "Points paid",
  void: "Not eligible",
};

/** Copies text and flips the button to a tick for a beat, then back. */
function useCopy() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      // Clipboard is blocked in some browsers over http — the code is on
      // screen and selectable, so this is a nicety rather than the only path.
    }
  }

  return { copied, copy };
}

function StatTile({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800">
      <p className="text-2xl font-extrabold tabular-nums text-zinc-900 dark:text-white">{value}</p>
      <p className="mt-0.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">{label}</p>
    </div>
  );
}

export default function ReferralsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [summary, setSummary] = useState<ReferralSummary | null>(null);
  const { copied, copy } = useCopy();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login?next=/account/referrals");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    api.get<ReferralSummary>("/referrals").then(setSummary).catch(() => setSummary(null));
  }, [user]);

  if (loading || !user || !summary) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
        <div className="h-9 w-52 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-800" />
        <div className="mt-8 h-48 animate-pulse rounded-2xl bg-zinc-100 dark:bg-zinc-800" />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
      <PageHeader
        title="Invite a friend"
        subtitle={`They get ${summary.referee_points.toLocaleString("en-US")} points to start with. You get ${summary.referrer_points.toLocaleString("en-US")} once their first order is delivered.`}
        backHref="/account"
      />

      <section className="overflow-hidden rounded-2xl bg-linear-to-br from-rose-500 to-rose-700 p-6 text-white shadow-sm sm:p-8">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
          <GiftIcon className="h-5 w-5" />
        </span>

        <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-white/70">Your code</p>
        <p className="mt-1 font-mono text-3xl font-extrabold tracking-[0.2em] sm:text-4xl">{summary.code}</p>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <input
            readOnly
            value={summary.share_url}
            onFocus={(e) => e.currentTarget.select()}
            aria-label="Your referral link"
            className="min-w-0 flex-1 rounded-xl bg-white/15 px-4 py-2.5 text-sm text-white backdrop-blur-sm placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-white/40"
          />
          <button
            type="button"
            onClick={() => copy(summary.share_url)}
            className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-rose-700 transition-colors hover:bg-rose-50"
          >
            {copied ? <CheckIcon className="h-4 w-4" /> : <CopyIcon className="h-4 w-4" />}
            {copied ? "Copied" : "Copy link"}
          </button>
        </div>
      </section>

      <section className="mt-6 grid grid-cols-3 gap-3">
        <StatTile label="Invited" value={summary.invited} />
        <StatTile label="Waiting" value={summary.pending} />
        <StatTile label="Points earned" value={summary.points_earned.toLocaleString("en-US")} />
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-bold text-zinc-900 dark:text-white">Your invites</h2>

        {summary.invites.length === 0 ? (
          <div className="mt-3 rounded-2xl border border-dashed border-zinc-300 py-14 text-center dark:border-zinc-700">
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Nobody has used your code yet</p>
            <p className="mx-auto mt-1 max-w-sm text-xs text-zinc-500 dark:text-zinc-400">
              Share the link above. Points land in your balance the moment their first order is delivered —
              not when they sign up.
            </p>
          </div>
        ) : (
          <ul className="mt-3 rounded-2xl border border-zinc-200 px-5 dark:border-zinc-800">
            {summary.invites.map((invite) => (
              <li
                key={invite.id}
                className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 py-3.5 last:border-0 dark:border-zinc-800/70"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-zinc-900 dark:text-white">
                    {invite.referee_name}{" "}
                    <span className="font-normal text-zinc-400 dark:text-zinc-500">{invite.referee_email}</span>
                  </p>
                  <p className="text-xs text-zinc-400 dark:text-zinc-500">
                    Joined {formatDate(invite.created_at)}
                    {invite.rewarded_at && ` · paid ${formatDate(invite.rewarded_at)}`}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {invite.points_earned > 0 && (
                    <span className="text-sm font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                      +{invite.points_earned.toLocaleString("en-US")}
                    </span>
                  )}
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      INVITE_TONE[invite.status] ?? INVITE_TONE.void
                    }`}
                  >
                    {INVITE_LABEL[invite.status] ?? invite.status}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="mt-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
        Points you earn here spend like any other —{" "}
        <Link href="/rewards" className="font-semibold text-amber-700 hover:underline dark:text-amber-400">
          see your balance
        </Link>
        .
      </p>
    </div>
  );
}
