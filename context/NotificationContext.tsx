"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import type { Notification, NotificationFeed } from "@/lib/types";

type NotificationContextValue = {
  items: Notification[];
  unread: number;
  loading: boolean;
  refresh: () => Promise<void>;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
  dismiss: (id: string) => Promise<void>;
  clearRead: () => Promise<void>;
};

const NotificationContext = createContext<NotificationContextValue | null>(null);
const EMPTY: NotificationFeed = { items: [], unread: 0 };

/**
 * How often the badge re-checks while the tab is open. Long, because nothing
 * here is urgent enough to justify a tighter loop — and paused entirely while
 * the tab is hidden, so a forgotten background tab doesn't poll all day.
 */
const POLL_MS = 60_000;

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [feed, setFeed] = useState<NotificationFeed>(EMPTY);
  const [loading, setLoading] = useState(false);

  // Guards against a slow response from a previous session landing after
  // logout and repopulating a feed that should be empty.
  const requestRef = useRef(0);

  const refresh = useCallback(async () => {
    if (!user) {
      requestRef.current += 1;
      setFeed(EMPTY);
      return;
    }
    const token = ++requestRef.current;
    setLoading(true);
    try {
      const data = await api.get<NotificationFeed>("/notifications?limit=30");
      if (token === requestRef.current) setFeed(data);
    } catch {
      if (token === requestRef.current) setFeed(EMPTY);
    } finally {
      if (token === requestRef.current) setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    // Server-backed and re-synced whenever auth state changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (!user) return;

    const tick = () => {
      if (document.visibilityState === "visible") refresh();
    };
    const timer = window.setInterval(tick, POLL_MS);
    // Coming back to the tab is the moment a stale badge is most visible, so
    // catch up immediately rather than waiting out the rest of the interval.
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [user, refresh]);

  // Every mutation below updates local state first and reconciles with the
  // server response only on failure: marking something read is not worth a
  // spinner, and the feed is re-fetched on the next poll regardless.
  const markRead = useCallback(async (id: string) => {
    setFeed((prev) => {
      const target = prev.items.find((n) => n.id === id);
      if (!target || target.read) return prev;
      return {
        items: prev.items.map((n) => (n.id === id ? { ...n, read: true } : n)),
        unread: Math.max(prev.unread - 1, 0),
      };
    });
    try {
      await api.post(`/notifications/${id}/read`);
    } catch {
      // Leave the optimistic state; the next poll corrects it.
    }
  }, []);

  const markAllRead = useCallback(async () => {
    setFeed((prev) => ({ items: prev.items.map((n) => ({ ...n, read: true })), unread: 0 }));
    try {
      await api.post("/notifications/read-all");
    } catch {
      // As above.
    }
  }, []);

  const dismiss = useCallback(async (id: string) => {
    setFeed((prev) => {
      const target = prev.items.find((n) => n.id === id);
      return {
        items: prev.items.filter((n) => n.id !== id),
        unread: target && !target.read ? Math.max(prev.unread - 1, 0) : prev.unread,
      };
    });
    try {
      await api.delete(`/notifications/${id}`);
    } catch {
      // As above.
    }
  }, []);

  const clearRead = useCallback(async () => {
    setFeed((prev) => ({ ...prev, items: prev.items.filter((n) => !n.read) }));
    try {
      await api.delete("/notifications/read");
    } catch {
      // As above.
    }
  }, []);

  const value = useMemo<NotificationContextValue>(
    () => ({
      items: feed.items,
      unread: feed.unread,
      loading,
      refresh,
      markRead,
      markAllRead,
      dismiss,
      clearRead,
    }),
    [feed, loading, refresh, markRead, markAllRead, dismiss, clearRead]
  );

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotifications must be used within NotificationProvider");
  return ctx;
}
