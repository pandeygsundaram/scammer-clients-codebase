"use client";

import { usePathname } from "next/navigation";
import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";
import { useIsInProject } from "@/hooks/useIsInProject";
import {
  ALL_CAPABILITIES,
  type Capability,
} from "@/components/layout/nav/navRegistry";
import { useMyAccess } from "./api/hooks";
import {
  capabilitiesFromScopes,
  scopeForPath,
  type ScopeMap,
} from "./access";

/**
 * Capabilities for the CURRENT project context.
 *
 * - Outside a project (no selected movie) → all capabilities (nothing to gate).
 * - While access is loading, or on error → all capabilities (fail-open; this
 *   only controls what the sidebar SHOWS - real access is enforced server-side).
 * - Owner → all capabilities.
 * - Collaborator → base chrome + only the granted module scopes.
 */
export function useProjectCapabilities(): Capability[] {
  // Only gate inside a producer PROJECT surface. Everywhere else (the cast-crew
  // area, the producer dashboard / movies list, agency/rental categories) shows
  // the full menu for that category - otherwise this would wrongly strip
  // non-project menus like the cast-crew Workspace.
  const inProject = useIsInProject();
  // The MOVIE id comes from the store's selectedMovie.movie.id (resolveMovieId).
  // NOTE: the URL cannot be used here - /script/<id>/write carries the
  // SCREENPLAY id, not the movie id, so my-access would 404.
  const movieId = useSelectedMovieId();
  const { data, isLoading, isError } = useMyAccess(
    inProject ? movieId || null : null,
  );

  if (!inProject || !movieId || isLoading || isError || !data) {
    return ALL_CAPABILITIES;
  }
  if (data.is_owner) return ALL_CAPABILITIES;
  return capabilitiesFromScopes(data.scopes);
}

/**
 * Whether the current user may perform WRITE operations in the current route's
 * module. Owner or an "edit" grant -> true; a "view"-only collaborator -> false.
 *
 * Fail-open outside a project, while loading, or on error (the server remains
 * the real authority). Gate write UI with this - e.g.
 *   const canEdit = useCanEditModule();
 *   <Button disabled={!canEdit}>Save</Button>
 *
 * Pass an explicit `scope` for modules whose route doesn't map cleanly via
 * `scopeForPath` (e.g. nested `/script/[id]/docs` -> "screenplay").
 */
export function useCanEditModule(explicitScope?: string): boolean {
  const pathname = usePathname();
  const movieId = useSelectedMovieId();
  const scope = explicitScope ?? scopeForPath(pathname)?.scope;
  const { data, isLoading, isError } = useMyAccess(movieId || null);

  if (!movieId || !scope) return true;
  if (isLoading || isError || !data) return true;
  if (data.is_owner) return true;
  return data.scopes[scope] === "edit";
}

export type ProjectAccessState =
  | { status: "loading" }
  | { status: "allowed" }
  | { status: "denied"; scope: ScopeMap };

/**
 * Access state for the current route's module. Used by the route guard to show
 * a "Restricted access" screen when a collaborator opens a module URL directly.
 */
export function useModuleAccess(): ProjectAccessState {
  const pathname = usePathname();
  // Movie id from the store (see useProjectCapabilities) - the URL id is the
  // screenplay id on /script/<id>/write, not the movie id.
  const movieId = useSelectedMovieId();
  const scope = scopeForPath(pathname);
  const { data, isLoading, isError } = useMyAccess(movieId || null);

  // No movie context, or the route isn't a gated module → always allowed.
  if (!movieId || !scope) return { status: "allowed" };
  // Fail-open on load/error (server still enforces the real boundary).
  if (isLoading) return { status: "loading" };
  if (isError || !data) return { status: "allowed" };
  if (data.is_owner || data.scopes[scope.scope]) return { status: "allowed" };
  return { status: "denied", scope };
}
