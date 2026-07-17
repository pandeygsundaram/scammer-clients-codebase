"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import toast from "react-hot-toast";
import { COLLAB_PARENT_CONTENT_TYPE, COLLAB_SCOPES } from "../config";
import { collabService } from "./service";
import type {
  CollabPermission,
  CollaboratorRow,
  MergedCollaborator,
} from "./types";

const key = (movieId: string) => ["collaboration", movieId] as const;

function errMsg(e: unknown, fallback: string) {
  return (e as { message?: string })?.message || fallback;
}

/**
 * Project-level collaborators: fetch every module scope under the movie in
 * parallel and merge by user so the "Who has access" list shows one row per
 * person with their combined module access.
 */
export function useCollaborators(movieId: string | null) {
  return useQuery({
    queryKey: key(movieId ?? ""),
    enabled: !!movieId,
    queryFn: async (): Promise<MergedCollaborator[]> => {
      const perScope = await Promise.all(
        COLLAB_SCOPES.map(async (s) => ({
          scope: s.key,
          rows: await collabService.listScope(s.key, movieId as string),
        })),
      );

      const byUser = new Map<string, MergedCollaborator>();
      for (const { scope, rows } of perScope) {
        for (const row of rows as CollaboratorRow[]) {
          const existing = byUser.get(row.user);
          const entry =
            existing ??
            ({
              userId: row.user,
              userName: row.user_name,
              status: row.status,
              permission: row.permission,
              scopes: [],
            } as MergedCollaborator);
          entry.scopes.push({
            scope,
            collaborationId: row.id,
            permission: row.permission,
          });
          // edit beats view for the summary role.
          if (row.permission === "edit") entry.permission = "edit";
          byUser.set(row.user, entry);
        }
      }
      return Array.from(byUser.values());
    },
  });
}

export function useBulkInvite(movieId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: {
      userId: string;
      permission: CollabPermission;
      scopes: string[];
    }) =>
      collabService.bulkInvite({
        user_id: vars.userId,
        permission: vars.permission,
        related_content_type: COLLAB_PARENT_CONTENT_TYPE,
        related_object_id: movieId as string,
        scopes: vars.scopes,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: key(movieId ?? "") });
      toast.success("Invite sent");
    },
    onError: (e) => toast.error(errMsg(e, "Couldn't send invite")),
  });
}

/** Change a user's role across every scope they hold. */
export function useUpdateCollaboratorRole(movieId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: {
      collaborationIds: string[];
      permission: CollabPermission;
    }) => {
      await Promise.all(
        vars.collaborationIds.map((id) =>
          collabService.updatePermission(id, vars.permission),
        ),
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: key(movieId ?? "") });
      toast.success("Access updated");
    },
    onError: (e) => toast.error(errMsg(e, "Couldn't update access")),
  });
}

/** Remove a user from every scope they hold on this movie. */
export function useRemoveCollaborator(movieId: string | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { userId: string; scopes: string[] }) => {
      await Promise.all(
        vars.scopes.map((scope) =>
          collabService.removeFromScope(scope, movieId as string, vars.userId),
        ),
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: key(movieId ?? "") });
      toast.success("Collaborator removed");
    },
    onError: (e) => toast.error(errMsg(e, "Couldn't remove collaborator")),
  });
}

export function useCreateShareLink(movieId: string | null) {
  return useMutation({
    mutationFn: (permission: CollabPermission) =>
      // Project-wide "anyone with the link" = an instance link on the movie.
      // (Instance links take object_id and must NOT include related_* fields;
      // scope links are the inverse - the BE rejects mixing them.)
      collabService.createLink({
        content_type: COLLAB_PARENT_CONTENT_TYPE,
        object_id: movieId as string,
        permission,
        access_level: "instance",
      }),
    onError: (e) => toast.error(errMsg(e, "Couldn't create link")),
  });
}

export function useUserSearch(search: string) {
  const q = search.trim();
  return useQuery({
    queryKey: ["collab-user-search", q],
    enabled: q.length >= 1,
    queryFn: () => collabService.searchUsers(q),
  });
}

/** Projects the current user collaborates on, for the workspace grid. */
export function useWorkspaceProjects() {
  return useQuery({
    queryKey: ["workspace-projects"],
    queryFn: () => collabService.workspaceProjects(),
  });
}

/** Accept / decline a project invite (applies across the project's scopes). */
export function useRespondInvite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: {
      collaborationIds: string[];
      action: "accept" | "reject";
    }) => {
      await Promise.all(
        vars.collaborationIds.map((id) => collabService.respond(id, vars.action)),
      );
    },
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: ["workspace-projects"] });
      toast.success(vars.action === "accept" ? "Invite accepted" : "Invite declined");
    },
    onError: (e) => toast.error(errMsg(e, "Couldn't update invite")),
  });
}

/** The current user's effective access to a project (owner + granted scopes). */
export function useMyAccess(movieId: string | null) {
  return useQuery({
    queryKey: ["collab-my-access", movieId],
    enabled: !!movieId,
    staleTime: 60_000,
    queryFn: () => collabService.myAccess(movieId as string),
  });
}
