export type CollabPermission = "view" | "edit";
export type CollabStatus = "pending" | "accepted" | "rejected";

/** One collaboration row as returned by `/collaborations/collaborators/`. */
export interface CollaboratorRow {
  id: string; // collaboration id (used for PATCH permission)
  user: string; // user uuid (used for DELETE collaborator_id)
  user_name: string;
  permission: CollabPermission;
  status: CollabStatus;
  invited_by_name?: string;
  created_at?: string;
}

/** A collaborator merged across every module scope for the project view. */
export interface MergedCollaborator {
  userId: string;
  userName: string;
  status: CollabStatus;
  /** Highest permission held across scopes (edit beats view). */
  permission: CollabPermission;
  /** Which module scopes this user has, with the row id for each. */
  scopes: { scope: string; collaborationId: string; permission: CollabPermission }[];
}

/** A person from `/accounts/user-list/` that can be invited. */
export interface InvitableUser {
  id: string;
  full_name?: string | null;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  sub_department?: string | null;
}

export interface BulkInviteBody {
  user_id: string;
  permission: CollabPermission;
  related_content_type: string;
  related_object_id: string;
  scopes: string[];
}

export interface WorkspaceProject {
  movie_id: string;
  title: string;
  poster: string | null;
  producer: { screen_name?: string; name?: string; image?: string | null } | null;
  permission: CollabPermission;
  scopes: string[];
  invite_status: CollabStatus;
  collaboration_ids: string[];
}

export interface MyAccess {
  is_owner: boolean;
  /** content_type -> permission for the accepted scopes the user holds. */
  scopes: Record<string, CollabPermission>;
}

export interface CreateLinkBody {
  content_type: string;
  permission: CollabPermission;
  object_id?: string | null;
  related_content_type?: string | null;
  related_object_id?: string | null;
  access_level?: "instance" | "scope";
  expires_at?: string;
}
