"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import PetForm, { type PetFormValues } from "@/components/PetForm";
import type { Pet } from "@/lib/types";

export default function NewPetPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login?next=/pets/new");
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return <div className="px-4 py-16 text-center text-zinc-500 dark:text-zinc-400">Loading…</div>;
  }

  async function handleSubmit(values: PetFormValues) {
    await api.post<Pet>("/pets", values);
    router.push("/pets");
  }

  return (
    <div className="mx-auto w-full max-w-md px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Add a pet</h1>
      <div className="mt-6">
        <PetForm submitLabel="Add pet" onSubmit={handleSubmit} />
      </div>
    </div>
  );
}
