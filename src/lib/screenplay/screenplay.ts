'use server';

import { redirect } from 'next/navigation';
import { auth } from '../auth/authConfig';
import { DJANGO_SCREENPLAY } from '../apiRoutes';
import serverApiClient from '../server-api-client';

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
export async function createScreenplay({ title, movieId }: { title: string; movieId: string }) {
  await ensureAuth();

  if (!title || !movieId) throw new Error('Missing required fields');

  try {
    return await serverApiClient.post(DJANGO_SCREENPLAY.create(), {
      title,
      movie_id: movieId,
    });
  } catch (error: any) {
    console.error('Failed to create screenplay:', error.response?.data || error.message);
    throw new Error(`Failed to create screenplay: ${error.message}`);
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
  content_json?: any;
  title?: string;
  logline?: string;
  note?: string;
}) {
  await ensureAuth();

  const body: any = {};
  if (content !== undefined) body.content = content;
  if (content_json !== undefined) body.content_json = content_json;
  if (title !== undefined) body.title = title;
  if (logline !== undefined) body.logline = logline;

  try {
    return await serverApiClient.put(DJANGO_SCREENPLAY.save(id), body);
  } catch (error: any) {
    console.error('Failed to save screenplay:', error.response?.data || error.message);
    throw new Error(`Failed to save screenplay: ${error.message}`);
  }
}

/**
 * Rename a revision's note/title
 */
export async function renameRevision(revisionId: string, note: string, color?: string) {
  await ensureAuth();

  const body: any = { note };
  if (color !== undefined) body.color = color;

  try {
    return await serverApiClient.put(DJANGO_SCREENPLAY.renameRevision(revisionId), body);
  } catch (error: any) {
    console.error('Failed to rename revision:', error.response?.data || error.message);
    throw new Error(`Failed to rename revision: ${error.message}`);
  }
}

/**
 * Duplicate a revision
 */
export async function duplicateRevision(revisionId: string) {
  await ensureAuth();

  try {
    return await serverApiClient.post(DJANGO_SCREENPLAY.duplicateRevision(revisionId));
  } catch (error: any) {
    console.error('Failed to duplicate revision:', error.response?.data || error.message);
    throw new Error(`Failed to duplicate revision: ${error.message}`);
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
  } catch (error: any) {
    console.error('Failed to delete revision:', error.response?.data || error.message);
    throw new Error(`Failed to delete revision: ${error.message}`);
  }
}

/**
 * Update a revision's content/content_json.
 */
export async function updateRevision(revisionId: string, content?: string, content_json?: any) {
  await ensureAuth();

  const body: any = {};
  if (content !== undefined) body.content = content;
  if (content_json !== undefined) body.content_json = content_json;

  try {
    return await serverApiClient.put(DJANGO_SCREENPLAY.updateRevision(revisionId), body);
  } catch (error: any) {
    console.error('Failed to update revision:', error.response?.data || error.message);
    throw new Error(`Failed to update revision: ${error.message}`);
  }
}

/**
 * Get a screenplay by id.
 */
export async function getScreenplayById(id: string) {
  await ensureAuth();

  try {
    return await serverApiClient.get(DJANGO_SCREENPLAY.getById(id));
  } catch (error: any) {
    if (error.response?.status === 404) return null;
    console.error('Failed to fetch screenplay:', error.response?.data || error.message);
    throw new Error(`Failed to fetch screenplay: ${error.message}`);
  }
}

/**
 * Get all screenplays.
 */
export async function getAllScreenplays({ movieId }: { movieId?: string } = {}) {
  await ensureAuth();

  try {
    return await serverApiClient.get(DJANGO_SCREENPLAY.list(movieId));
  } catch (error: any) {
    console.error('Failed to fetch screenplays:', error.response?.data || error.message);
    throw new Error(`Failed to fetch screenplays: ${error.message}`);
  }
}

/**
 * Get revisions for a screenplay id
 */
export async function getScreenplayRevisions(screenplayId: string) {
  await ensureAuth();

  try {
    return await serverApiClient.get(DJANGO_SCREENPLAY.revisions(screenplayId));
  } catch (error: any) {
    console.error('Failed to fetch revisions:', error.response?.data || error.message);
    throw new Error(`Failed to fetch revisions: ${error.message}`);
  }
}

/**
 * Create a new revision for a screenplay.
 */
export async function createRevision(screenplayId: string, content?: string, content_json?: any, note?: string) {
  await ensureAuth();

  const body: any = {};
  if (content !== undefined) body.content = content;
  if (content_json !== undefined) body.content_json = content_json;
  if (note !== undefined) body.note = note;

  try {
    return await serverApiClient.post(DJANGO_SCREENPLAY.createRevision(screenplayId), body);
  } catch (error: any) {
    console.error('Failed to create revision:', error.response?.data || error.message);
    throw new Error(`Failed to create revision: ${error.message}`);
  }
}

/**
 * Parse a Fountain or plain text screenplay into scenes.
 */
export async function parseFountain(content: string) {
  await ensureAuth();

  try {
    return await serverApiClient.post(DJANGO_SCREENPLAY.parseFountain(), { content });
  } catch (error: any) {
    console.error('Failed to parse fountain:', error.response?.data || error.message);
    throw new Error(`Failed to parse fountain: ${error.message}`);
  }
}

/**
 * Create a screenplay from parsed content.
 */
export async function createScreenplayFromParsed({ 
  title, 
  movieId, 
  content, 
  content_json 
}: { 
  title: string; 
  movieId: string; 
  content: string; 
  content_json?: any 
}) {
  await ensureAuth();

  if (!title || !movieId) throw new Error('Missing required fields');

  try {
    return await serverApiClient.post(DJANGO_SCREENPLAY.createFromParsed(), {
      title,
      movie_id: movieId,
      content,
      content_json,
    });
  } catch (error: any) {
    console.error('Failed to create screenplay from parsed:', error.response?.data || error.message);
    throw new Error(`Failed to create screenplay from parsed: ${error.message}`);
  }
}
