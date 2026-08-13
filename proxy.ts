import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Everything behind a sign-in. Each of these pages also checks auth on the
// client, but that check can only run after the shell has painted — so without
// the redirect here a signed-out visitor sees a flash of an empty account page
// before being sent to login.
const PROTECTED_PREFIXES = [
  "/account",
  "/orders",
  "/checkout",
  "/admin",
  "/pets",
  "/wishlist",
  "/cart",
  "/returns",
  "/rewards",
  "/subscriptions",
  "/support",
  "/notifications",
];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

  if (isProtected && !request.cookies.has("access_token")) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  // Kept in step with PROTECTED_PREFIXES above — the matcher decides which
  // requests reach the middleware at all, so a prefix missing from here is
  // simply never checked.
  matcher: [
    "/account/:path*",
    "/orders/:path*",
    "/checkout/:path*",
    "/admin/:path*",
    "/pets/:path*",
    "/wishlist/:path*",
    "/cart/:path*",
    "/returns/:path*",
    "/rewards/:path*",
    "/subscriptions/:path*",
    "/support/:path*",
    "/notifications/:path*",
  ],
};
