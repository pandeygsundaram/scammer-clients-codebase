/**
 * roleMiddleware.ts
 *
 * Responsibility: Role-based routing — answers the question
 * "where should this logged-in user go based on their role?"
 *
 * This is the second middleware in the chain. It handles two cases:
 *
 * 1. NEW_USER — intercepts on ANY route except allowed onboarding
 *    routes and forces them to /onboarding. Uses BOTH the role
 *    string AND the isNewUser boolean flag as sources of truth
 *    because sometimes the role gets written before isNewUser is set.
 *
 * 2. Root "/" redirect — sends users to their correct dashboard:
 *    Agency  → /marketing
 *    Cast    → /cast-crew
 *    Default → stay on "/" (producer dashboard)
 *
 * Return values:
 *   NextResponse.redirect  → role has a destination
 *   null                   → no redirect needed, pass through
 */

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Routes a new user is allowed to visit before completing onboarding
const NEW_USER_ALLOWED = ["/onboarding", "/auth", "/pricing"];

function startsWithAny(pathname: string, prefixes: string[]): boolean {
  return prefixes.some((prefix) => pathname.startsWith(prefix));
}

export function isAgencyRole(role: string): boolean {
  const r = (role || "").toLowerCase();
  return (
    r.includes("marketing") ||
    r.includes("rental") ||
    r.includes("content acquisition") ||
    r.includes("movie network") ||
    r.includes("movie distribution")
  );
}

export function isProducerRole(role: string): boolean {
  const r = (role || "").toLowerCase();
  return r === "producer" || r === "admin" || r === "user";
}

export function isCastCrewRole(role: string): boolean {
  const r = (role || "").toLowerCase();
  return r.includes("cast") || r.includes("crew");
}

export function isNewUserRole(role: string): boolean {
  return (role || "").toLowerCase().trim() === "new_user";
}

export function roleMiddleware(
  req: NextRequest,
  role: string,
  isNewUser: boolean,
): NextResponse | null {
  const { pathname } = req.nextUrl;

  // New user check — use BOTH the role AND the isNewUser flag
  // because the verify endpoint sometimes returns is_new_user: false
  // even for genuinely new users, so we check hasNoAccountType in
  // authConfig which sets role = NEW_USER as a reliable fallback
  const userIsNew = isNewUser || isNewUserRole(role);

  if (userIsNew && !startsWithAny(pathname, NEW_USER_ALLOWED)) {
    console.log("🆕 New user blocked from", pathname, "→ redirecting to /onboarding");
    return NextResponse.redirect(new URL("/onboarding", req.nextUrl));
  }

  // Root path — redirect based on role
  if (pathname === "/") {
    if (isAgencyRole(role)) {
      return NextResponse.redirect(new URL("/marketing", req.nextUrl));
    }
    if (isCastCrewRole(role)) {
      return NextResponse.redirect(new URL("/cast-crew", req.nextUrl));
    }
    // Producer / Admin / default — stay on "/"
    return null;
  }

  return null;
}