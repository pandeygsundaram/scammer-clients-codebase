import { getToken } from 'next-auth/jwt';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const token = await getToken({ 
    req, 
    secret: process.env.NEXTAUTH_SECRET 
  });

  if (!token) return NextResponse.next();

  // Redirect bare /workspace to last specific route if available
  if (pathname === '/workspace') {
    const cookieValue = req.cookies.get('last_visited_route')?.value;
    const lastRoute = cookieValue ? decodeURIComponent(cookieValue) : null;

    if (lastRoute && lastRoute !== '/workspace' && lastRoute.startsWith('/workspace/')) {
      console.log('↩️ Middleware redirecting to:', lastRoute);
      return NextResponse.redirect(new URL(lastRoute, req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/workspace'],
};