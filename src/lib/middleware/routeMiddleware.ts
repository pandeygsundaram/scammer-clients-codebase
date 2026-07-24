/**
 * routeMiddleware.ts
 *
 * Responsibility: Route protection — answers the question
 * "is this user's role allowed to access this specific route?"
 *
 * This is the third and final middleware in the chain. It runs
 * after auth and role checks. It protects route groups from
 * being accessed by the wrong role.
 *
 * If a user hits the wrong route they are sent to "/" and
 * roleMiddleware handles sending them to their dashboard
 * on the next request.
 *
 * Return values:
 *   NextResponse.redirect  → wrong role for this route
 *   null                   → correct role, allow through
 */

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  isAgencyRole,
  isProducerRole,
  isCastCrewRole,
  isRentalRole,
} from "./roleMiddleware";

const AGENCY_ROUTES = ["/marketing"];

const RENTAL_ROUTES = ["/rental"];

const PRODUCER_ROUTES = [
  // "/movies",
  "/script",
  "/breakdown",
  "/audition",
  "/order-summary",
  "/subscription-success",
  "/settings",
];

const CAST_CREW_ROUTES = ["/cast-crew"];

function startsWithAny(pathname: string, prefixes: string[]): boolean {
  return prefixes.some((prefix) => pathname.startsWith(prefix));
}

export function routeMiddleware(
  req: NextRequest,
  role: string,
): NextResponse | null {
  const { pathname } = req.nextUrl;

  // Agency routes — block non-agency users
  if (startsWithAny(pathname, AGENCY_ROUTES) && !isAgencyRole(role)) {
    return NextResponse.redirect(new URL("/", req.nextUrl));
  }

  // Rental workspace - only rental vendors
  if (startsWithAny(pathname, RENTAL_ROUTES) && !isRentalRole(role)) {
    return NextResponse.redirect(new URL("/", req.nextUrl));
  }

  // Producer routes — block non-producer users
  // if (startsWithAny(pathname, PRODUCER_ROUTES) && !isProducerRole(role)) {
  //   return NextResponse.redirect(new URL("/", req.nextUrl));
  // }

  // Cast & Crew routes — block non-cast-crew users
  if (startsWithAny(pathname, CAST_CREW_ROUTES) && !isCastCrewRole(role)) {
    return NextResponse.redirect(new URL("/", req.nextUrl));
  }

  return null;
}
