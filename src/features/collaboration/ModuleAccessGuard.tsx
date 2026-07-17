"use client";

import type { ReactNode } from "react";
import { useModuleAccess } from "./useProjectAccess";
import { RestrictedAccess } from "./RestrictedAccess";

/**
 * Gates project module routes. For a collaborator opening a module they lack
 * access to, renders the Restricted-access screen instead of the page. Owners,
 * granted collaborators, non-module routes, and the loading window all pass
 * through unchanged (the server API is the real security boundary).
 */
export function ModuleAccessGuard({ children }: { children: ReactNode }) {
  const access = useModuleAccess();

  if (access.status === "denied") {
    return <RestrictedAccess moduleLabel={access.scope.label} />;
  }
  return <>{children}</>;
}
