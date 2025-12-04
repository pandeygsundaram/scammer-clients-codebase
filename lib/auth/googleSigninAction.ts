// lib/auth/actions.ts
"use server";

import { signIn } from "@/lib/auth/authConfig";
import { AuthError } from "next-auth";

// Sanitize redirect URL to prevent open redirect attacks (CVE-2025-48370 mitigation)
const sanitizeRedirectUrl = (url: string | null | undefined): string => {
  if (!url) return "/";
  const isSafeUrl = url.startsWith("/") && !url.includes("://") && !url.includes("..");
  return isSafeUrl ? url : "/";
};

export async function googleSignIn(returnUrl?: string | null) {
  try {
    const sanitizedUrl = sanitizeRedirectUrl(returnUrl);
    await signIn("google", { redirectTo: sanitizedUrl });
    // Note: signIn triggers a redirect via RedirectError, which is caught by Next.js
  } catch (error) {
    // Only handle non-redirect errors
    if (error instanceof Error && error.message === "NEXT_REDIRECT") {
      throw error; // Let Next.js handle the redirect
    }
    console.error("Google sign-in failed:", {
      error: error instanceof Error ? error.message : "Unknown error",
      timestamp: new Date().toISOString(),
    });
    if (error instanceof AuthError) {
      switch (error.type) {
        case "OAuthSignInError":
          throw new Error("Failed to authenticate with Google. Please try again.");
        case "CallbackRouteError":
          throw new Error("Authentication callback failed. Please try again.");
        default:
          throw new Error("An unexpected error occurred during sign-in.");
      }
    }
    throw new Error("An unexpected error occurred during sign-in.");
  }
}