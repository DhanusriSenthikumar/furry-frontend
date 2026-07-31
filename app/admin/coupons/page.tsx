"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { Coupon, DiscountType } from "@/lib/types";

type FormState = {
  code: string;
  description: string;
  discount_type: DiscountType;
  value: string;
  min_subtotal: string;
  max_discount: string;
  usage_limit: string;
  per_user_limit: string;
  expires_at: string;
  is_active: boolean;
};

const EMPTY_FORM: FormState = {
  code: "",
  description: "",
  discount_type: "percent",
  value: "",
  min_subtotal: "0",
  max_discount: "0",
  usage_limit: "0",
  per_user_limit: "1",
  expires_at: "",
  is_active: true,
};

function describe(coupon: Coupon): string {
  const amount = coupon.discount_type === "percent" ? `${coupon.value}% off` : `$${coupon.value.toFixed(2)} off`;
  const bits = [amount];
  if (coupon.min_subtotal > 0) bits.push(`min $${coupon.min_subtotal.toFixed(2)}`);
  if (coupon.max_discount > 0) bits.push(`cap $${coupon.max_discount.toFixed(2)}`);
  bits.push(coupon.per_user_limit === 0 ? "unlimited per user" : `${coupon.per_user_limit}× per user`);
  if (coupon.usage_limit > 0) bits.push(`${coupon.used_count}/${coupon.usage_limit} used`);
  else bits.push(`${coupon.used_count} used`);
  return bits.join(" · ");
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[] | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function loadCoupons() {
    api.get<Coupon[]>("/coupons").then(setCoupons).catch(() => setCoupons([]));
  }

  useEffect(loadCoupons, []);

  function startEdit(coupon: Coupon) {
    setEditingId(coupon.id);
    setError(null);
    setForm({
      code: coupon.code,
      description: coupon.description,
      discount_type: coupon.discount_type,
      value: String(coupon.value),
      min_subtotal: String(coupon.min_subtotal),
      max_discount: String(coupon.max_discount),
      usage_limit: String(coupon.usage_limit),
      per_user_limit: String(coupon.per_user_limit),
      expires_at: coupon.expires_at ? coupon.expires_at.slice(0, 10) : "",
      is_active: coupon.is_active,
    });
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const body = {
      description: form.description,
      discount_type: form.discount_type,
      value: Number(form.value),
      min_subtotal: Number(form.min_subtotal || 0),
      max_discount: Number(form.max_discount || 0),
      usage_limit: Number(form.usage_limit || 0),
      per_user_limit: Number(form.per_user_limit || 0),
      // Expire at the end of the chosen day, not midnight at its start.
      expires_at: form.expires_at ? `${form.expires_at}T23:59:59` : null,
      is_active: form.is_active,
    };

    try {
      if (editingId) {
        await api.put<Coupon>(`/coupons/${editingId}`, body);
      } else {
        await api.post<Coupon>("/coupons", { ...body, code: form.code });
      }
      resetForm();
      loadCoupons();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save coupon.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(couponId: string) {
    if (!confirm("Delete this coupon? Customers using it at checkout will stop being able to redeem it.")) return;
    try {
      await api.delete(`/coupons/${couponId}`);
      loadCoupons();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not delete coupon.");
    }
  }

  const inputClass =
    "rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50";
  const labelClass = "flex flex-col gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300";

  if (coupons === null) {
    return <p className="text-sm text-zinc-500 dark:text-zinc-400">Loading…</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Coupons</h2>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Promo codes customers can redeem at checkout. Set 0 for no limit.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
        <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          {editingId ? `Edit ${form.code}` : "Create coupon"}
        </p>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <label className={labelClass}>
            Code
            <input
              required
              disabled={!!editingId}
              value={form.code}
              onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
              placeholder="SUMMER20"
              className={`${inputClass} uppercase disabled:opacity-60`}
            />
          </label>

          <label className={labelClass}>
            Type
            <select
              value={form.discount_type}
              onChange={(e) => setForm((f) => ({ ...f, discount_type: e.target.value as DiscountType }))}
              className={inputClass}
            >
              <option value="percent">Percent off</option>
              <option value="fixed">Fixed amount off</option>
            </select>
          </label>

          <label className={labelClass}>
            {form.discount_type === "percent" ? "Percent (e.g. 20)" : "Amount ($)"}
            <input
              required
              type="number"
              min="0.01"
              step="0.01"
              value={form.value}
              onChange={(e) => setForm((f) => ({ ...f, value: e.target.value }))}
              className={inputClass}
            />
          </label>

          <label className={labelClass}>
            Min. subtotal ($)
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.min_subtotal}
              onChange={(e) => setForm((f) => ({ ...f, min_subtotal: e.target.value }))}
              className={inputClass}
            />
          </label>

          <label className={labelClass}>
            Max discount ($)
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.max_discount}
              onChange={(e) => setForm((f) => ({ ...f, max_discount: e.target.value }))}
              className={inputClass}
            />
          </label>

          <label className={labelClass}>
            Expires
            <input
              type="date"
              value={form.expires_at}
              onChange={(e) => setForm((f) => ({ ...f, expires_at: e.target.value }))}
              className={inputClass}
            />
          </label>

          <label className={labelClass}>
            Total uses
            <input
              type="number"
              min="0"
              value={form.usage_limit}
              onChange={(e) => setForm((f) => ({ ...f, usage_limit: e.target.value }))}
              className={inputClass}
            />
          </label>

          <label className={labelClass}>
            Uses per customer
            <input
              type="number"
              min="0"
              value={form.per_user_limit}
              onChange={(e) => setForm((f) => ({ ...f, per_user_limit: e.target.value }))}
              className={inputClass}
            />
          </label>

          <label className="flex items-end gap-2 pb-2 text-xs font-medium text-zinc-700 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
              className="h-4 w-4 rounded border-zinc-300 accent-amber-600 dark:border-zinc-600"
            />
            Active
          </label>
        </div>

        <label className={labelClass}>
          Description (shown to customers)
          <input
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            placeholder="20% off orders over $75"
            className={inputClass}
          />
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="w-fit rounded-full bg-amber-600 px-5 py-2 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
          >
            {submitting ? "Saving…" : editingId ? "Save changes" : "Create coupon"}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-sm text-zinc-500 hover:underline dark:text-zinc-400">
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="flex flex-col gap-2">
        {coupons.length === 0 && (
          <p className="rounded-xl border border-dashed border-zinc-300 py-10 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
            No coupons yet — create one above.
          </p>
        )}
        {coupons.map((coupon) => (
          <div
            key={coupon.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 p-3 dark:border-zinc-800"
          >
            <div className="min-w-0">
              <p className="flex items-center gap-2 font-semibold text-zinc-900 dark:text-zinc-50">
                <span className="font-mono">{coupon.code}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                    coupon.is_active
                      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                      : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
                  }`}
                >
                  {coupon.is_active ? "Active" : "Inactive"}
                </span>
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{describe(coupon)}</p>
              {coupon.expires_at && (
                <p className="text-xs text-zinc-400 dark:text-zinc-500">
                  Expires {new Date(coupon.expires_at).toLocaleDateString()}
                </p>
              )}
            </div>
            <div className="flex items-center gap-3 text-sm">
              <button
                type="button"
                onClick={() => startEdit(coupon)}
                className="font-semibold text-amber-700 hover:underline dark:text-amber-400"
              >
                Edit
              </button>
              <button type="button" onClick={() => handleDelete(coupon.id)} className="text-zinc-400 hover:text-red-600">
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
