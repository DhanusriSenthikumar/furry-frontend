"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function AccountPage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login?next=/account");
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return <div className="px-4 py-16 text-center text-zinc-500 dark:text-zinc-400">Loading…</div>;
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 py-16">
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">My account</h1>

      <div className="flex flex-col gap-2 rounded-xl border border-zinc-200 p-6 dark:border-zinc-800">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Name</p>
        <p className="font-medium text-zinc-900 dark:text-zinc-50">{user.name}</p>
        <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">Email</p>
        <p className="font-medium text-zinc-900 dark:text-zinc-50">{user.email}</p>
      </div>

      <div className="flex flex-col gap-2">
        <Link href="/orders" className="text-sm font-semibold text-amber-700 hover:underline dark:text-amber-400">
          View order history →
        </Link>
        <Link href="/returns" className="text-sm font-semibold text-amber-700 hover:underline dark:text-amber-400">
          Track your returns →
        </Link>
        <Link href="/account/addresses" className="text-sm font-semibold text-amber-700 hover:underline dark:text-amber-400">
          Manage addresses →
        </Link>
        <Link href="/pets" className="text-sm font-semibold text-amber-700 hover:underline dark:text-amber-400">
          Manage pet profiles →
        </Link>
        <Link href="/wishlist" className="text-sm font-semibold text-amber-700 hover:underline dark:text-amber-400">
          View wishlist →
        </Link>
      </div>

      <button
        type="button"
        onClick={() => logout()}
        className="w-fit rounded-full border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
      >
        Log out
      </button>
    </div>
  );
}
