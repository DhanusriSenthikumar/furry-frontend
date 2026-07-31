"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError } from "@/lib/api";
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

  async function handleDelete(petId: string) {
    if (!confirm("Remove this pet profile?")) return;
    try {
      await api.delete(`/pets/${petId}`);
      setPets((prev) => prev?.filter((p) => p.id !== petId) ?? null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not delete pet.");
    }
  }

  if (loading || !user || pets === null) {
    return <div className="px-4 py-16 text-center text-zinc-500 dark:text-zinc-400">Loading…</div>;
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">My Pets</h1>
        <Link href="/pets/new" className="rounded-full bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-700">
          Add a pet
        </Link>
      </div>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      {pets.length === 0 ? (
        <p className="mt-10 text-sm text-zinc-500 dark:text-zinc-400">
          No pets yet. Add a pet profile to keep track of their details.
        </p>
      ) : (
        <div className="mt-8 flex flex-col gap-4">
          {pets.map((pet) => (
            <div key={pet.id} className="flex items-center justify-between rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
              <div>
                <p className="font-semibold text-zinc-900 dark:text-zinc-50">{pet.name}</p>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  {PET_TYPE_LABEL[pet.pet_type] ?? pet.pet_type}
                  {pet.breed && ` · ${pet.breed}`}
                  {pet.age_years > 0 && ` · ${pet.age_years} yrs`}
                  {pet.weight_kg > 0 && ` · ${pet.weight_kg} kg`}
                </p>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Link href={`/pets/${pet.id}`} className="font-semibold text-amber-700 hover:underline dark:text-amber-400">
                  Edit
                </Link>
                <button type="button" onClick={() => handleDelete(pet.id)} className="text-zinc-400 hover:text-red-600">
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
