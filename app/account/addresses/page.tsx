"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError } from "@/lib/api";
import AddressForm, { type AddressFormValues } from "@/components/AddressForm";
import type { Address } from "@/lib/types";

export default function AddressesPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [addresses, setAddresses] = useState<Address[] | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login?next=/account/addresses");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (user) {
      api.get<Address[]>("/users/me/addresses").then(setAddresses).catch(() => setAddresses([]));
    }
  }, [user]);

  if (loading || !user || addresses === null) {
    return <div className="px-4 py-16 text-center text-zinc-500 dark:text-zinc-400">Loading…</div>;
  }

  async function handleAdd(values: AddressFormValues) {
    const address = await api.post<Address>("/users/me/addresses", values);
    setAddresses((prev) => normalizeDefault(prev ?? [], address));
    setAdding(false);
  }

  async function handleUpdate(addressId: string, values: AddressFormValues) {
    const updated = await api.patch<Address>(`/users/me/addresses/${addressId}`, values);
    setAddresses((prev) => normalizeDefault(prev ?? [], updated));
    setEditingId(null);
  }

  async function handleDelete(addressId: string) {
    if (!confirm("Remove this address?")) return;
    try {
      await api.delete(`/users/me/addresses/${addressId}`);
      setAddresses((prev) => prev?.filter((a) => a.id !== addressId) ?? null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not delete address.");
    }
  }

  function normalizeDefault(list: Address[], changed: Address): Address[] {
    const withoutChanged = list.filter((a) => a.id !== changed.id);
    const next = changed.is_default ? withoutChanged.map((a) => ({ ...a, is_default: false })) : withoutChanged;
    return [...next, changed];
  }

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Addresses</h1>
        {!adding && (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="rounded-full bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-700"
          >
            Add address
          </button>
        )}
      </div>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      {adding && (
        <div className="mt-6">
          <AddressForm submitLabel="Add address" onSubmit={handleAdd} onCancel={() => setAdding(false)} />
        </div>
      )}

      <div className="mt-6 flex flex-col gap-4">
        {addresses.length === 0 && !adding && (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">No saved addresses yet.</p>
        )}

        {addresses.map((address) =>
          editingId === address.id ? (
            <AddressForm
              key={address.id}
              initial={address}
              submitLabel="Save changes"
              onSubmit={(values) => handleUpdate(address.id, values)}
              onCancel={() => setEditingId(null)}
            />
          ) : (
            <div key={address.id} className="flex items-start justify-between rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
              <div className="text-sm text-zinc-700 dark:text-zinc-300">
                <p className="font-semibold text-zinc-900 dark:text-zinc-50">
                  {address.label} {address.is_default && <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-900 dark:text-amber-300">Default</span>}
                </p>
                <p className="mt-1">{address.name}</p>
                <p>
                  {address.line1}
                  {address.line2 && `, ${address.line2}`}
                </p>
                <p>
                  {address.city}, {address.state} {address.zip}
                </p>
                <p>{address.phone}</p>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <button type="button" onClick={() => setEditingId(address.id)} className="font-semibold text-amber-700 hover:underline dark:text-amber-400">
                  Edit
                </button>
                <button type="button" onClick={() => handleDelete(address.id)} className="text-zinc-400 hover:text-red-600">
                  Remove
                </button>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}
