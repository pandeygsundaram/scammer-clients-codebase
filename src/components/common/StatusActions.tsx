"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { LayoutDashboard, Home } from "lucide-react";

/**
 * Auth-aware action row for the status screens:
 * - Logged in  -> "Return to Dashboard" (/) + "Visit Help Center" (/settings?tab=help)
 * - Logged out -> "Back to Home" (/) only
 */
export function StatusActions({ helpHref = "/settings?tab=help" }: { helpHref?: string }) {
  const { data: session, status } = useSession();
  // "Logged in" means a live session: authenticated, with a user, and whose
  // token refresh hasn't failed. A lingering cookie from an incomplete sign-out
  // (or a dead backend session) carries `error` and must read as logged out.
  const sessionError = (session as { error?: string } | null)?.error;
  const loggedIn =
    status === "authenticated" && !!session?.user && !sessionError;

  return (
    <div className="mt-8 flex flex-wrap items-center justify-center gap-5">
      <Link
        href="/"
        className="inline-flex items-center gap-2 h-11 px-6 rounded-lg bg-[#007FFF] hover:bg-[#0066CC] text-white text-sm font-semibold shadow-sm shadow-blue-500/20 transition-colors"
      >
        {loggedIn ? <LayoutDashboard className="h-4 w-4" /> : <Home className="h-4 w-4" />}
        {loggedIn ? "Return to Dashboard" : "Back to Home"}
      </Link>

      {loggedIn && (
        <Link
          href={helpHref}
          className="text-sm font-medium text-[#007FFF] hover:text-[#0066CC] underline underline-offset-4 transition-colors"
        >
          Visit Help Center
        </Link>
      )}
    </div>
  );
}
