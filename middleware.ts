/**
 * middleware.ts
 *
 * Single Next.js middleware entry point.
 * Composes three focused middleware functions in order:
 *
 *   1. authMiddleware   → is the user logged in?
 *   2. roleMiddleware   → where should this role go?
 *   3. routeMiddleware  → can this role access this path?
 *
 * Each returns NextResponse (stop chain) or null (continue).
 * First non-null result wins.
 *
 * isNewUser is passed separately to roleMiddleware because the
 * JWT role field alone is not always reliable — the backend
 * verify endpoint sometimes returns is_new_user: false even for
 * genuinely new users. Passing both role and isNewUser gives
 * roleMiddleware two independent signals to check.
 */

import { auth } from "@/lib/auth/authConfig";
import { NextResponse } from "next/server";
import { authMiddleware } from "@/lib/middleware/authMiddleware";
import { roleMiddleware } from "@/lib/middleware/roleMiddleware";
import { routeMiddleware } from "@/lib/middleware/routeMiddleware";

export default auth((req) => {
  const isLoggedIn = !!req.auth?.user;
  const role = req.auth?.user?.role ?? "";
  const isNewUser = (req.auth?.user as any)?.isNewUser === true;
  // Stakeholder group decides which plans a locked-out user is sent to.
  const stakeholder = (req.auth?.user as any)?.stakeholder ?? "";
  const { pathname } = req.nextUrl;

  console.log("🔥 MIDDLEWARE:", { pathname, isLoggedIn, role, isNewUser });

  // 1. Auth check — is the user logged in?
  const authResult = authMiddleware(req, isLoggedIn);
  if (authResult) return authResult;

  // 2. Role routing — where should this role go?
  const roleResult = roleMiddleware(req, role, isNewUser, stakeholder);
  if (roleResult) return roleResult;

  // 3. Route protection — can this role access this path?
  const routeResult = routeMiddleware(req, role);
  if (routeResult) return routeResult;

  return NextResponse.next();
});

export const config = {
  matcher: [
    /*
     * Match all request paths EXCEPT:
     * - api routes (/api/...)
     * - Next.js internals (_next/static, _next/image)
     * - All static files with extensions (.svg, .png, .jpg, etc.)
     * - favicon.ico
     *
     * This prevents middleware from running on every asset request
     * which was causing unnecessary session callbacks and slowness.
     */
    "/((?!api|_next/static|_next/image|favicon|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|woff|woff2|ttf|otf|map)$).*)",
  ],
};