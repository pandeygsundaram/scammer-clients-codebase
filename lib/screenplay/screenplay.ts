'use server';

import { redirect } from 'next/navigation';
import { auth } from '../auth/authConfig';
import { DJANGO_SCREENPLAY } from '../apiRoutes';

/**
 * Create a new screenplay. Requires an authenticated user.
 * @param params.title - screenplay title
 * @param params.movieId - id of movie this screenplay belongs to
 */
export async function createScreenplay({ title, movieId }: { title: string; movieId: string }) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  if (!title || !movieId) throw new Error('Missing required fields');

  const token = (session as any)?.accessToken;
  if (!token) throw new Error('No access token');

  const res = await fetch(DJANGO_SCREENPLAY.create(), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title, movie_id: movieId }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to create screenplay: ${res.status} - ${error}`);
  }

  return res.json();
}

/**
 * Save / update an existing screenplay.
 * Only the author or ADMIN can update.
 */
export async function saveScreenplay({
  id,
  content,
  content_json,
  title,
  logline,
  note,
}: {
  id: string;
  content?: string;
  content_json?: any;
  title?: string;
  logline?: string;
  note?: string;
}) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const token = (session as any)?.accessToken;
  if (!token) throw new Error('No access token');

  const body: any = {};
  if (content !== undefined) body.content = content;
  if (content_json !== undefined) body.content_json = content_json;
  if (title !== undefined) body.title = title;
  if (logline !== undefined) body.logline = logline;

  const res = await fetch(DJANGO_SCREENPLAY.save(id), {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to save screenplay: ${res.status} - ${error}`);
  }

  return res.json();
}

/**
 * Rename a revision's note/title
 */
export async function renameRevision(revisionId: string, note: string, color?: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const token = (session as any)?.accessToken;
  if (!token) throw new Error('No access token');

  const body: any = { note };
  if (color !== undefined) body.color = color;

  const res = await fetch(DJANGO_SCREENPLAY.renameRevision(revisionId), {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to rename revision: ${res.status} - ${error}`);
  }

  return res.json();
}

/**
 * Duplicate a revision - creates a new revision row copying content and increments version
 */
export async function duplicateRevision(revisionId: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const token = (session as any)?.accessToken;
  if (!token) throw new Error('No access token');

  const res = await fetch(DJANGO_SCREENPLAY.duplicateRevision(revisionId), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to duplicate revision: ${res.status} - ${error}`);
  }

  return res.json();
}

/**
 * Remove a revision by id
 */
export async function removeRevision(revisionId: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const token = (session as any)?.accessToken;
  if (!token) throw new Error('No access token');

  const res = await fetch(DJANGO_SCREENPLAY.deleteRevision(revisionId), {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to delete revision: ${res.status} - ${error}`);
  }

  return { success: res.ok };
}

/**
 * Update a revision's content/content_json. Only the author or ADMIN can update.
 */
export async function updateRevision(revisionId: string, content?: string, content_json?: any) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const token = (session as any)?.accessToken;
  if (!token) throw new Error('No access token');

  const body: any = {};
  if (content !== undefined) body.content = content;
  if (content_json !== undefined) body.content_json = content_json;

  const res = await fetch(DJANGO_SCREENPLAY.updateRevision(revisionId), {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to update revision: ${res.status} - ${error}`);
  }

  return res.json();
}

/**
 * Get a screenplay by id.
 */
export async function getScreenplayById(id: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const token = (session as any)?.accessToken;
  if (!token) throw new Error('No access token');

  const res = await fetch(DJANGO_SCREENPLAY.getById(id), {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    if (res.status === 404) return null;
    const error = await res.text();
    throw new Error(`Failed to fetch screenplay: ${res.status} - ${error}`);
  }

  return res.json();
}

/**
 * Get all screenplays. If movieId is provided, filter by movie.
 * Otherwise return screenplays the user owns or that are shared.
 */
export async function getAllScreenplays({ movieId }: { movieId?: string } = {}) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const token = (session as any)?.accessToken;
  if (!token) throw new Error('No access token');

  const url = DJANGO_SCREENPLAY.list(movieId);

  const res = await fetch(url, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to fetch screenplays: ${res.status} - ${error}`);
  }

  return res.json();
}

/**
 * Get revisions for a screenplay id (most recent first)
 */
export async function getScreenplayRevisions(screenplayId: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const token = (session as any)?.accessToken;
  if (!token) throw new Error('No access token');

  const res = await fetch(DJANGO_SCREENPLAY.revisions(screenplayId), {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to fetch revisions: ${res.status} - ${error}`);
  }

  return res.json();
}

/**
 * Create a new revision for a screenplay. Returns the new revision id.
 */
export async function createRevision(screenplayId: string, content?: string, content_json?: any, note?: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const token = (session as any)?.accessToken;
  if (!token) throw new Error('No access token');

  const body: any = {};
  if (content !== undefined) body.content = content;
  if (content_json !== undefined) body.content_json = content_json;
  if (note !== undefined) body.note = note;

  const res = await fetch(DJANGO_SCREENPLAY.createRevision(screenplayId), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to create revision: ${res.status} - ${error}`);
  }

  return res.json();
}

/**
 * Parse a Fountain or plain text screenplay into scenes.
 */
export async function parseFountain(content: string) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const token = (session as any)?.accessToken;
  if (!token) throw new Error('No access token');

  const res = await fetch(DJANGO_SCREENPLAY.parseFountain(), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ content }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to parse fountain: ${res.status} - ${error}`);
  }

  return res.json();
}

/**
 * Create a screenplay from parsed content. Accepts raw content (string) and optional parsed content_json.
 */
export async function createScreenplayFromParsed({ title, movieId, content, content_json }: { title: string; movieId: string; content: string; content_json?: any }) {
  const session = await auth();
  const user = session?.user;
  if (!user) redirect('/auth/login');

  const token = (session as any)?.accessToken;
  if (!token) throw new Error('No access token');

  if (!title || !movieId) throw new Error('Missing required fields');

  const res = await fetch(DJANGO_SCREENPLAY.createFromParsed(), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      title,
      movie_id: movieId,
      content,
      content_json,
    }),
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`Failed to create screenplay from parsed: ${res.status} - ${error}`);
  }

  return res.json();
}
