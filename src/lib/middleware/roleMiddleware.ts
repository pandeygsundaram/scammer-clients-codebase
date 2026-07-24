/**
 * roleMiddleware.ts
 *
 * Responsibility: Role routing + subscription gating.
 *
 * After authMiddleware confirms the user is logged in, this middleware
 * decides WHERE they should go based on their role and subscription state.
 *
 * Subscription gate rules:
 *   - New users (isNewUser=true / role=NEW_USER) → /onboarding (existing)
 *   - Users whose subscription/trial has expired (hasActiveSubscription=false)
 *     AND they are not already on an allowed route → /pricing/<type>
 *   - Active users → pass through
 *
 * Routes that are ALWAYS accessible regardless of subscription state:
 *   /auth, /onboarding, /pricing, /api  (already handled upstream or here)
 */

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// ─── Allowed routes when subscription is inactive ────────────────────────────
// These must remain accessible so the user can pay and re-activate
const SUBSCRIPTION_FREE_ROUTES = [
  "/auth",
  "/onboarding",
  "/pricing",
  "/api",
  "/subscription-success",   // post-payment confirmation page
  "/order-summary",          // payment page itself
];

const NEW_USER_ALLOWED = ["/onboarding", "/auth", "/pricing"];

function startsWithAny(pathname: string, prefixes: string[]): boolean {
  return prefixes.some((prefix) => pathname.startsWith(prefix));
}

// ─── Role classifiers ─────────────────────────────────────────────────────────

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

/**
 * Rental vendors are a subset of agency roles, but they have their own
 * workspace at /rental. isAgencyRole stays broad so existing /marketing
 * access is unchanged; this narrower check is what decides where a rental
 * vendor lands and which routes they may open.
 */
export function isRentalRole(role: string): boolean {
  return (role || "").toLowerCase().includes("rental");
}

export function isProducerRole(role: string): boolean {
  const r = (role || "").toLowerCase();
  return r === "producer" || r === "production";
}

export function isCastCrewRole(role: string): boolean {
  const r = (role || "").toLowerCase();
  return r.includes("cast") || r.includes("crew");
}

export function isNewUserRole(role: string): boolean {
  return (role || "").toLowerCase().trim() === "new_user";
}

// ─── Resolve pricing route by role ───────────────────────────────────────────
// When locking out a user, we send them to the right pricing page for their
// account type so they see the correct plans.
function pricingRouteForRole(role: string): string {
  if (isCastCrewRole(role)) return "/pricing/crew";
  // production companies use the crew pricing page
  if (isProducerRole(role)) return "/pricing/crew";
  // rental vendors have their own pricing page
  const r = (role || "").toLowerCase();
  if (r.includes("rental")) return "/pricing/rental";
  // default: marketing pricing covers marketing + distribution + acquisition
  return "/pricing/marketing";
}

// ─── Main export ──────────────────────────────────────────────────────────────

export function roleMiddleware(
  req: NextRequest,
  role: string,
  isNewUser: boolean,
): NextResponse | null {
  const { pathname } = req.nextUrl;
  const user = (req as any).auth?.user ?? {};
  const hasActiveSubscription = (user as any).hasActiveSubscription === true;

  const userIsNew = isNewUser || isNewUserRole(role);

  // ── 1. New user — must complete onboarding ────────────────────────────────
  if (userIsNew && !startsWithAny(pathname, NEW_USER_ALLOWED)) {
    console.log("🆕 New user blocked from", pathname, "→ /onboarding");
    return NextResponse.redirect(new URL("/onboarding", req.nextUrl));
  }

  // ── 2. Subscription gate ──────────────────────────────────────────────────
  // Users who have completed onboarding but whose subscription/trial is
  // inactive cannot access workspace routes.
  //
  // Note: new users bypass this check entirely (handled above).
  // SUBSCRIPTION_FREE_ROUTES are always reachable.
  if (
    !userIsNew &&
    !hasActiveSubscription &&
    !startsWithAny(pathname, SUBSCRIPTION_FREE_ROUTES)
  ) {
    const pricingRoute = pricingRouteForRole(role);
    console.log(
      `🔒 Subscription inactive — blocking ${pathname} → ${pricingRoute}`,
      { role, hasActiveSubscription },
    );
    return NextResponse.redirect(new URL(pricingRoute, req.nextUrl));
  }

  // ── 3. Returning users — block access to onboarding ──────────────────────
  if (!userIsNew && pathname === "/onboarding") {
    console.log("🚫 Returning user blocked from onboarding → /");
    return NextResponse.redirect(new URL("/", req.nextUrl));
  }

  // ── 4. Root redirect by role ──────────────────────────────────────────────
  if (pathname === "/") {
    // Rental is checked before the broader agency check, otherwise rental
    // vendors get sent to the marketing workspace.
    if (isRentalRole(role))   return NextResponse.redirect(new URL("/rental/overview", req.nextUrl));
    if (isAgencyRole(role))   return NextResponse.redirect(new URL("/marketing",  req.nextUrl));
    if (isCastCrewRole(role)) return NextResponse.redirect(new URL("/cast-crew",  req.nextUrl));
    if (isProducerRole(role)) return null; // producer dashboard is at root
    return null;
  }

  return null;
}
