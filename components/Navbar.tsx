"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import NavbarSearch from "@/components/NavbarSearch";
import ThemeToggle from "@/components/ThemeToggle";
import NotificationBell from "@/components/NotificationBell";
import {
  BoxIcon,
  CartIcon,
  ChevronDownIcon,
  CloseIcon,
  HeartIcon,
  LeafIcon,
  LifebuoyIcon,
  LogoutIcon,
  MapPinIcon,
  MenuIcon,
  PawIcon,
  RepeatIcon,
  ReturnIcon,
  ShieldIcon,
  TrophyIcon,
  UserIcon,
} from "@/components/icons";

/** Counts are chrome, not data — past 9 the exact number stops being useful. */
function badgeLabel(n: number) {
  return n > 9 ? "9+" : String(n);
}

type NavLink = { href: string; label: string; accent: "amber" | "emerald"; icon?: React.ReactNode };

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const { count } = useCart();
  const { items: wishlistItems } = useWishlist();
  const pathname = usePathname();

  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  // A hairline bar reads as floating; the shadow only earns its place once
  // there is content scrolled underneath it.
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Navigating is an implicit dismissal of whatever was open. Adjusted during
  // render rather than in an effect so the panels never paint on the new route.
  const [renderedPath, setRenderedPath] = useState(pathname);
  if (renderedPath !== pathname) {
    setRenderedPath(pathname);
    setMenuOpen(false);
    setMobileOpen(false);
  }

  useEffect(() => {
    if (!menuOpen && !mobileOpen) return;
    function onPointerDown(event: PointerEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setMenuOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      setMobileOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen, mobileOpen]);

  const links: NavLink[] = [
    { href: "/products", label: "Pet Shop", accent: "amber", icon: <PawIcon className="h-4 w-4" /> },
    { href: "/plants", label: "Plants", accent: "emerald", icon: <LeafIcon className="h-4 w-4" /> },
  ];
  if (user) links.push({ href: "/pets", label: "My Pets", accent: "amber" });
  if (user?.is_admin) links.push({ href: "/admin", label: "Admin", accent: "amber" });

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  function navLinkClass(link: NavLink) {
    const active = isActive(link.href);
    if (!active) {
      return "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800/70 dark:hover:text-white";
    }
    return link.accent === "emerald"
      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
      : "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300";
  }

  const iconButton =
    "relative flex h-10 w-10 items-center justify-center rounded-xl text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 dark:text-zinc-300 dark:hover:bg-zinc-800/70 dark:hover:text-white";
  const badge =
    "absolute right-1 top-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white dark:ring-zinc-950";
  const menuItem =
    "flex items-center gap-3 px-3 py-2 text-sm text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white";

  const accountLinks = [
    { href: "/account", label: "My account", icon: <UserIcon className="h-4.5 w-4.5" /> },
    { href: "/orders", label: "Orders", icon: <BoxIcon className="h-4.5 w-4.5" /> },
    { href: "/subscriptions", label: "Subscriptions", icon: <RepeatIcon className="h-4.5 w-4.5" /> },
    { href: "/rewards", label: "Rewards", icon: <TrophyIcon className="h-4.5 w-4.5" /> },
    { href: "/returns", label: "Returns", icon: <ReturnIcon className="h-4.5 w-4.5" /> },
    { href: "/support", label: "Support", icon: <LifebuoyIcon className="h-4.5 w-4.5" /> },
    { href: "/account/addresses", label: "Addresses", icon: <MapPinIcon className="h-4.5 w-4.5" /> },
    { href: "/wishlist", label: "Wishlist", icon: <HeartIcon className="h-4.5 w-4.5" /> },
  ];

  return (
    <header
      className={`sticky top-0 z-50 border-b bg-white transition-shadow dark:bg-zinc-950 ${
        scrolled
          ? "border-zinc-200 shadow-sm dark:border-zinc-800"
          : "border-zinc-200/80 dark:border-zinc-800/80"
      }`}
    >
      {/* `relative` anchors the expanded search overlay to this bar. */}
      <nav className="relative mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-6">
        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className={`${iconButton} -ml-2 md:hidden`}
        >
          {mobileOpen ? <CloseIcon /> : <MenuIcon />}
        </button>

        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 rounded-lg text-[17px] font-extrabold tracking-tight text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-500 dark:text-white"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <PawIcon className="h-5 w-5" />
          </span>
          Furry Friends
        </Link>

        <div className="ml-4 hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${navLinkClass(link)}`}
            >
              {link.icon}
              {link.label}
            </Link>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-1">
          <NavbarSearch className={iconButton} />
          <ThemeToggle className={iconButton} />

          {user && <NotificationBell className={iconButton} />}

          {user && (
            <Link href="/wishlist" className={iconButton} aria-label={`Wishlist, ${wishlistItems.length} saved`}>
              <HeartIcon width={20} height={20} />
              {wishlistItems.length > 0 && (
                <span className={`${badge} bg-rose-600`}>{badgeLabel(wishlistItems.length)}</span>
              )}
            </Link>
          )}

          <Link href="/cart" className={iconButton} aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}>
            <CartIcon width={20} height={20} />
            {count > 0 && <span className={`${badge} bg-amber-600`}>{badgeLabel(count)}</span>}
          </Link>

          <div className="mx-1 hidden h-6 w-px bg-zinc-200 dark:bg-zinc-800 sm:block" />

          {/* Reserve the slot while auth resolves so the bar doesn't jump. */}
          {loading && <div className="h-10 w-24 animate-pulse rounded-xl bg-zinc-100 dark:bg-zinc-800/70" />}

          {!loading && user && (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                className="flex items-center gap-2 rounded-xl py-1.5 pl-1.5 pr-2 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 dark:text-zinc-200 dark:hover:bg-zinc-800/70"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-linear-to-br from-amber-500 to-amber-600 text-sm font-bold uppercase text-white">
                  {user.name.charAt(0)}
                </span>
                <span className="hidden max-w-36 truncate sm:block">{user.name}</span>
                <ChevronDownIcon
                  className={`hidden transition-transform sm:block ${menuOpen ? "rotate-180" : ""}`}
                />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-full mt-2 w-60 overflow-hidden rounded-2xl border border-zinc-200 bg-white py-1.5 shadow-xl dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div className="border-b border-zinc-100 px-3 pb-2.5 pt-1.5 dark:border-zinc-800">
                    <p className="truncate text-sm font-semibold text-zinc-900 dark:text-white">{user.name}</p>
                    <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">{user.email}</p>
                    {/* The balance rides along on the session, so showing it
                        here costs nothing extra. */}
                    <Link
                      href="/rewards"
                      className="mt-2 flex items-center gap-1.5 rounded-lg bg-amber-50 px-2 py-1.5 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100 dark:bg-amber-500/10 dark:text-amber-300 dark:hover:bg-amber-500/20"
                    >
                      <TrophyIcon className="h-3.5 w-3.5" />
                      {user.loyalty_points.toLocaleString("en-US")} points
                      <span className="ml-auto capitalize text-amber-600/80 dark:text-amber-400/70">
                        {user.loyalty_tier}
                      </span>
                    </Link>
                  </div>

                  {accountLinks.map((item) => (
                    <Link key={item.href} href={item.href} role="menuitem" className={menuItem}>
                      <span className="text-zinc-400 dark:text-zinc-500">{item.icon}</span>
                      {item.label}
                    </Link>
                  ))}

                  {user.is_admin && (
                    <Link href="/admin" role="menuitem" className={menuItem}>
                      <span className="text-zinc-400 dark:text-zinc-500">
                        <ShieldIcon className="h-4.5 w-4.5" />
                      </span>
                      Admin dashboard
                    </Link>
                  )}

                  <div className="my-1 border-t border-zinc-100 dark:border-zinc-800" />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      logout();
                    }}
                    className={`${menuItem} w-full text-left text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-500/10 dark:hover:text-rose-300`}
                  >
                    <LogoutIcon className="h-4.5 w-4.5" />
                    Log out
                  </button>
                </div>
              )}
            </div>
          )}

          {!loading && !user && (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="hidden rounded-xl px-3 py-2 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800/70 sm:block"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="rounded-xl bg-amber-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-amber-700"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      </nav>

      {mobileOpen && (
        <div className="border-t border-zinc-200 bg-white px-4 pb-4 pt-2 dark:border-zinc-800 dark:bg-zinc-950 md:hidden">
          <div className="flex flex-col gap-0.5">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${navLinkClass(link)}`}
              >
                {link.icon}
                {link.label}
              </Link>
            ))}

            {!user && (
              <Link
                href="/login"
                className="mt-1 rounded-xl px-3 py-2.5 text-sm font-semibold text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800/70"
              >
                Log in
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
