'use server';

import { redirect } from 'next/navigation';
import { auth } from '../auth/authConfig';
import { DJANGO_SCREENPLAY } from '../apiRoutes';
import serverApiClient from '../server-api-client';
import type { Screenplay, ParsedScene } from '@/types/screenplay';

/**
 * Helper to ensure authentication and get session
 */
async function ensureAuth() {
  const session = await auth();
  if (!session?.user) redirect('/auth/login');
  return session;
}

/**
 * Create a new screenplay. Requires an authenticated user.
 */
export async function createScreenplay({
  title,
  movieId,
  color,
}: {
  title: string;
  movieId: string;
  /**
   * Hex color from the project-color palette
   * (`src/lib/constants/projectColors.ts`). Optional — BE stores `null`
   * when omitted and the FE falls back to the first palette entry on
   * display. */
  color?: string;
}): Promise<{ id: string }> {
  await ensureAuth();

  if (!title || !movieId) throw new Error('Missing required fields');

  try {
    return await serverApiClient.post(DJANGO_SCREENPLAY.create(), {
      title,
      movie_id: movieId,
      ...(color !== undefined ? { color } : {}),
    }) as unknown as { id: string };
  } catch (error: unknown) {
    throw new Error(`Failed to create screenplay: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Save / update an existing screenplay.
 */
export async function saveScreenplay({
  id,
  content,
  content_json,
  title,
  logline,
}: {
  id: string;
  content?: string;
  content_json?: unknown;
  title?: string;
  logline?: string;
  note?: string;
}) {
  await ensureAuth();

  const body: Record<string, unknown> = {};
  if (content !== undefined) body.content = content;
  if (content_json !== undefined) body.content_json = content_json;
  if (title !== undefined) body.title = title;
  if (logline !== undefined) body.logline = logline;

  try {
    return await serverApiClient.put(DJANGO_SCREENPLAY.save(id), body);
  } catch (error: unknown) {
    throw new Error(`Failed to save screenplay: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Rename a revision's note/title
 */
export async function renameRevision(revisionId: string, note: string, color?: string) {
  await ensureAuth();

  const body: Record<string, unknown> = { note };
  if (color !== undefined) body.color = color;

  try {
    return await serverApiClient.put(DJANGO_SCREENPLAY.renameRevision(revisionId), body);
  } catch (error: unknown) {
    throw new Error(`Failed to rename revision: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Duplicate a revision
 */
export async function duplicateRevision(revisionId: string) {
  await ensureAuth();

  try {
    return await serverApiClient.post(DJANGO_SCREENPLAY.duplicateRevision(revisionId));
  } catch (error: unknown) {
    throw new Error(`Failed to duplicate revision: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Remove a revision by id
 */
export async function removeRevision(revisionId: string) {
  await ensureAuth();

  try {
    await serverApiClient.delete(DJANGO_SCREENPLAY.deleteRevision(revisionId));
    return { success: true };
  } catch (error: unknown) {
    throw new Error(`Failed to delete revision: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Update a revision's content/content_json.
 */
export async function updateRevision(revisionId: string, content?: string, content_json?: unknown) {
  await ensureAuth();

  const body: Record<string, unknown> = {};
  if (content !== undefined) body.content = content;
  if (content_json !== undefined) body.content_json = content_json;

  try {
    return await serverApiClient.put(DJANGO_SCREENPLAY.updateRevision(revisionId), body);
  } catch (error: unknown) {
    throw new Error(`Failed to update revision: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Get a screenplay by id.
 */
export async function getScreenplayById(id: string): Promise<Screenplay | null> {
  await ensureAuth();

  try {
    return await serverApiClient.get(DJANGO_SCREENPLAY.getById(id)) as unknown as Screenplay;
  } catch (error: unknown) {
    if ((error as { response?: { status?: number } }).response?.status === 404) return null;
    throw new Error(`Failed to fetch screenplay: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Get all screenplays.
 */
export async function getAllScreenplays({ movieId }: { movieId?: string } = {}): Promise<Screenplay[]> {
  await ensureAuth();

  try {
    return await serverApiClient.get(DJANGO_SCREENPLAY.list(movieId)) as unknown as Screenplay[];
  } catch (error: unknown) {
    throw new Error(`Failed to fetch screenplays: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Get revisions for a screenplay id
 */
export async function getScreenplayRevisions(screenplayId: string) {
  await ensureAuth();

  try {
    return await serverApiClient.get(DJANGO_SCREENPLAY.revisions(screenplayId));
  } catch (error: unknown) {
    throw new Error(`Failed to fetch revisions: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Create a new revision for a screenplay.
 */
export async function createRevision(screenplayId: string, content?: string, content_json?: unknown, note?: string) {
  await ensureAuth();

  const body: Record<string, unknown> = {};
  if (content !== undefined) body.content = content;
  if (content_json !== undefined) body.content_json = content_json;
  if (note !== undefined) body.note = note;

  try {
    return await serverApiClient.post(DJANGO_SCREENPLAY.createRevision(screenplayId), body);
  } catch (error: unknown) {
    throw new Error(`Failed to create revision: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Parse a Fountain or plain text screenplay into scenes.
 */
export async function parseFountain(content: string): Promise<ParsedScene[]> {
  await ensureAuth();

  try {
    return await serverApiClient.post(DJANGO_SCREENPLAY.parseFountain(), { content }) as unknown as ParsedScene[];
  } catch (error: unknown) {
    throw new Error(`Failed to parse fountain: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Create a screenplay from parsed content.
 */
export async function createScreenplayFromParsed({
  title,
  movieId,
  content,
  content_json,
  color,
}: {
  title: string;
  movieId: string;
  content: string;
  content_json?: unknown;
  /** See `createScreenplay` for semantics. */
  color?: string;
}): Promise<{ id: string }> {
  await ensureAuth();

  if (!title || !movieId) throw new Error('Missing required fields');

  try {
    return await serverApiClient.post(DJANGO_SCREENPLAY.createFromParsed(), {
      title,
      movie_id: movieId,
      content,
      content_json,
      ...(color !== undefined ? { color } : {}),
    }) as unknown as { id: string };
  } catch (error: unknown) {
    throw new Error(`Failed to create screenplay from parsed: ${error instanceof Error ? error.message : String(error)}`);
  }
}
