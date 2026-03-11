// middleware.ts
//
// FIX: After login, redirect the user back to the last page they were on
// before logging out, instead of a hardcoded route.
//
// How it works:
//   1. Every page visit saves the current path into the `last_visited_route` cookie.
//   2. On logout the cookie is preserved (it's written client-side — see logout handler).
//   3. When the user hits /auth/login (or /login) while authenticated, we redirect
//      to the saved route. This makes the browser "return" them to where they left off.
//   4. The matcher now includes /marketing AND /workspace so bare-root hits are covered.

import { getToken } from 'next-auth/jwt';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Routes the user should NEVER be sent back to after login
const EXCLUDED_RETURN_ROUTES = [
  '/auth/login',
  '/login',
  '/auth/logout',
  '/onboarding',
];

function isValidReturnRoute(route: string | null | undefined): boolean {
  if (!route) return false;
  if (EXCLUDED_RETURN_ROUTES.some(ex => route.startsWith(ex))) return false;
  // Must be an internal path
  if (!route.startsWith('/')) return false;
  return true;
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET,
  });

  // ── 1. Save current path as last-visited (for authenticated users) ──────────
  // We write this on every request so the cookie always reflects where the user
  // was when they last navigated, even across tab refreshes.
  // Skip API routes, static files, and auth pages.
  const isPageRoute =
    !pathname.startsWith('/api/') &&
    !pathname.startsWith('/_next/') &&
    !pathname.startsWith('/favicon') &&
    !EXCLUDED_RETURN_ROUTES.some(ex => pathname.startsWith(ex));

  // ── 2. Handle the login page — redirect authenticated users to last route ───
  const isLoginPage =
    pathname === '/auth/login' ||
    pathname === '/login' ||
    pathname === '/auth/signin';

  if (isLoginPage && token) {
    // User is already authenticated and hit the login page →
    // send them back to where they were, or fall through to the app root.
    const cookieValue = req.cookies.get('last_visited_route')?.value;
    const lastRoute = cookieValue ? decodeURIComponent(cookieValue) : null;

    if (isValidReturnRoute(lastRoute)) {
      console.log('↩️  Middleware: authenticated user → restoring last route:', lastRoute);
      return NextResponse.redirect(new URL(lastRoute!, req.url));
    }

    // No saved route — redirect to the app root (adjust if needed)
    return NextResponse.redirect(new URL('/marketing', req.url));
  }

  // ── 3. Handle bare /marketing → restore last sub-route ────────────────────
  if (pathname === '/marketing') {
    const cookieValue = req.cookies.get('last_visited_route')?.value;
    const lastRoute = cookieValue ? decodeURIComponent(cookieValue) : null;

    if (
      lastRoute &&
      lastRoute !== '/marketing' &&
      lastRoute.startsWith('/marketing/')
    ) {
      console.log('↩️  Middleware: /marketing → restoring:', lastRoute);
      return NextResponse.redirect(new URL(lastRoute, req.url));
    }
  }

  // ── 4. Persist current page path in cookie (for authenticated users) ───────
  const response = NextResponse.next();

  if (token && isPageRoute) {
    response.cookies.set('last_visited_route', encodeURIComponent(pathname), {
      path: '/',
      maxAge: 60 * 60 * 24 * 30, // 30 days
      sameSite: 'lax',
      // httpOnly: false so the logout button can also read/clear it client-side
    });
  }

  return response;
}

export const config = {
  // Run on login pages AND app root pages so we catch both cases
  matcher: [
    '/auth/login',
    '/login',
    '/auth/signin',
    '/marketing',
    '/marketing/:path*',
    '/workspace',
    '/workspace/:path*',
  ],
};