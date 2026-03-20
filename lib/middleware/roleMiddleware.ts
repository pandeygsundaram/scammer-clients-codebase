import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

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
  // FIX: removed "admin" and "user" — backend sets user_type="Admin" for everyone
  // which was causing all users to match isProducerRole
  // Only match explicit producer role names
  return r === "producer" || r === "production";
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

  const userIsNew = isNewUser || isNewUserRole(role);

  if (userIsNew && !startsWithAny(pathname, NEW_USER_ALLOWED)) {
    console.log("🆕 New user blocked from", pathname, "→ /onboarding");
    return NextResponse.redirect(new URL("/onboarding", req.nextUrl));
  }

  if (pathname === "/") {
    if (isAgencyRole(role)) {
      return NextResponse.redirect(new URL("/marketing", req.nextUrl));
    }
    if (isCastCrewRole(role)) {
      return NextResponse.redirect(new URL("/cast-crew", req.nextUrl));
    }
    if (isProducerRole(role)) {
      // Stay on "/" — producer dashboard is at root
      return null;
    }
    // FIX: unknown role (e.g. USER with no account type yet somehow past new user check)
    // default to marketing as a safe fallback
    return null;
  }

  return null;
}
