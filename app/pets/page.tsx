"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError } from "@/lib/api";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import ListSkeleton from "@/components/ListSkeleton";
import { PawIcon, TrashIcon } from "@/components/icons";
import type { Pet } from "@/lib/types";

const PET_TYPE_LABEL: Record<string, string> = {
  dog: "Dog",
  cat: "Cat",
  rabbit: "Rabbit",
  bird: "Bird",
  fish: "Fish",
  reptile: "Reptile",
  other: "Other",
};

/** Only the facts that are actually recorded — an empty field says nothing. */
function petDetails(pet: Pet): string[] {
  const parts = [PET_TYPE_LABEL[pet.pet_type] ?? pet.pet_type];
  if (pet.breed) parts.push(pet.breed);
  if (pet.age_years > 0) parts.push(`${pet.age_years} ${pet.age_years === 1 ? "year" : "years"} old`);
  if (pet.weight_kg > 0) parts.push(`${pet.weight_kg} kg`);
  return parts;
}

export default function PetsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [pets, setPets] = useState<Pet[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login?next=/pets");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (user) {
      api.get<Pet[]>("/pets").then(setPets).catch(() => setPets([]));
    }
  }, [user]);

  async function handleDelete(pet: Pet) {
    if (!confirm(`Remove ${pet.name}'s profile? This can't be undone.`)) return;
    setError(null);
    try {
      await api.delete(`/pets/${pet.id}`);
      setPets((prev) => prev?.filter((p) => p.id !== pet.id) ?? null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not remove this pet profile.");
    }
  }

  if (loading || !user || pets === null) {
    return <ListSkeleton rows={2} />;
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
      <PageHeader
        title="Pet profiles"
        subtitle="Keeping these current sharpens the recommendations we make you."
        backHref="/account"
        action={
          pets.length > 0 ? (
            <Link
              href="/pets/new"
              className="rounded-full bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-amber-700"
            >
              Add a pet
            </Link>
          ) : undefined
        }
      />

      {error && (
        <p className="mb-4 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-400">
          {error}
        </p>
      )}

      {pets.length === 0 ? (
        <EmptyState
          icon={<PawIcon className="h-6 w-6" />}
          title="No pets yet"
          body="Tell us who you're shopping for — breed, age and weight — and we'll tailor what we put in front of you."
          actionHref="/pets/new"
          actionLabel="Add your first pet"
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {pets.map((pet) => (
            <li
              key={pet.id}
              className="flex items-center gap-4 rounded-2xl border border-zinc-200 bg-white p-5 transition-colors hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/50 dark:hover:border-zinc-700"
            >
              <span
                aria-hidden
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-lg font-extrabold uppercase text-amber-600 dark:bg-amber-500/10 dark:text-amber-400"
              >
                {pet.name.charAt(0)}
              </span>

              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-zinc-900 dark:text-zinc-50">{pet.name}</p>
                <p className="mt-0.5 truncate text-sm text-zinc-500 dark:text-zinc-400">
                  {petDetails(pet).join(" · ")}
                </p>
                {pet.special_requirements && (
                  <p className="mt-1.5 truncate text-xs text-zinc-400 dark:text-zinc-500">
                    {pet.special_requirements}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <Link
                  href={`/pets/${pet.id}`}
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  Edit
                </Link>
                {/* Destructive, so it reads as destructive — the old version was
                    a grey link that only turned red once you were already on it. */}
                <button
                  type="button"
                  onClick={() => handleDelete(pet)}
                  aria-label={`Remove ${pet.name}`}
                  className="rounded-lg p-2 text-zinc-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                >
                  <TrashIcon className="h-4.5 w-4.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
