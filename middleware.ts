// middleware.ts (place in root directory)
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';

export default async function middleware(request: NextRequest) {
  const token = await getToken({ 
    req: request,
    secret: process.env.NEXTAUTH_SECRET 
  });
  
  const { pathname } = request.nextUrl;
  
  // Define auth pages
  const isAuthPage = pathname.startsWith('/auth/login');
  
  // Define protected pages (pages that require authentication)
  const isProtectedPage = 
    pathname.startsWith('/onboarding') ||
    pathname.startsWith('/profile');

  // If user is logged in and tries to access login page, redirect to homepage
  if (token && isAuthPage) {
    return NextResponse.redirect(new URL('/', request.url));
  }
  
  // If user is not logged in and tries to access protected pages, redirect to login
  if (!token && isProtectedPage) {
    return NextResponse.redirect(new URL('/auth/login', request.url));
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/auth/login',
    '/onboarding/:path*',
    '/profile/:path*',
  ],
};