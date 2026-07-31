"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { api, ApiError } from "@/lib/api";
import AdminProductForm, { type ProductFormValues } from "@/components/AdminProductForm";
import PriceTag from "@/components/PriceTag";
import type { Category, Product } from "@/lib/types";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function loadProducts() {
    api.get<Product[]>("/products?page_size=100").then(setProducts).catch(() => setProducts([]));
  }

  useEffect(() => {
    loadProducts();
    api.get<Category[]>("/categories").then(setCategories).catch(() => setCategories([]));
  }, []);

  async function handleCreate(values: ProductFormValues) {
    await api.post<Product>("/products", values);
    setAdding(false);
    loadProducts();
  }

  async function handleUpdate(productId: string, values: ProductFormValues) {
    await api.put<Product>(`/products/${productId}`, values);
    setEditingId(null);
    loadProducts();
  }

  async function handleDelete(productId: string) {
    if (!confirm("Delete this product?")) return;
    try {
      await api.delete(`/products/${productId}`);
      loadProducts();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not delete product.");
    }
  }

  if (products === null) {
    return <p className="text-sm text-zinc-500 dark:text-zinc-400">Loading…</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Products</h2>
        {!adding && categories.length > 0 && (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="rounded-full bg-amber-600 px-5 py-2 text-sm font-semibold text-white hover:bg-amber-700"
          >
            Add product
          </button>
        )}
      </div>

      {categories.length === 0 && (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">Create a category first before adding products.</p>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}

      {adding && (
        <AdminProductForm categories={categories} submitLabel="Create product" onSubmit={handleCreate} onCancel={() => setAdding(false)} />
      )}

      <div className="flex flex-col gap-3">
        {products.map((product) =>
          editingId === product.id ? (
            <AdminProductForm
              key={product.id}
              categories={categories}
              initial={product}
              submitLabel="Save changes"
              onSubmit={(values) => handleUpdate(product.id, values)}
              onCancel={() => setEditingId(null)}
            />
          ) : (
            <div key={product.id} className="flex items-center gap-4 rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-800">
                <Image
                  src={product.images[0] ?? "https://placehold.co/200x200.png?text=Pet"}
                  alt={product.name}
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 truncate font-semibold text-zinc-900 dark:text-zinc-50">
                  {product.name}
                  {product.product_kind === "plant" && (
                    <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400">
                      Plant
                    </span>
                  )}
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {product.category_name} · Stock: {product.stock}
                  {product.stock <= 5 && <span className="ml-1 font-semibold text-amber-600">(low)</span>}
                </p>
              </div>
              <PriceTag price={product.price} className="font-semibold text-zinc-900 dark:text-zinc-50" />
              <div className="flex items-center gap-3 text-sm">
                <button type="button" onClick={() => setEditingId(product.id)} className="font-semibold text-amber-700 hover:underline dark:text-amber-400">
                  Edit
                </button>
                <button type="button" onClick={() => handleDelete(product.id)} className="text-zinc-400 hover:text-red-600">
                  Delete
                </button>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}
