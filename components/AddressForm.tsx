"use client";

import { useState } from "react";
import type { Address } from "@/lib/types";

export type AddressFormValues = {
  label: string;
  name: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
  is_default: boolean;
};

export default function AddressForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial?: Address;
  submitLabel: string;
  onSubmit: (values: AddressFormValues) => Promise<void>;
  onCancel?: () => void;
}) {
  const [values, setValues] = useState<AddressFormValues>({
    label: initial?.label ?? "Home",
    name: initial?.name ?? "",
    line1: initial?.line1 ?? "",
    line2: initial?.line2 ?? "",
    city: initial?.city ?? "",
    state: initial?.state ?? "",
    zip: initial?.zip ?? "",
    phone: initial?.phone ?? "",
    is_default: initial?.is_default ?? false,
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const inputClass =
    "rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit(values);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
          Label
          <input value={values.label} onChange={(e) => setValues((v) => ({ ...v, label: e.target.value }))} className={inputClass} />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
          Full name
          <input required value={values.name} onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))} className={inputClass} />
        </label>
      </div>

      <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
        Address line 1
        <input required value={values.line1} onChange={(e) => setValues((v) => ({ ...v, line1: e.target.value }))} className={inputClass} />
      </label>

      <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
        Address line 2 (optional)
        <input value={values.line2} onChange={(e) => setValues((v) => ({ ...v, line2: e.target.value }))} className={inputClass} />
      </label>

      <div className="grid grid-cols-3 gap-3">
        <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
          City
          <input required value={values.city} onChange={(e) => setValues((v) => ({ ...v, city: e.target.value }))} className={inputClass} />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
          State
          <input required value={values.state} onChange={(e) => setValues((v) => ({ ...v, state: e.target.value }))} className={inputClass} />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
          ZIP
          <input required value={values.zip} onChange={(e) => setValues((v) => ({ ...v, zip: e.target.value }))} className={inputClass} />
        </label>
      </div>

      <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
        Phone
        <input required value={values.phone} onChange={(e) => setValues((v) => ({ ...v, phone: e.target.value }))} className={inputClass} />
      </label>

      <label className="flex items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
        <input
          type="checkbox"
          checked={values.is_default}
          onChange={(e) => setValues((v) => ({ ...v, is_default: e.target.checked }))}
        />
        Set as default address
      </label>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="w-fit rounded-full bg-amber-600 px-5 py-2 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
        >
          {submitting ? "Saving…" : submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="text-sm text-zinc-500 hover:underline dark:text-zinc-400">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
