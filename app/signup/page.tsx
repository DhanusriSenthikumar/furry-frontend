"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError } from "@/lib/api";
import { GiftIcon } from "@/components/icons";
import type { ReferralCodeCheck } from "@/lib/types";

function SignupForm() {
  const { signup } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/account";
  // Arrives on the link a friend shared. Uppercased because the codes are, and
  // nobody types them that way.
  const referralFromLink = (searchParams.get("ref") ?? "").toUpperCase();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [referralCode, setReferralCode] = useState(referralFromLink);
  const [referral, setReferral] = useState<ReferralCodeCheck | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const code = referralCode.trim();
    if (code.length < 4) return;

    // Debounced, and guarded against an earlier response landing after a later
    // one — the last thing typed is the only thing worth reporting on.
    let cancelled = false;
    const timer = window.setTimeout(() => {
      api
        .get<ReferralCodeCheck>(`/referrals/check?code=${encodeURIComponent(code)}`)
        .then((result) => {
          if (!cancelled) setReferral(result);
        })
        .catch(() => {
          if (!cancelled) setReferral(null);
        });
    }, 400);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [referralCode]);

  // A check only speaks for the code it was run against. Matching on that here,
  // rather than clearing the result whenever the box changes, means the banner
  // disappears the instant someone starts editing a valid code instead of
  // lingering until the next response arrives.
  const check = referral?.code === referralCode.trim() ? referral : null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      // Sent whatever the check said: an unrecognised code is ignored server-side
      // rather than failing a signup the customer has already completed.
      await signup(name, email, password, referralCode.trim());
      router.push(next);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-6 px-4 py-16">
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Create an account</h1>

      {check?.valid && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 dark:border-rose-900/50 dark:bg-rose-950/30">
          <GiftIcon className="mt-0.5 h-4.5 w-4.5 shrink-0 text-rose-600 dark:text-rose-400" />
          <p className="text-sm text-rose-900 dark:text-rose-200">
            <strong className="font-semibold">{check.referrer_name} invited you.</strong> Sign up and{" "}
            {check.referee_points.toLocaleString("en-US")} bonus points are yours.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Name
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-lg border border-zinc-300 px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Email
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-lg border border-zinc-300 px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Password
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-lg border border-zinc-300 px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Referral code <span className="font-normal text-zinc-400">(optional)</span>
          <input
            type="text"
            maxLength={32}
            value={referralCode}
            onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
            placeholder="From a friend"
            className="rounded-lg border border-zinc-300 px-3 py-2 uppercase tracking-wider text-zinc-900 placeholder:normal-case placeholder:tracking-normal placeholder:text-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
          />
          {check && !check.valid && (
            <span className="text-xs text-zinc-500 dark:text-zinc-400">{check.reason}</span>
          )}
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 rounded-full bg-amber-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
        >
          {submitting ? "Creating account…" : "Sign up"}
        </button>
      </form>

      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-amber-700 hover:underline dark:text-amber-400">
          Log in
        </Link>
      </p>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense>
      <SignupForm />
    </Suspense>
  );
}
