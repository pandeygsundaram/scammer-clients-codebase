// middleware.ts

import { getToken } from 'next-auth/jwt';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// ── Constants ──────────────────────────────────────────────────────────────────

const EXCLUDED_ROUTES = [
  '/auth/login',
  '/login',
  '/auth/logout',
  '/auth/signin',
  '/onboarding',
];

// Default home per account type — adjust to match your real routes
const ACCOUNT_HOME: Record<string, string> = {
  agency:    '/marketing/dashboard',
  producer:  '/',              // producer lands on main dashboard
  default:   '/',
};

// Which URL prefix belongs to which account type
const ACCOUNT_PREFIXES: Record<string, string> = {
  agency: '/marketing',
  producer: '/script',
  default: '/',
};

// ── Helpers ───────────────────────────────────────────────────────────────────

function isExcluded(pathname: string) {
  return EXCLUDED_ROUTES.some(ex => pathname.startsWith(ex));
}

function isStaticOrApi(pathname: string) {
  return (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/favicon')
  );
}

/** Read the account type out of the NextAuth token (adjust field name if needed) */
function getAccountType(token: any): string {
  // Try common field names — adjust to whatever your JWT puts it under
  const raw =
    token?.accountType ||
    token?.account_type ||
    token?.role ||
    token?.userRole ||
    '';
  return String(raw).toLowerCase();
}

/** Cookie name scoped to account type so they never collide */
function cookieKey(accountType: string) {
  return `last_visited_route__${accountType || 'default'}`;
}

function getHome(accountType: string): string {
  return ACCOUNT_HOME[accountType] ?? ACCOUNT_HOME.default;
}

function isValidReturnRoute(route: string | null | undefined, accountType: string): boolean {
  if (!route) return false;
  if (!route.startsWith('/')) return false;
  if (isExcluded(route)) return false;

  // Route must belong to the same account type's prefix (if defined)
  const prefix = ACCOUNT_PREFIXES[accountType];
  if (prefix && !route.startsWith(prefix)) return false;

  return true;
}

// ─────────────────────────────────────────────────────────────────────────────

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (isStaticOrApi(pathname)) return NextResponse.next();

  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  const accountType = token ? getAccountType(token) : '';
  const key = cookieKey(accountType);

  // ── 1. Login page ───────────────────────────────────────────────────────────
  const isLoginPage =
    pathname === '/auth/login' ||
    pathname === '/login' ||
    pathname === '/auth/signin';

  if (isLoginPage) {
    if (!token) return NextResponse.next(); // not logged in — show login page

    // Already authenticated: restore last page FOR THIS ACCOUNT TYPE only
    const saved = req.cookies.get(key)?.value;
    const lastRoute = saved ? decodeURIComponent(saved) : null;

    if (isValidReturnRoute(lastRoute, accountType)) {
      console.log(`↩️  [middleware] ${accountType} → restore: ${lastRoute}`);
      return NextResponse.redirect(new URL(lastRoute!, req.url));
    }

    // No valid saved route → go to account home
    const home = getHome(accountType);
    console.log(`🏠 [middleware] ${accountType} → home: ${home}`);
    return NextResponse.redirect(new URL(home, req.url));
  }

  // ── 2. Bare /marketing → restore last marketing sub-page ───────────────────
  if (pathname === '/marketing' && token && accountType === 'agency') {
    const saved = req.cookies.get(key)?.value;
    const lastRoute = saved ? decodeURIComponent(saved) : null;

    if (lastRoute && lastRoute !== '/marketing' && lastRoute.startsWith('/marketing/')) {
      console.log(`↩️  [middleware] /marketing → restore: ${lastRoute}`);
      return NextResponse.redirect(new URL(lastRoute, req.url));
    }

    // No sub-page saved → go to dashboard
    return NextResponse.redirect(new URL('/marketing/dashboard', req.url));
  }
if (pathname === "/" && token) {
  const saved = req.cookies.get(key)?.value;
  const lastRoute = saved ? decodeURIComponent(saved) : null;

  if (isValidReturnRoute(lastRoute, accountType)) {
    console.log("↩️ Restoring last route:", lastRoute);
    return NextResponse.redirect(new URL(lastRoute!, req.url));
  }

  return NextResponse.redirect(new URL(getHome(accountType), req.url));
}
  // ── 3. Save current path (authenticated, non-excluded pages only) ───────────
  const response = NextResponse.next();

  if (token && !isExcluded(pathname)) {
    response.cookies.set(key, encodeURIComponent(pathname), {
      path:     '/',
      maxAge:   60 * 60 * 24 * 30, // 30 days
      sameSite: 'lax',
      httpOnly: false,
    });
  }

  return response;
}

export const config = {
  matcher: [
    '/auth/login',
    '/login',
    '/auth/signin',
    '/marketing',
    '/marketing/:path*',
    '/script/:path*',
    '/',
  ],
};