"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError } from "@/lib/api";
import AddressForm, { type AddressFormValues } from "@/components/AddressForm";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import ListSkeleton from "@/components/ListSkeleton";
import { MapPinIcon, TrashIcon } from "@/components/icons";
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
    return <ListSkeleton rows={2} maxWidth="max-w-2xl" />;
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
    <div className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-6">
      <PageHeader
        title="Addresses"
        subtitle="Where your orders and subscription deliveries get sent."
        backHref="/account"
        action={
          !adding && addresses.length > 0 ? (
            <button
              type="button"
              onClick={() => setAdding(true)}
              className="rounded-full bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-amber-700"
            >
              Add address
            </button>
          ) : undefined
        }
      />

      {error && (
        <p className="mb-4 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-400">
          {error}
        </p>
      )}

      {adding && (
        <div className="mb-6">
          <AddressForm submitLabel="Add address" onSubmit={handleAdd} onCancel={() => setAdding(false)} />
        </div>
      )}

      <div className="flex flex-col gap-3">
        {addresses.length === 0 && !adding && (
          <EmptyState
            icon={<MapPinIcon className="h-6 w-6" />}
            title="No saved addresses"
            body="Save an address once and it'll be picked for you at checkout, and offered when you set up a subscription."
          >
            <button
              type="button"
              onClick={() => setAdding(true)}
              className="rounded-full bg-amber-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-amber-700"
            >
              Add an address
            </button>
          </EmptyState>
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
            <div
              key={address.id}
              className={`flex items-start justify-between gap-4 rounded-2xl border bg-white p-5 transition-colors dark:bg-zinc-900/50 ${
                address.is_default
                  ? "border-amber-300 dark:border-amber-900/60"
                  : "border-zinc-200 hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700"
              }`}
            >
              <div className="min-w-0 text-sm text-zinc-600 dark:text-zinc-400">
                <p className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-zinc-900 dark:text-zinc-50">{address.label}</span>
                  {address.is_default && (
                    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">
                      Default
                    </span>
                  )}
                </p>
                {/* address, not a stack of <p>s — a postal address is one block
                    of text, and marking it up as one lets screen readers and
                    copy-paste both treat it that way. */}
                <address className="mt-1.5 not-italic leading-relaxed">
                  {address.name}
                  <br />
                  {address.line1}
                  {address.line2 && `, ${address.line2}`}
                  <br />
                  {address.city}, {address.state} {address.zip}
                </address>
                <p className="mt-1.5 text-zinc-400 dark:text-zinc-500">{address.phone}</p>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => setEditingId(address.id)}
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(address.id)}
                  aria-label={`Remove ${address.label} address`}
                  className="rounded-lg p-2 text-zinc-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                >
                  <TrashIcon className="h-4.5 w-4.5" />
                </button>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}
