import Link from "next/link";

/**
 * What a page shows when there is nothing to show.
 *
 * An empty account page is usually a customer's *first* view of it — no orders,
 * no pets, no saved addresses yet — so it is worth more than a grey sentence.
 * Each one names the thing that is missing and offers the single action that
 * would fill it.
 */
export default function EmptyState({
  icon,
  title,
  body,
  actionHref,
  actionLabel,
  children,
}: {
  icon?: React.ReactNode;
  title: string;
  body?: string;
  actionHref?: string;
  actionLabel?: string;
  /** For an action that isn't a link — a button that opens a form in place. */
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-zinc-300 px-6 py-16 text-center dark:border-zinc-700">
      {icon && (
        <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400">
          {icon}
        </span>
      )}

      <p className="text-lg font-bold text-zinc-900 dark:text-white">{title}</p>
      {body && <p className="mt-1.5 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">{body}</p>}

      {actionHref && actionLabel && (
        <Link
          href={actionHref}
          className="mt-6 rounded-full bg-amber-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-amber-700"
        >
          {actionLabel}
        </Link>
      )}
      {children && <div className="mt-6">{children}</div>}
    </div>
  );
}
