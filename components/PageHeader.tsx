import Link from "next/link";

/**
 * The heading block every account page opens with.
 *
 * These pages were each written with their own idea of a title — some sentence
 * case, some Title Case, some with a subtitle and some without, and none with a
 * way back to the account hub they were reached from. Sharing one component
 * means the section reads as one product rather than seven pages.
 */
export default function PageHeader({
  title,
  subtitle,
  action,
  backHref,
  backLabel = "Account",
}: {
  title: string;
  subtitle?: string;
  /** Primary action for the page, right-aligned on wider screens. */
  action?: React.ReactNode;
  /** Where "back" goes. Omit on a page reached from the navbar directly. */
  backHref?: string;
  backLabel?: string;
}) {
  return (
    <header className="mb-8">
      {backHref && (
        <Link
          href={backHref}
          className="mb-3 inline-flex items-center gap-1 text-sm font-medium text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <span aria-hidden>←</span> {backLabel}
        </Link>
      )}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">{title}</h1>
          {subtitle && <p className="mt-1.5 text-sm text-zinc-500 dark:text-zinc-400">{subtitle}</p>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </header>
  );
}
