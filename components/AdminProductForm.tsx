"use client";

import { useState } from "react";
import {
  CARE_LABEL,
  CARE_OPTIONS,
  LIGHT_LABEL,
  LIGHT_OPTIONS,
  PLANT_TYPE_LABEL,
  PLANT_TYPE_OPTIONS,
  WATER_LABEL,
  WATER_OPTIONS,
} from "@/lib/plants";
import type { Category, PetType, PlantDetails, Product, ProductKind } from "@/lib/types";

const PET_TYPES: PetType[] = ["dog", "cat", "rabbit", "bird", "fish", "reptile", "other"];

const EMPTY_PLANT: PlantDetails = {
  plant_type: "indoor",
  light_needs: "medium",
  water_needs: "medium",
  care_level: "easy",
  mature_height_cm: 0,
  pot_included: false,
  botanical_name: "",
};

export type ProductFormValues = {
  name: string;
  slug: string;
  description: string;
  category_id: string;
  product_kind: ProductKind;
  suitable_pet_types: PetType[];
  plant: PlantDetails | null;
  brand: string;
  price: number;
  compare_at_price: number;
  images: string[];
  stock: number;
};

export default function AdminProductForm({
  categories,
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  categories: Category[];
  initial?: Product;
  submitLabel: string;
  onSubmit: (values: ProductFormValues) => Promise<void>;
  onCancel?: () => void;
}) {
  const initialKind: ProductKind = initial?.product_kind ?? "pet";
  const [values, setValues] = useState<ProductFormValues>({
    name: initial?.name ?? "",
    slug: initial?.slug ?? "",
    description: initial?.description ?? "",
    category_id: initial?.category_id ?? categories[0]?.id ?? "",
    product_kind: initialKind,
    suitable_pet_types: initial?.suitable_pet_types ?? [],
    plant: initial?.plant ?? (initialKind === "plant" ? EMPTY_PLANT : null),
    brand: initial?.brand ?? "",
    price: initial?.price ?? 0,
    compare_at_price: initial?.compare_at_price ?? 0,
    images: initial?.images ?? [],
    stock: initial?.stock ?? 0,
  });
  const [imageDraft, setImageDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isPlant = values.product_kind === "plant";
  const plant = values.plant ?? EMPTY_PLANT;

  const inputClass =
    "rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50";

  function togglePetType(type: PetType) {
    setValues((v) => ({
      ...v,
      suitable_pet_types: v.suitable_pet_types.includes(type)
        ? v.suitable_pet_types.filter((t) => t !== type)
        : [...v.suitable_pet_types, type],
    }));
  }

  /** Switching kind swaps in the matching sub-form; the API clears the other side. */
  function changeKind(kind: ProductKind) {
    setValues((v) => ({
      ...v,
      product_kind: kind,
      plant: kind === "plant" ? (v.plant ?? EMPTY_PLANT) : null,
      suitable_pet_types: kind === "plant" ? [] : v.suitable_pet_types,
      // Categories are scoped per kind, so the current pick is likely invalid now.
      category_id: categories.find((c) => c.kind === kind)?.id ?? v.category_id,
    }));
  }

  function updatePlant<K extends keyof PlantDetails>(key: K, value: PlantDetails[K]) {
    setValues((v) => ({ ...v, plant: { ...(v.plant ?? EMPTY_PLANT), [key]: value } }));
  }

  function addImage() {
    const url = imageDraft.trim();
    if (!url || values.images.includes(url)) return;
    setValues((v) => ({ ...v, images: [...v.images, url] }));
    setImageDraft("");
  }

  function removeImage(url: string) {
    setValues((v) => ({ ...v, images: v.images.filter((image) => image !== url) }));
  }

  /** The first image is the one used on cards and in Open Graph tags. */
  function moveImage(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= values.images.length) return;
    setValues((v) => {
      const images = [...v.images];
      [images[index], images[target]] = [images[target], images[index]];
      return { ...v, images };
    });
  }

  // Only offer categories belonging to the kind being edited.
  const visibleCategories = categories.filter((c) => c.kind === values.product_kind);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit({
        ...values,
        plant: isPlant ? plant : null,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
      <div className="flex flex-col gap-1">
        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Product kind</span>
        <div className="flex gap-2">
          {(["pet", "plant"] as const).map((kind) => (
            <button
              key={kind}
              type="button"
              onClick={() => changeKind(kind)}
              className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                values.product_kind === kind
                  ? kind === "plant"
                    ? "border-emerald-600 bg-emerald-600 text-white"
                    : "border-amber-600 bg-amber-600 text-white"
                  : "border-zinc-300 text-zinc-600 hover:border-zinc-400 dark:border-zinc-700 dark:text-zinc-300"
              }`}
            >
              {kind === "plant" ? "Plant" : "Pet supply"}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
          Name
          <input required value={values.name} onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))} className={inputClass} />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
          Slug
          <input required value={values.slug} onChange={(e) => setValues((v) => ({ ...v, slug: e.target.value }))} className={inputClass} />
        </label>
      </div>

      <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
        Description
        <textarea
          rows={2}
          value={values.description}
          onChange={(e) => setValues((v) => ({ ...v, description: e.target.value }))}
          className={inputClass}
        />
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
          Category
          <select
            required
            value={values.category_id}
            onChange={(e) => setValues((v) => ({ ...v, category_id: e.target.value }))}
            className={inputClass}
          >
            {visibleCategories.length === 0 && <option value="">No {values.product_kind} categories yet</option>}
            {visibleCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
          {isPlant ? "Grower / brand" : "Brand"}
          <input value={values.brand} onChange={(e) => setValues((v) => ({ ...v, brand: e.target.value }))} className={inputClass} />
        </label>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
          Price ($)
          <input
            type="number"
            min={0.01}
            step={0.01}
            required
            value={values.price}
            onChange={(e) => setValues((v) => ({ ...v, price: Number(e.target.value) }))}
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
          Was ($) — 0 for no sale
          <input
            type="number"
            min={0}
            step={0.01}
            value={values.compare_at_price}
            onChange={(e) => setValues((v) => ({ ...v, compare_at_price: Number(e.target.value) }))}
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
          Stock
          <input
            type="number"
            min={0}
            required
            value={values.stock}
            onChange={(e) => setValues((v) => ({ ...v, stock: Number(e.target.value) }))}
            className={inputClass}
          />
        </label>
      </div>

      {values.compare_at_price > 0 && values.compare_at_price <= values.price && (
        <p className="text-xs text-amber-700 dark:text-amber-400">
          A &ldquo;was&rdquo; price at or below the selling price isn&apos;t a saving — it will be saved as 0 and no
          sale badge will show.
        </p>
      )}

      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          Images — the first is used on cards and social previews
        </span>

        {values.images.length > 0 && (
          <ul className="flex flex-col gap-1.5">
            {values.images.map((image, index) => (
              <li
                key={image}
                className="flex items-center gap-2 rounded-lg border border-zinc-200 px-2.5 py-1.5 dark:border-zinc-800"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image} alt="" className="h-9 w-9 shrink-0 rounded object-cover" />
                <span className="min-w-0 flex-1 truncate text-xs text-zinc-600 dark:text-zinc-400">{image}</span>
                {index === 0 && (
                  <span className="shrink-0 rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                    Main
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => moveImage(index, -1)}
                  disabled={index === 0}
                  aria-label="Move image up"
                  className="shrink-0 px-1 text-sm text-zinc-400 hover:text-zinc-700 disabled:opacity-30 dark:hover:text-zinc-200"
                >
                  ↑
                </button>
                <button
                  type="button"
                  onClick={() => moveImage(index, 1)}
                  disabled={index === values.images.length - 1}
                  aria-label="Move image down"
                  className="shrink-0 px-1 text-sm text-zinc-400 hover:text-zinc-700 disabled:opacity-30 dark:hover:text-zinc-200"
                >
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => removeImage(image)}
                  className="shrink-0 px-1 text-xs text-zinc-400 hover:text-red-600"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="flex gap-2">
          <input
            value={imageDraft}
            onChange={(e) => setImageDraft(e.target.value)}
            onKeyDown={(e) => {
              // Enter inside a URL field should add the image, not submit the form.
              if (e.key === "Enter") {
                e.preventDefault();
                addImage();
              }
            }}
            placeholder="https://placehold.co/600x600.png"
            className={`flex-1 ${inputClass}`}
          />
          <button
            type="button"
            onClick={addImage}
            disabled={!imageDraft.trim()}
            className="shrink-0 rounded-lg border border-zinc-300 px-3 py-2 text-xs font-semibold text-zinc-700 hover:border-zinc-400 disabled:opacity-50 dark:border-zinc-700 dark:text-zinc-300"
          >
            Add image
          </button>
        </div>
        <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
          Hosts must be listed in <code>next.config.ts</code> under <code>images.remotePatterns</code>, or the
          storefront will refuse to render them.
        </p>
      </div>

      {isPlant ? (
        <fieldset className="flex flex-col gap-3 rounded-lg border border-emerald-200 bg-emerald-50/40 p-3 dark:border-emerald-900/40 dark:bg-emerald-950/20">
          <legend className="px-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">Plant details</legend>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Plant type
              <select
                value={plant.plant_type}
                onChange={(e) => updatePlant("plant_type", e.target.value as PlantDetails["plant_type"])}
                className={inputClass}
              >
                {PLANT_TYPE_OPTIONS.map((type) => (
                  <option key={type} value={type}>
                    {PLANT_TYPE_LABEL[type]}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Botanical name
              <input
                value={plant.botanical_name}
                onChange={(e) => updatePlant("botanical_name", e.target.value)}
                placeholder="Monstera deliciosa"
                className={inputClass}
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Light
              <select
                value={plant.light_needs}
                onChange={(e) => updatePlant("light_needs", e.target.value as PlantDetails["light_needs"])}
                className={inputClass}
              >
                {LIGHT_OPTIONS.map((light) => (
                  <option key={light} value={light}>
                    {LIGHT_LABEL[light]}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Watering
              <select
                value={plant.water_needs}
                onChange={(e) => updatePlant("water_needs", e.target.value as PlantDetails["water_needs"])}
                className={inputClass}
              >
                {WATER_OPTIONS.map((water) => (
                  <option key={water} value={water}>
                    {WATER_LABEL[water]}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Care level
              <select
                value={plant.care_level}
                onChange={(e) => updatePlant("care_level", e.target.value as PlantDetails["care_level"])}
                className={inputClass}
              >
                {CARE_OPTIONS.map((care) => (
                  <option key={care} value={care}>
                    {CARE_LABEL[care]}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-2 items-end gap-3">
            <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Mature height (cm) — 0 if not a live plant
              <input
                type="number"
                min={0}
                max={3000}
                value={plant.mature_height_cm}
                onChange={(e) => updatePlant("mature_height_cm", Number(e.target.value))}
                className={inputClass}
              />
            </label>
            <label className="flex items-center gap-2 pb-2 text-xs text-zinc-700 dark:text-zinc-300">
              <input
                type="checkbox"
                checked={plant.pot_included}
                onChange={(e) => updatePlant("pot_included", e.target.checked)}
                className="accent-emerald-600"
              />
              Pot included
            </label>
          </div>
        </fieldset>
      ) : (
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">Suitable for</span>
          <div className="flex flex-wrap gap-3">
            {PET_TYPES.map((type) => (
              <label key={type} className="flex items-center gap-1 text-xs text-zinc-700 dark:text-zinc-300">
                <input type="checkbox" checked={values.suitable_pet_types.includes(type)} onChange={() => togglePetType(type)} />
                {type}
              </label>
            ))}
          </div>
        </div>
      )}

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
