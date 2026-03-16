// middleware.ts
import { auth } from "@/lib/auth/authConfig";
import { NextResponse } from "next/server";

const AGENCY_ROUTES = ["/marketing"];

const PRODUCER_ROUTES = [
  "/movies",
  "/script",
  "/breakdown",
  "/audition",
  "/pricing",
  "/order-summary",
  "/subscription-success",
  "/settings",
];

const PUBLIC_ROUTES = ["/auth", "/onboarding"];

function startsWithAny(pathname: string, prefixes: string[]): boolean {
  return prefixes.some((prefix) => pathname.startsWith(prefix));
}

function isAgencyRole(role: string): boolean {
  const r = (role || "").toLowerCase();
  return (
    r.includes("marketing") ||
    r.includes("rental") ||
    r.includes("content acquisition") ||
    r.includes("production") ||
    r.includes("movie network") ||
    r.includes("movie distribution")
  );
}

function isProducerRole(role: string): boolean {
  const r = (role || "").toLowerCase();
  return r === "producer" || r === "admin" || r === "user";
}

export default auth((req) => {
  const { nextUrl, auth: session } = req;
  const isLoggedIn = !!session?.user;
  const { pathname } = nextUrl;
  const role = session?.user?.role ?? "";

  const isPublicPage = startsWithAny(pathname, PUBLIC_ROUTES);


  if (!isLoggedIn && !isPublicPage) {
    return NextResponse.redirect(new URL("/auth/login", nextUrl));
  }

  if (!isLoggedIn) return NextResponse.next();


  if (pathname === "/") {
    if (isAgencyRole(role)) {
      return NextResponse.redirect(new URL("/marketing", nextUrl));
    }
    if (role.toLowerCase().includes("cast") || role.toLowerCase().includes("crew")) {
      return NextResponse.redirect(new URL("/cast-crew", nextUrl));
    }
    // Producer/Admin/default — stay on "/"
    return NextResponse.next();
  }

  // 3. Agency routes — block non-agency users
  if (startsWithAny(pathname, AGENCY_ROUTES) && !isAgencyRole(role)) {
    return NextResponse.redirect(new URL("/", nextUrl));
  }

  // 4. Producer routes — block non-producer users
  if (startsWithAny(pathname, PRODUCER_ROUTES) && !isProducerRole(role)) {
    return NextResponse.redirect(new URL("/", nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
