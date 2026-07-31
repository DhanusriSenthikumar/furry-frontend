import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-zinc-200 py-8 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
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
