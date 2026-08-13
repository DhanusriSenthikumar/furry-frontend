"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useNotifications } from "@/context/NotificationContext";
import { BellIcon, CheckIcon, CloseIcon } from "@/components/icons";
import { presentationFor } from "@/lib/notifications";
import { timeAgo } from "@/lib/dates";
import type { Notification } from "@/lib/types";

/** Past 9 the exact number stops being useful — it's chrome, not data. */
function badgeLabel(n: number) {
  return n > 9 ? "9+" : String(n);
}

export default function NotificationBell({ className = "" }: { className?: string }) {
  const { items, unread, markRead, markAllRead, dismiss } = useNotifications();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const router = useRouter();

  // Navigating dismisses the panel. Adjusted during render rather than in an
  // effect so it never paints on the new route, matching the account menu.
  const [renderedPath, setRenderedPath] = useState(pathname);
  if (renderedPath !== pathname) {
    setRenderedPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function openNotification(notification: Notification) {
    // Reading is what clicking means, whether or not there is anywhere to go.
    if (!notification.read) markRead(notification.id);
    setOpen(false);
    if (notification.link) router.push(notification.link);
  }

  const recent = items.slice(0, 8);

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        onClick={() => setOpen((wasOpen) => !wasOpen)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
        className={className}
      >
        <BellIcon filled={unread > 0} width={20} height={20} />
        {unread > 0 && (
          <span className="absolute right-1 top-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white dark:ring-zinc-950">
            {badgeLabel(unread)}
          </span>
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-[22rem] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-3 dark:border-zinc-800">
            <p className="text-sm font-semibold text-zinc-900 dark:text-white">Notifications</p>
            {unread > 0 && (
              <button
                type="button"
                onClick={() => markAllRead()}
                className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-amber-700 transition-colors hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-500/10"
              >
                <CheckIcon className="h-3.5 w-3.5" />
                Mark all read
              </button>
            )}
          </div>

          {recent.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">You&apos;re all caught up</p>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                Order updates, restocks, and replies will show up here.
              </p>
            </div>
          ) : (
            <ul className="max-h-96 overflow-y-auto">
              {recent.map((notification) => {
                const { Icon, tone } = presentationFor(notification.kind);
                return (
                  <li key={notification.id} className="group relative border-b border-zinc-100 last:border-0 dark:border-zinc-800/70">
                    <button
                      type="button"
                      onClick={() => openNotification(notification)}
                      className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-800/60 ${
                        notification.read ? "" : "bg-amber-50/40 dark:bg-amber-500/4"
                      }`}
                    >
                      <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${tone}`}>
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-start gap-2">
                          <span
                            className={`flex-1 text-sm leading-snug ${
                              notification.read
                                ? "text-zinc-700 dark:text-zinc-300"
                                : "font-semibold text-zinc-900 dark:text-white"
                            }`}
                          >
                            {notification.title}
                          </span>
                          {!notification.read && (
                            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-amber-500" aria-hidden />
                          )}
                        </span>
                        {notification.body && (
                          <span className="mt-0.5 line-clamp-2 block text-xs text-zinc-500 dark:text-zinc-400">
                            {notification.body}
                          </span>
                        )}
                        <span className="mt-1 block text-[11px] text-zinc-400 dark:text-zinc-500">
                          {timeAgo(notification.created_at)}
                        </span>
                      </span>
                    </button>

                    {/* Sits outside the button — a dismiss nested inside a
                        navigating control would fire both. */}
                    <button
                      type="button"
                      onClick={() => dismiss(notification.id)}
                      aria-label="Dismiss notification"
                      className="absolute right-2 top-2 hidden rounded-md p-1 text-zinc-400 transition-colors hover:bg-zinc-200 hover:text-zinc-700 group-hover:block dark:hover:bg-zinc-700 dark:hover:text-zinc-100"
                    >
                      <CloseIcon className="h-3.5 w-3.5" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          <Link
            href="/notifications"
            className="block border-t border-zinc-100 px-4 py-2.5 text-center text-xs font-semibold text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
          >
            See all notifications
          </Link>
        </div>
      )}
    </div>
  );
}
