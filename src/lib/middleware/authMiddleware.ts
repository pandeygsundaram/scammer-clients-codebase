/**
 * authMiddleware.ts
 *
 * Responsibility: Authentication gate — answers the question
 * "is this user allowed to be here at all?"
 *
 * This is the first middleware in the chain. It runs before
 * role checks or route protection. It only cares about one
 * thing: is the user logged in or not?
 *
 * Logic:
 *   - Public routes (/auth, /onboarding) are always accessible
 *     regardless of login state — these are the only exceptions.
 *   - Any unauthenticated request to a protected route is
 *     redirected to /auth/login immediately.
 *   - Returns null if the user is logged in, signalling the
 *     middleware chain to continue to the next check.
 *
 * Return values:
 *   NextResponse.redirect  → unauthenticated, send to login
 *   NextResponse.next()    → unauthenticated but on public page, allow
 *   null                   → authenticated, pass to next middleware
 */

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_ROUTES = ["/auth", "/onboarding"];

function startsWithAny(pathname: string, prefixes: string[]): boolean {
  return prefixes.some((prefix) => pathname.startsWith(prefix));
}

export function authMiddleware(
  req: NextRequest,
  isLoggedIn: boolean,
): NextResponse | null {
  const { pathname } = req.nextUrl;
  const isPublicPage = startsWithAny(pathname, PUBLIC_ROUTES);

  // Not logged in and trying to access a protected page
  if (!isLoggedIn && !isPublicPage) {
    return NextResponse.redirect(new URL("/auth/login", req.nextUrl));
  }

  // Not logged in but on a public page — allow through
  if (!isLoggedIn) {
    return NextResponse.next();
  }

  // Logged in — pass to next middleware
  return null;
}
