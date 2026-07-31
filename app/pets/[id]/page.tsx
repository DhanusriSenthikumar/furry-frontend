"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError } from "@/lib/api";
import PetForm, { type PetFormValues } from "@/components/PetForm";
import type { Pet } from "@/lib/types";

export default function EditPetPage() {
  const { id } = useParams<{ id: string }>();
  const { user, loading } = useAuth();
  const router = useRouter();
  const [pet, setPet] = useState<Pet | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/login?next=/pets/${id}`);
    }
  }, [loading, user, router, id]);

  useEffect(() => {
    if (user) {
      api
        .get<Pet>(`/pets/${id}`)
        .then(setPet)
        .catch((err) => setError(err instanceof ApiError ? err.message : "Could not load pet."));
    }
  }, [user, id]);

  if (loading || !user) {
    return <div className="px-4 py-16 text-center text-zinc-500 dark:text-zinc-400">Loading…</div>;
  }

  if (error) {
    return <div className="px-4 py-16 text-center text-red-600">{error}</div>;
  }

  if (!pet) {
    return <div className="px-4 py-16 text-center text-zinc-500 dark:text-zinc-400">Loading…</div>;
  }

  async function handleSubmit(values: PetFormValues) {
    await api.put<Pet>(`/pets/${id}`, values);
    router.push("/pets");
  }

  return (
    <div className="mx-auto w-full max-w-md px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Edit {pet.name}</h1>
      <div className="mt-6">
        <PetForm initial={pet} submitLabel="Save changes" onSubmit={handleSubmit} />
      </div>
    </div>
  );
}
