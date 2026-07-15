import { api } from "@/lib/api/client";
import type {
  BulkInviteBody,
  CollaboratorRow,
  CollabPermission,
  CreateLinkBody,
  InvitableUser,
  MyAccess,
  WorkspaceProject,
} from "./types";

// The axios interceptor unwraps to the response body; list endpoints may return
// either a bare array or a paginated `{ results }` envelope.
function unwrapList<T>(res: unknown): T[] {
  if (Array.isArray(res)) return res as T[];
  const data = (res as { data?: unknown; results?: unknown })?.results ??
    (res as { data?: { results?: unknown } })?.data;
  if (Array.isArray(data)) return data as T[];
  const nested = (data as { results?: unknown })?.results;
  return Array.isArray(nested) ? (nested as T[]) : [];
}

export const collabService = {
  /** Collaborators for one module scope under a parent object. */
  listScope: async (content: string, object: string): Promise<CollaboratorRow[]> => {
    const res = await api.getWithParams("/collaborations/collaborators/", {
      content,
      object,
    });
    return unwrapList<CollaboratorRow>(res);
  },

  bulkInvite: (body: BulkInviteBody) =>
    api.post("/collaborations/invite-bulk/", body),

  updatePermission: (collaboration: string, permission: CollabPermission) =>
    api.patch("/collaborations/invite/", { collaboration, permission }),

  removeFromScope: (content: string, object: string, collaboratorId: string) =>
    api.delete("/collaborations/collaborators/delete/", {
      params: { content, object, collaborator_id: collaboratorId },
    }),

  createLink: (body: CreateLinkBody) =>
    api.post("/collaborations/create-link/", body),

  respond: (collaboration: string, action: "accept" | "reject") =>
    api.post("/collaborations/respond/", { collaboration, action }),

  /** People that can be invited (name / email / role + user id). */
  searchUsers: async (search: string): Promise<InvitableUser[]> => {
    const res = await api.getWithParams("/accounts/user-list/", { search });
    return unwrapList<InvitableUser>(res);
  },

  /** Distinct projects the current user collaborates on (for the workspace). */
  workspaceProjects: async (): Promise<WorkspaceProject[]> => {
    const res = await api.get("/collaborations/worspace/projects/");
    return unwrapList<WorkspaceProject>(res);
  },

  /** The current user's effective access to a project (movie). */
  myAccess: async (movieId: string): Promise<MyAccess> => {
    const res = (await api.getWithParams("/collaborations/my-access/", {
      movie: movieId,
    })) as unknown as { data?: MyAccess } & MyAccess;
    const data = res?.data ?? res;
    return {
      is_owner: !!data?.is_owner,
      scopes: (data?.scopes as Record<string, CollabPermission>) ?? {},
    };
  },
};
