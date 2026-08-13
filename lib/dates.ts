/**
 * Date formatting shared by the feed, subscriptions, and support threads.
 *
 * All three render timestamps that are usually recent, where "2 hours ago"
 * carries the meaning and an exact date does not. Kept in one place so the
 * cutoffs — and the point at which relative gives way to absolute — stay the
 * same wherever a time is shown.
 */

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** "just now" · "5m ago" · "3h ago" · "2d ago" · "12 Mar" past a week. */
export function timeAgo(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";

  const elapsed = Date.now() - then;
  // A clock a few seconds ahead of the server shouldn't read "in the future".
  if (elapsed < MINUTE) return "just now";
  if (elapsed < HOUR) return `${Math.floor(elapsed / MINUTE)}m ago`;
  if (elapsed < DAY) return `${Math.floor(elapsed / HOUR)}h ago`;
  if (elapsed < 7 * DAY) return `${Math.floor(elapsed / DAY)}d ago`;
  return formatDate(iso);
}

/** "12 Mar 2025", or an empty string for a missing or unparseable value. */
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime())
    ? ""
    : parsed.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

/** Same, with the time — for a thread where the order of messages matters. */
export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "";
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? "" : parsed.toLocaleString();
}

/**
 * How a scheduled date reads relative to today: "today", "tomorrow", "in 5
 * days", or "3 days ago" once it has slipped past. Subscriptions live or die on
 * this being legible at a glance.
 */
export function relativeDay(iso: string | null | undefined): string {
  if (!iso) return "";
  const target = new Date(iso);
  if (Number.isNaN(target.getTime())) return "";

  // Compared as calendar days, not elapsed milliseconds — a delivery due at
  // 11pm tonight is "today", not "in 0 days".
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const startOfTarget = new Date(target);
  startOfTarget.setHours(0, 0, 0, 0);

  const days = Math.round((startOfTarget.getTime() - startOfToday.getTime()) / DAY);
  if (days === 0) return "today";
  if (days === 1) return "tomorrow";
  if (days === -1) return "yesterday";
  if (days > 1) return `in ${days} days`;
  return `${Math.abs(days)} days ago`;
}
