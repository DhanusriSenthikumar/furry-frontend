"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import ProductCard from "@/components/ProductCard";
import { PawIcon } from "@/components/icons";
import type { Recommendation } from "@/lib/types";

function formatList(names: string[]): string {
  if (names.length === 0) return "";
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} & ${names[1]}`;
  return `${names.slice(0, -1).join(", ")} & ${names[names.length - 1]}`;
}

export default function RecommendedSection() {
  const { user, loading } = useAuth();
  const [data, setData] = useState<Recommendation | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (loading) return;
    // Signed-out visitors render nothing either way, so there's no state to sync.
    if (!user) return;
    let active = true;
    api
      .get<Recommendation>("/products/recommended")
      .then((res) => active && setData(res))
      .catch(() => active && setData(null))
      .finally(() => active && setReady(true));
    return () => {
      active = false;
    };
  }, [user, loading]);

  // Signed-out visitors don't see a personalized section.
  if (!user || !ready) return null;

  const hasPets = data && data.pet_names.length > 0;
  const hasPicks = data && data.items.length > 0;

  // Logged in but no pet profile yet → gentle nudge to unlock the feature.
  if (!hasPets) {
    return (
      <section className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-col items-start gap-3 rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8 dark:border-amber-900/40 dark:from-amber-950/30 dark:to-zinc-900">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-600/10 text-amber-600">
              <PawIcon />
            </span>
            <div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">Get picks tailored to your pet</h2>
              <p className="mt-1 max-w-md text-sm text-zinc-600 dark:text-zinc-400">
                Tell us about your dog, cat, or companion and we&apos;ll surface the products that fit them best.
              </p>
            </div>
          </div>
          <Link
            href="/pets/new"
            className="shrink-0 rounded-full bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-amber-700"
          >
            Add your pet
          </Link>
        </div>
      </section>
    );
  }

  if (!hasPicks) return null;

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-600/10 text-amber-600">
            <PawIcon />
          </span>
          <div>
            <span className="text-xs font-semibold uppercase tracking-wide text-amber-600">Personalized for you</span>
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              Picked for {formatList(data!.pet_names)}
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Matched to their breed, age and size — and what you&apos;ve bought and browsed before.
            </p>
          </div>
        </div>
        <Link href="/products" className="text-sm font-semibold text-amber-700 hover:underline dark:text-amber-400">
          View all →
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {data!.items.map((item) => (
          <div key={item.product.id} className="flex flex-col gap-1.5">
            <ProductCard product={item.product} />
            {/* The engine says why it picked this, so a surprising suggestion is
                explainable rather than mysterious. */}
            <span className="px-1 text-[11.5px] font-semibold text-amber-700 dark:text-amber-400">
              {item.reason}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
