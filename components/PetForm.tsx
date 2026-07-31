"use client";

import { useState } from "react";
import type { Gender, Pet, PetType } from "@/lib/types";

const PET_TYPES: { value: PetType; label: string }[] = [
  { value: "dog", label: "Dog" },
  { value: "cat", label: "Cat" },
  { value: "rabbit", label: "Rabbit" },
  { value: "bird", label: "Bird" },
  { value: "fish", label: "Fish" },
  { value: "reptile", label: "Reptile" },
  { value: "other", label: "Other" },
];

const GENDERS: { value: Gender; label: string }[] = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "unknown", label: "Unknown" },
];

export type PetFormValues = {
  name: string;
  pet_type: PetType;
  breed: string;
  age_years: number;
  weight_kg: number;
  gender: Gender;
  special_requirements: string;
};

export default function PetForm({
  initial,
  submitLabel,
  onSubmit,
}: {
  initial?: Pet;
  submitLabel: string;
  onSubmit: (values: PetFormValues) => Promise<void>;
}) {
  const [values, setValues] = useState<PetFormValues>({
    name: initial?.name ?? "",
    pet_type: initial?.pet_type ?? "dog",
    breed: initial?.breed ?? "",
    age_years: initial?.age_years ?? 0,
    weight_kg: initial?.weight_kg ?? 0,
    gender: initial?.gender ?? "unknown",
    special_requirements: initial?.special_requirements ?? "",
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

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

  const inputClass =
    "rounded-lg border border-zinc-300 px-3 py-2 text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50";

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">
        Name
        <input
          type="text"
          required
          value={values.name}
          onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
          className={inputClass}
        />
      </label>

      <div className="grid grid-cols-2 gap-4">
        <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Type
          <select
            value={values.pet_type}
            onChange={(e) => setValues((v) => ({ ...v, pet_type: e.target.value as PetType }))}
            className={inputClass}
          >
            {PET_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Gender
          <select
            value={values.gender}
            onChange={(e) => setValues((v) => ({ ...v, gender: e.target.value as Gender }))}
            className={inputClass}
          >
            {GENDERS.map((g) => (
              <option key={g.value} value={g.value}>
                {g.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">
        Breed
        <input
          type="text"
          value={values.breed}
          onChange={(e) => setValues((v) => ({ ...v, breed: e.target.value }))}
          className={inputClass}
        />
      </label>

      <div className="grid grid-cols-2 gap-4">
        <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Age (years)
          <input
            type="number"
            min={0}
            max={50}
            step={0.1}
            value={values.age_years}
            onChange={(e) => setValues((v) => ({ ...v, age_years: Number(e.target.value) }))}
            className={inputClass}
          />
        </label>

        <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Weight (kg)
          <input
            type="number"
            min={0}
            max={200}
            step={0.1}
            value={values.weight_kg}
            onChange={(e) => setValues((v) => ({ ...v, weight_kg: Number(e.target.value) }))}
            className={inputClass}
          />
        </label>
      </div>

      <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">
        Special requirements
        <textarea
          rows={3}
          value={values.special_requirements}
          onChange={(e) => setValues((v) => ({ ...v, special_requirements: e.target.value }))}
          placeholder="Allergies, medications, dietary needs…"
          className={inputClass}
        />
      </label>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="mt-2 w-fit rounded-full bg-amber-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-amber-700 disabled:opacity-60"
      >
        {submitting ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
