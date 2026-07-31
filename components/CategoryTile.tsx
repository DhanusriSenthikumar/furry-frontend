import Link from "next/link";
import type { ReactNode } from "react";

export default function CategoryTile({
  href,
  title,
  description,
  icon,
}: {
  href: string;
  title: string;
  description: string;
  icon: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="group flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-br from-amber-100 to-orange-50 p-8 transition-transform hover:-translate-y-1 dark:from-zinc-800 dark:to-zinc-900"
    >
      <span className="text-amber-700 dark:text-amber-400" aria-hidden>
        {icon}
      </span>
      <div>
        <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">{title}</h3>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{description}</p>
      </div>
      <span className="text-sm font-semibold text-amber-700 group-hover:underline dark:text-amber-400">
        Shop now →
      </span>
    </Link>
  );
}
