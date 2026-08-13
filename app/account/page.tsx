"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  BoxIcon,
  GiftIcon,
  HeartIcon,
  LifebuoyIcon,
  LogoutIcon,
  MapPinIcon,
  PawIcon,
  RepeatIcon,
  ReturnIcon,
  ShieldIcon,
  TrophyIcon,
} from "@/components/icons";

const DESTINATIONS = [
  {
    href: "/orders",
    label: "Order history",
    description: "Track shipments and re-order past purchases.",
    icon: BoxIcon,
  },
  {
    href: "/rewards",
    label: "Rewards",
    description: "Your points balance, tier, and how to spend them.",
    icon: TrophyIcon,
  },
  {
    href: "/subscriptions",
    label: "Subscriptions",
    description: "Repeat deliveries — pause, skip, or reschedule.",
    icon: RepeatIcon,
  },
  {
    href: "/support",
    label: "Support",
    description: "Message our team and follow your open tickets.",
    icon: LifebuoyIcon,
  },
  {
    href: "/account/referrals",
    label: "Invite a friend",
    description: "Share your code — you both get points.",
    icon: GiftIcon,
  },
  {
    href: "/returns",
    label: "Returns",
    description: "Open a return and follow its refund status.",
    icon: ReturnIcon,
  },
  {
    href: "/account/addresses",
    label: "Addresses",
    description: "Manage where your orders get delivered.",
    icon: MapPinIcon,
  },
  {
    href: "/pets",
    label: "Pet profiles",
    description: "Keep breeds and ages current for better picks.",
    icon: PawIcon,
  },
  {
    href: "/wishlist",
    label: "Wishlist",
    description: "Everything you have saved for later.",
    icon: HeartIcon,
  },
];

export default function AccountPage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login?next=/account");
    }
  }, [loading, user, router]);

  // Skeletons rather than a centred "Loading…" so the page doesn't reflow
  // around the redirect check.
  if (loading || !user) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6">
        <div className="h-9 w-52 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-800" />
        <div className="mt-8 h-40 animate-pulse rounded-2xl bg-zinc-100 dark:bg-zinc-800" />
        <div className="mt-10 grid gap-3 sm:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-zinc-100 dark:bg-zinc-800" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">My account</h1>
        <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">
          Your details, orders, and saved preferences in one place.
        </p>
      </header>

      {/* The one block on this page about who you are rather than where to go next. */}
      <section className="mt-8 overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/50">
        <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:gap-6">
          <span
            aria-hidden
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-amber-500 to-amber-600 text-2xl font-extrabold uppercase text-white"
          >
            {user.name.charAt(0)}
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="truncate text-xl font-bold text-zinc-900 dark:text-white">{user.name}</h2>
              {user.is_admin && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                  <ShieldIcon className="h-3.5 w-3.5" />
                  Admin
                </span>
              )}
            </div>
            <p className="mt-1 truncate text-sm text-zinc-500 dark:text-zinc-400">{user.email}</p>
          </div>

          {user.is_admin && (
            <Link
              href="/admin"
              className="shrink-0 rounded-xl border border-zinc-200 px-4 py-2.5 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Admin dashboard
            </Link>
          )}
        </div>

        {/* gap-px over a tinted parent draws the divider without extra borders. */}
        <dl className="grid grid-cols-1 gap-px border-t border-zinc-200 bg-zinc-200 sm:grid-cols-2 dark:border-zinc-800 dark:bg-zinc-800">
          <div className="bg-white px-6 py-4 dark:bg-zinc-900/50">
            <dt className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">Name</dt>
            <dd className="mt-1 truncate font-semibold text-zinc-900 dark:text-zinc-50">{user.name}</dd>
          </div>
          <div className="bg-white px-6 py-4 dark:bg-zinc-900/50">
            <dt className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">Email</dt>
            <dd className="mt-1 truncate font-semibold text-zinc-900 dark:text-zinc-50">{user.email}</dd>
          </div>
        </dl>
      </section>

      <h2 className="mt-10 text-[11px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">Manage</h2>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {DESTINATIONS.map(({ href, label, description, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="group flex items-start gap-4 rounded-2xl border border-zinc-200 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-amber-200 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-amber-900/50"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 transition-colors group-hover:bg-amber-100 dark:bg-amber-500/10 dark:text-amber-400 dark:group-hover:bg-amber-500/20">
              <Icon className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="flex items-center gap-1.5 font-semibold text-zinc-900 dark:text-zinc-50">
                {label}
                <span
                  aria-hidden
                  className="text-amber-600 transition-transform group-hover:translate-x-0.5 dark:text-amber-400"
                >
                  →
                </span>
              </span>
              <span className="mt-0.5 block text-sm text-zinc-500 dark:text-zinc-400">{description}</span>
            </span>
          </Link>
        ))}
      </div>

      <div className="mt-10 flex flex-col gap-4 rounded-2xl border border-zinc-200 p-5 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
        <div>
          <p className="font-semibold text-zinc-900 dark:text-zinc-50">Signed in as {user.name}</p>
          <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">
            Logging out keeps your cart and wishlist saved to this account.
          </p>
        </div>
        <button
          type="button"
          onClick={() => logout()}
          className="inline-flex w-fit shrink-0 items-center gap-2 rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-500/10"
        >
          <LogoutIcon className="h-4.5 w-4.5" />
          Log out
        </button>
      </div>
    </div>
  );
}
