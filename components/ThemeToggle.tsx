"use client";

import { MoonIcon, SunIcon } from "@/components/icons";

/**
 * Light/dark switch for the navbar.
 *
 * Which icon shows is decided by CSS off the `.dark` class rather than by React
 * state — the server has no way to know the visitor's choice, so any stateful
 * version would either flash the wrong icon or need a mount guard. The click
 * handler flips the class and records the choice; until it is first used, the
 * inline script in the root layout keeps following the system preference.
 */
export default function ThemeToggle({ className = "" }: { className?: string }) {
  function toggle() {
    const isDark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("theme", isDark ? "dark" : "light");
    } catch {
      // Private browsing with storage blocked — the theme still applies for
      // this page view, it just won't be remembered.
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Switch between light and dark theme"
      title="Switch theme"
      className={className}
    >
      <MoonIcon className="h-5 w-5 dark:hidden" />
      <SunIcon className="hidden h-5 w-5 dark:block" />
    </button>
  );
}
