"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useNotifications } from "@/context/NotificationContext";
import { presentationFor } from "@/lib/notifications";
import { timeAgo } from "@/lib/dates";
import { BellIcon, CheckIcon, CloseIcon } from "@/components/icons";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import ListSkeleton from "@/components/ListSkeleton";

export default function NotificationsPage() {
  const { user, loading } = useAuth();
  const { items, unread, loading: feedLoading, markRead, markAllRead, dismiss, clearRead } = useNotifications();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login?next=/notifications");
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return <ListSkeleton rows={3} rowClassName="h-20" maxWidth="max-w-2xl" />;
  }

  const hasRead = items.some((n) => n.read);

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-6">
      <PageHeader
        title="Notifications"
        subtitle={unread > 0 ? `${unread} unread` : "You're all caught up"}
        backHref="/account"
        action={
        <div className="flex gap-2">
          {unread > 0 && (
            <button
              type="button"
              onClick={() => markAllRead()}
              className="flex items-center gap-1.5 rounded-full border border-zinc-300 px-3.5 py-2 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <CheckIcon className="h-3.5 w-3.5" />
              Mark all read
            </button>
          )}
          {hasRead && (
            <button
              type="button"
              onClick={() => clearRead()}
              className="rounded-full px-3.5 py-2 text-xs font-semibold text-zinc-500 transition-colors hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
            >
              Clear read
            </button>
          )}
        </div>
        }
      />

      {items.length === 0 ? (
        <EmptyState
          icon={<BellIcon className="h-6 w-6" />}
          title={feedLoading ? "Loading…" : "Nothing yet"}
          body="Order updates, restock alerts, rewards, and replies from our team all land here."
        />
      ) : (
        <ul className="flex flex-col gap-2">
          {items.map((notification) => {
            const { Icon, tone } = presentationFor(notification.kind);
            // Only linked notifications become clickable; the rest are read in
            // place, so nothing looks interactive that isn't.
            const Body = (
              <>
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone}`}>
                  <Icon className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-start gap-2">
                    <span
                      className={`flex-1 text-sm leading-snug ${
                        notification.read
                          ? "text-zinc-700 dark:text-zinc-300"
                          : "font-bold text-zinc-900 dark:text-white"
                      }`}
                    >
                      {notification.title}
                    </span>
                    {!notification.read && (
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-amber-500" aria-hidden />
                    )}
                  </span>
                  {notification.body && (
                    <span className="mt-1 block text-sm text-zinc-500 dark:text-zinc-400">{notification.body}</span>
                  )}
                  <span className="mt-1.5 block text-xs text-zinc-400 dark:text-zinc-500">
                    {timeAgo(notification.created_at)}
                  </span>
                </span>
              </>
            );

            const shell = `group relative flex w-full items-start gap-3.5 rounded-2xl border p-4 pr-10 text-left transition-colors ${
              notification.read
                ? "border-zinc-200 dark:border-zinc-800"
                : "border-amber-200 bg-amber-50/40 dark:border-amber-900/50 dark:bg-amber-500/4"
            }`;

            return (
              <li key={notification.id} className="relative">
                {notification.link ? (
                  <Link href={notification.link} onClick={() => markRead(notification.id)} className={`${shell} hover:border-amber-300 dark:hover:border-amber-900`}>
                    {Body}
                  </Link>
                ) : (
                  <button type="button" onClick={() => markRead(notification.id)} className={shell}>
                    {Body}
                  </button>
                )}

                {/* Outside the link — nesting it would fire both. */}
                <button
                  type="button"
                  onClick={() => dismiss(notification.id)}
                  aria-label="Dismiss notification"
                  className="absolute right-3 top-3 rounded-md p-1 text-zinc-300 transition-colors hover:bg-zinc-200 hover:text-zinc-700 dark:text-zinc-600 dark:hover:bg-zinc-700 dark:hover:text-zinc-100"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
