// middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Get the session token from cookies
  const sessionToken = 
    request.cookies.get('next-auth.session-token')?.value ||
    request.cookies.get('__Secure-next-auth.session-token')?.value;
  
  const isLoggedIn = !!sessionToken;
  const isAuthPage = pathname.startsWith('/auth');
  const isApiRoute = pathname.startsWith('/api');

  // Always allow API routes
  if (isApiRoute) {
    return NextResponse.next();
  }

  // Redirect logged-in users away from auth pages to home
  if (isLoggedIn && isAuthPage) {
    console.log('Middleware: Redirecting logged-in user from auth page to home');
    return NextResponse.redirect(new URL('/', request.url));
  }

  // Redirect non-logged-in users to login (except for auth pages)
  if (!isLoggedIn && !isAuthPage) {
    console.log('Middleware: Redirecting non-logged-in user to login');
    const callbackUrl = pathname;
    return NextResponse.redirect(
      new URL(`/auth/login?callbackUrl=${encodeURIComponent(callbackUrl)}`, request.url)
    );
  }

  console.log('Middleware: Allowing request to', pathname, 'isLoggedIn:', isLoggedIn);
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (images, etc)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.png$|.*\\.jpg$|.*\\.jpeg$|.*\\.gif$|.*\\.svg$|.*\\.ico$).*)',
  ],
};