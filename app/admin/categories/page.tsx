"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { Category, ProductKind } from "@/lib/types";

type FormState = { name: string; slug: string; description: string; kind: ProductKind };
const EMPTY_FORM: FormState = { name: "", slug: "", description: "", kind: "pet" };

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function loadCategories() {
    api.get<Category[]>("/categories").then(setCategories).catch(() => setCategories([]));
  }

  useEffect(loadCategories, []);

  function startEdit(category: Category) {
    setEditingId(category.id);
    setForm({
      name: category.name,
      slug: category.slug,
      description: category.description,
      kind: category.kind ?? "pet",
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
    try {
      if (editingId) {
        await api.put<Category>(`/categories/${editingId}`, {
          name: form.name,
          description: form.description,
          kind: form.kind,
        });
      } else {
        await api.post<Category>("/categories", form);
      }
      resetForm();
      loadCategories();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save category.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(categoryId: string) {
    if (!confirm("Delete this category? This only works if no products use it.")) return;
    try {
      await api.delete(`/categories/${categoryId}`);
      loadCategories();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not delete category.");
    }
  }

  const inputClass =
    "rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50";

  if (categories === null) {
    return <p className="text-sm text-zinc-500 dark:text-zinc-400">Loading…</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Categories</h2>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
        <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">{editingId ? "Edit category" : "Add category"}</p>
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
            Name
            <input required value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className={inputClass} />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
            Slug
            <input
              required
              disabled={!!editingId}
              value={form.slug}
              onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
              className={`${inputClass} disabled:opacity-60`}
            />
          </label>
        </div>
        <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
          Description
          <textarea rows={2} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className={inputClass} />
        </label>

        <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
          Storefront
          <select
            value={form.kind}
            onChange={(e) => setForm((f) => ({ ...f, kind: e.target.value as ProductKind }))}
            className={inputClass}
          >
            <option value="pet">Pet supplies (/products)</option>
            <option value="plant">Plants (/plants)</option>
          </select>
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="w-fit rounded-full bg-amber-600 px-5 py-2 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
          >
            {submitting ? "Saving…" : editingId ? "Save changes" : "Add category"}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="text-sm text-zinc-500 hover:underline dark:text-zinc-400">
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="flex flex-col gap-2">
        {categories.map((category) => (
          <div key={category.id} className="flex items-center justify-between rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
            <div>
              <p className="flex items-center gap-2 font-semibold text-zinc-900 dark:text-zinc-50">
                {category.name}
                {category.kind === "plant" && (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400">
                    Plant
                  </span>
                )}
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{category.description}</p>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <button type="button" onClick={() => startEdit(category)} className="font-semibold text-amber-700 hover:underline dark:text-amber-400">
                Edit
              </button>
              <button type="button" onClick={() => handleDelete(category.id)} className="text-zinc-400 hover:text-red-600">
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
