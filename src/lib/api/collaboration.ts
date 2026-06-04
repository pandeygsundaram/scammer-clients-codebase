"use server";

import {
  DJANGO_COLLABORATIONS,
  type CollaboratorListParams,
  type CollaboratorDeleteParams,
} from "../apiRoutes";
import serverApiClient from "../server-api-client";

/**
 * Shape of a collaborator row returned by the list endpoint.
 *
 * Fields are kept loose (optional / unknown for the deeper fields) because
 * the backend serializer composes nested user/profile shapes that are still
 * stabilising — surface only what the UI needs.
 */
export interface CollaboratorRow {
  id: string;
  user?: { id?: string; full_name?: string | null; email?: string | null };
  invited_by?: {
    id?: string;
    full_name?: string | null;
    email?: string | null;
  } | null;
  permission?: string;
  user_name?: string | null;
  invited_by_name?: string | null;
  created_at?: string;
  [key: string]: unknown;
}

/**
 * GET /api/collaborations/collaborators/?content=<>&object=<>&scope=<>
 *
 * `content` is one of `screenplay | breakdown | budget | movietimeline |
 * audition` (the backend's content-type registry). `scope` is `module` for
 * project-level access lists or `instance` for a single record.
 */
export async function listCollaborators(params: CollaboratorListParams) {
  try {
    return await serverApiClient.get(DJANGO_COLLABORATIONS.list(params));
  } catch (error: any) {
    console.error(
      "Failed to list collaborators:",
      error.response?.data || error.message,
    );
    throw new Error(`Failed to list collaborators: ${error.message}`);
  }
}

/**
 * DELETE /api/collaborations/collaborators/delete/?content=<>&object=<>
 *                                                  &collaborator_id=<>&scope=<>
 *
 * Backend authorization: only the user who originally invited the
 * collaborator (or higher-level admins, per backend rules) may delete.
 * The frontend doesn't enforce this; Django returns 403 if not allowed.
 */
export async function deleteCollaborator(params: CollaboratorDeleteParams) {
  try {
    return await serverApiClient.delete(DJANGO_COLLABORATIONS.delete(params));
  } catch (error: any) {
    console.error(
      "Failed to delete collaborator:",
      error.response?.data || error.message,
    );
    throw new Error(`Failed to delete collaborator: ${error.message}`);
  }
}
