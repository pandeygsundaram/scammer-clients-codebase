import type { Capability } from "@/components/layout/nav/navRegistry";

/**
 * Maps the collaboration content_type (scope key) to:
 *   - the nav `Capability` that shows/hides its sidebar menu item
 *   - the route prefixes that belong to that module (for the access guard)
 *
 * Owners bypass all of this (they hold every capability). Non-owner
 * collaborators only get the capabilities for the scopes they were granted.
 */
export interface ScopeMap {
  scope: string; // Django content_type model name
  capability: Capability;
  label: string;
  routes: string[]; // pathname prefixes guarded for this scope
}

export const SCOPE_MAP: ScopeMap[] = [
  { scope: "screenplay", capability: "script", label: "Scripting", routes: ["/script"] },
  { scope: "breakdown", capability: "breakdown", label: "Breakdown", routes: ["/breakdown"] },
  { scope: "budget", capability: "budget", label: "Budget", routes: ["/budget"] },
  { scope: "schedule", capability: "schedule", label: "Schedule", routes: ["/schedule"] },
  { scope: "auditionprojectsetup", capability: "audition", label: "Audition", routes: ["/audition"] },
  { scope: "callsheet", capability: "booking", label: "Booking & Callsheet", routes: ["/booking"] },
  { scope: "invoice", capability: "billing", label: "Payment & Invoice", routes: ["/billing"] },
];

/** Capabilities every project collaborator keeps (non module-gated chrome). */
export const BASE_COLLAB_CAPABILITIES: Capability[] = [
  "dashboard",
  "messages",
  "calendar",
  "contacts",
  "settings",
];

/** Turn a granted-scopes map into the nav capability set for a collaborator. */
export function capabilitiesFromScopes(
  scopes: Record<string, unknown>,
): Capability[] {
  const caps = new Set<Capability>(BASE_COLLAB_CAPABILITIES);
  for (const { scope, capability } of SCOPE_MAP) {
    if (scopes[scope]) caps.add(capability);
  }
  return Array.from(caps);
}

/**
 * Where a collaborator lands when opening a shared project: the first module
 * they were granted (in SCOPE_MAP order). Script/breakdown carry the movie id
 * in the path; the rest read it from the selected-movie store.
 */
export function entryRouteForScopes(scopes: string[], movieId: string): string {
  for (const m of SCOPE_MAP) {
    if (scopes.includes(m.scope)) {
      if (m.scope === "screenplay") return `/script/${movieId}`;
      if (m.scope === "breakdown") return `/breakdown/${movieId}`;
      return m.routes[0];
    }
  }
  return "/";
}

/** Which scope (if any) a pathname belongs to - for the access guard. */
export function scopeForPath(pathname: string): ScopeMap | null {
  return (
    SCOPE_MAP.find((m) =>
      m.routes.some((r) => pathname === r || pathname.startsWith(r + "/")),
    ) ?? null
  );
}
