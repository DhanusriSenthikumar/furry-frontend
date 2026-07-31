"use client";

import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { User } from "@/lib/types";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[] | null>(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  function loadUsers(query = "") {
    const qs = query ? `?search=${encodeURIComponent(query)}` : "";
    api.get<User[]>(`/users${qs}`).then(setUsers).catch(() => setUsers([]));
  }

  useEffect(() => loadUsers(), []);

  async function toggleAdmin(user: User) {
    setBusyId(user.id);
    setError(null);
    try {
      await api.patch<User>(`/users/${user.id}`, { is_admin: !user.is_admin });
      loadUsers(search);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not update user.");
    } finally {
      setBusyId(null);
    }
  }

  async function toggleActive(user: User) {
    setBusyId(user.id);
    setError(null);
    try {
      await api.patch<User>(`/users/${user.id}`, { is_active: !user.is_active });
      loadUsers(search);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not update user.");
    } finally {
      setBusyId(null);
    }
  }

  if (users === null) {
    return <p className="text-sm text-zinc-500 dark:text-zinc-400">Loading…</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Users</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadUsers(search);
          }}
        >
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name…"
            className="rounded-full border border-zinc-300 px-4 py-1.5 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
          />
        </form>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex flex-col gap-2">
        {users.map((user) => (
          <div key={user.id} className="flex items-center justify-between rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
            <div>
              <p className="font-semibold text-zinc-900 dark:text-zinc-50">
                {user.name}
                {user.is_admin && (
                  <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-900 dark:text-amber-300">
                    Admin
                  </span>
                )}
                {!user.is_active && (
                  <span className="ml-2 rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                    Deactivated
                  </span>
                )}
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{user.email}</p>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <button
                type="button"
                disabled={busyId === user.id}
                onClick={() => toggleAdmin(user)}
                className="font-semibold text-amber-700 hover:underline dark:text-amber-400 disabled:opacity-60"
              >
                {user.is_admin ? "Revoke admin" : "Make admin"}
              </button>
              <button
                type="button"
                disabled={busyId === user.id}
                onClick={() => toggleActive(user)}
                className="text-zinc-500 hover:underline disabled:opacity-60"
              >
                {user.is_active ? "Deactivate" : "Reactivate"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
