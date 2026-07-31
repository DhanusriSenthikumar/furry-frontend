"use client";

import { useState } from "react";
import { TagIcon } from "@/components/icons";

/**
 * Collects a code and hands it upward. Validation is entirely server-side — the
 * parent re-quotes the cart and passes back `appliedCode` / `error`.
 */
export default function CouponInput({
  appliedCode,
  error,
  pending,
  onApply,
  onRemove,
}: {
  appliedCode: string | null;
  error: string | null;
  pending: boolean;
  onApply: (code: string) => void;
  onRemove: () => void;
}) {
  const [code, setCode] = useState("");

  if (appliedCode) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 dark:border-emerald-900/50 dark:bg-emerald-950/30">
        <span className="flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
          <TagIcon width={16} height={16} />
          {appliedCode} applied
        </span>
        <button
          type="button"
          onClick={onRemove}
          className="text-xs font-semibold text-emerald-800 hover:underline dark:text-emerald-300"
        >
          Remove
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2">
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (code.trim()) onApply(code.trim());
            }
          }}
          placeholder="Promo code"
          className="min-w-0 flex-1 rounded-lg border border-zinc-300 px-3 py-2 text-sm uppercase tracking-wide text-zinc-900 placeholder:normal-case placeholder:tracking-normal placeholder:text-zinc-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
        />
        <button
          type="button"
          disabled={pending || !code.trim()}
          onClick={() => onApply(code.trim())}
          className="shrink-0 rounded-lg border border-zinc-300 px-4 py-2 text-sm font-semibold text-zinc-700 transition-colors hover:border-amber-500 hover:text-amber-700 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:text-amber-400"
        >
          {pending ? "Checking…" : "Apply"}
        </button>
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
