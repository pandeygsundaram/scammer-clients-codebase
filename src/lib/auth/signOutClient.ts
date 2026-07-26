"use client";

import { handleSignOut } from "./signOutServerAction";
import { useAuditionStore } from "@/store/useAuditionStore";

/**
 * Sign out and clear per-user client state that must not leak across accounts.
 *
 * `selectedMovie` is persisted to localStorage, so without clearing it the next
 * person to log in on this browser inherits the previous producer's selected
 * project - which then drives the (stale/foreign) project the app scopes to.
 */
export async function signOutAndReset(): Promise<void> {
  try {
    useAuditionStore.getState().clearSelectedMovie();
  } catch {
    /* store may be unavailable; sign-out must still proceed */
  }
  await handleSignOut();
}
