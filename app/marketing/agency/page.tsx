/**
 * Legacy /workspace Route Redirect
 * 
 * This page provides backward compatibility for any hardcoded /workspace references.
 * Redirects users to the new /dashboard structure where they'll be routed based on their role.
 */

"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function WorkspaceLegacyRedirect() {
  const router = useRouter();

  useEffect(() => {
    console.log("📍 Legacy /workspace route accessed, redirecting to /dashboard");
    router.replace("/dashboard");
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="animate-pulse text-center">
        <div className="text-lg font-medium text-muted-foreground">
          Redirecting to dashboard...
        </div>
      </div>
    </div>
  );
}
