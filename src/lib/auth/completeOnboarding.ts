// lib/auth/completeOnboarding.ts
//
// Call this at the END of every onboarding sub-page (cast-crew, marketing,
// content-acquisition, production, movie-network, rentals) BEFORE redirecting
// the user to their dashboard.
//
// What it does:
//  1. Clears the `cineartery_is_new_user` cookie so middleware stops bouncing
//     the user back to /onboarding on subsequent navigations
//  2. Marks onboarding as done in sessionStorage (existing behaviour preserved)

const NEW_USER_COOKIE = "cineartery_is_new_user";

export function completeOnboarding(): void {
  // Clear the middleware-facing cookie
  document.cookie = `${NEW_USER_COOKIE}=; path=/; max-age=0; samesite=lax`;

  // Update sessionStorage flags (preserved from original code)
  sessionStorage.setItem("onboardingCompleted", "true");
  sessionStorage.setItem("isNewUser", "false");

  console.log("✅ Onboarding completed — new-user cookie cleared");
}
