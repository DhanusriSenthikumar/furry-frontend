/**
 * The loading state for a list-shaped account page.
 *
 * Replaces the centred "Loading…" these pages used to show. A skeleton in
 * roughly the shape of the answer keeps the page from jumping when the data
 * lands, and — on the pages that redirect signed-out visitors — avoids flashing
 * the word "Loading" at someone who is about to be sent to the login screen.
 */
export default function ListSkeleton({
  rows = 3,
  rowClassName = "h-24",
  maxWidth = "max-w-3xl",
}: {
  rows?: number;
  /** Match the real row's height so nothing shifts on load. */
  rowClassName?: string;
  maxWidth?: string;
}) {
  return (
    <div className={`mx-auto w-full ${maxWidth} px-4 py-12 sm:px-6`} aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading…</span>
      <div className="h-9 w-52 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-800" />
      <div className="mt-2 h-4 w-72 max-w-full animate-pulse rounded bg-zinc-100 dark:bg-zinc-800" />
      <div className="mt-8 flex flex-col gap-3">
        {Array.from({ length: rows }, (_, i) => (
          <div
            key={i}
            className={`${rowClassName} animate-pulse rounded-2xl bg-zinc-100 dark:bg-zinc-800`}
          />
        ))}
      </div>
    </div>
  );
}
