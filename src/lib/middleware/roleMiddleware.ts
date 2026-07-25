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
  "/subscription-success",       // post-payment confirmation page
  "/order-summary",              // payment page itself
  "/movies/producer-subscribe",  // producers pay per film here - must be
                                  // reachable while gated, and it is where the
                                  // gate sends producers, so exclude it to
                                  // avoid a redirect loop.
];

const NEW_USER_ALLOWED = ["/onboarding", "/auth", "/pricing"];

function startsWithAny(pathname: string, prefixes: string[]): boolean {
  return prefixes.some((prefix) => pathname.startsWith(prefix));
}

// ─── Role classifiers ─────────────────────────────────────────────────────────

/** The four canonical stakeholders every user belongs to exactly one of. */
export type Stakeholder = "producer" | "cast_crew" | "rental" | "marketing";

/**
 * Account type names cannot be pattern-matched: the producer type is literally
 * "Film/ Ad/ Corporate Companies" (no "production" substring at all), while a
 * rental sub-type is "Production Vehicles". So classification uses, in order:
 *
 *   1. `code`  - "production" | "cast_crew" | "rental" | "marketing" (stable,
 *                already on the account type, unambiguous)
 *   2. `group` - the stakeholder Group name (what Plan.stakeholder points at)
 *   3. the exact seeded account-type *name*, mapped - not substring-matched -
 *      so a current session (which only carries the name) still resolves
 *      without re-login.
 */
const CODE_TO_STAKEHOLDER: Record<string, Stakeholder> = {
  production: "producer",
  cast_crew: "cast_crew",
  rental: "rental",
  marketing: "marketing",
};

const GROUP_TO_STAKEHOLDER: Record<string, Stakeholder> = {
  "production house": "producer",
  "cast and crew": "cast_crew",
  rental: "rental",
  marketing: "marketing",
};

const NAME_TO_STAKEHOLDER: Record<string, Stakeholder> = {
  "film/ ad/ corporate companies": "producer",
  "cast & crew talents": "cast_crew",
  "rental vendors": "rental",
  "marketing & publicity platform": "marketing",
};

/**
 * Resolve the stakeholder from whatever the session carries. `hint` is the
 * account type `code` or stakeholder `group`; `role` is the account type name.
 */
export function resolveStakeholder(role?: string, hint?: string): Stakeholder | null {
  const h = (hint || "").trim().toLowerCase();
  if (h && CODE_TO_STAKEHOLDER[h]) return CODE_TO_STAKEHOLDER[h];
  if (h && GROUP_TO_STAKEHOLDER[h]) return GROUP_TO_STAKEHOLDER[h];

  const n = (role || "").trim().toLowerCase();
  if (NAME_TO_STAKEHOLDER[n]) return NAME_TO_STAKEHOLDER[n];

  // Last resort for anything unseeded: cautious substring matching, rental
  // before producer so "Production Vehicles" is not misread.
  if (n.includes("rental")) return "rental";
  if (n.includes("cast") || n.includes("crew")) return "cast_crew";
  if (n.includes("marketing")) return "marketing";
  if (n === "producer" || n === "production" || n.includes("production house")) return "producer";
  return null;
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

export function isRentalRole(role: string, hint?: string): boolean {
  return resolveStakeholder(role, hint) === "rental";
}

export function isProducerRole(role: string, hint?: string): boolean {
  return resolveStakeholder(role, hint) === "producer";
}

export function isCastCrewRole(role: string, hint?: string): boolean {
  return resolveStakeholder(role, hint) === "cast_crew";
}

export function isNewUserRole(role: string): boolean {
  return (role || "").toLowerCase().trim() === "new_user";
}

// Locking a user out sends them to the same place an upgrade would, so there is
// one destination per stakeholder rather than two that can disagree. This used
// to send producers to /pricing/crew, which lists Cast & Crew plans.

// ─── Main export ──────────────────────────────────────────────────────────────

export function roleMiddleware(
  req: NextRequest,
  role: string,
  isNewUser: boolean,
  stakeholder?: string,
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
    const pricingRoute = upgradeRouteForRole(role, stakeholder);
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

/**
 * Where a user goes to subscribe or upgrade. Producers buy per film, so they
 * get the project purchase page; everyone else has recurring plans on the
 * pricing page for their stakeholder.
 *
 * There is no /subscription/upgrade route - anything linking there 404s.
 */
export function upgradeRouteForRole(role: string, hint?: string): string {
  switch (resolveStakeholder(role, hint)) {
    case "rental":
      return "/pricing/rental";
    case "producer":
      return "/movies/producer-subscribe";
    case "cast_crew":
      return "/pricing/crew";
    default:
      return "/pricing/marketing";
  }
}
