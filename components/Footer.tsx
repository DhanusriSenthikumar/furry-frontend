"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * The catalogue pages run as a locked full-height shell on desktop: their
 * filter rail and card grid scroll independently and the document itself does
 * not scroll at all. A footer sitting below that would put the page back over
 * the viewport height and reintroduce the document scrollbar the shell exists
 * to remove — so on those two routes it shows only at the widths where the page
 * really does flow.
 */
const APP_SHELL_ROUTES = ["/products", "/plants"];

export default function Footer() {
  const pathname = usePathname();
  const appShell = APP_SHELL_ROUTES.includes(pathname);

  return (
    <footer
      className={`border-t border-zinc-200 py-8 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400 ${
        appShell ? "lg:hidden" : ""
      }`}
    >
      <nav className="mb-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
        <Link href="/products" className="hover:text-amber-600">
          Pet supplies
        </Link>
        <Link href="/plants" className="hover:text-emerald-600">
          Plants
        </Link>
        <Link href="/orders" className="hover:text-zinc-800 dark:hover:text-zinc-200">
          Orders
        </Link>
        <Link href="/account" className="hover:text-zinc-800 dark:hover:text-zinc-200">
          Account
        </Link>
      </nav>
      <p>
        Furry Friends Pet &amp; Plant Co. — food and grooming for dogs, cats, and small pets, plus indoor and outdoor
        plants, herbs, and garden care.
      </p>
    </footer>
  );
}
