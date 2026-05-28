// lib/movies/editMovie.ts
'use server';

import { redirect } from 'next/navigation';
import { auth } from '../auth/authConfig';
import { editMovie } from './moviesServer';

/**
 * Server action invoked from the "Edit Project" modal.
 *
 * Accepts a FormData with:
 *   - id            (string, required — the movie id)
 *   - title         (string, optional)
 *   - display_image (File, optional — PNG/JPG poster, ≤10MB)
 *
 * Only the fields actually present in `formData` are forwarded; the backend
 * keeps the existing value for anything we don't send. Production house is
 * derived from the user token server-side and not part of the payload.
 */
export async function editMovieProject(formData: FormData) {
  const session = await auth();
  const user = session?.user;

  if (!user) redirect('/auth/login');

  const id = String(formData.get('id') ?? '').trim();
  if (!id) throw new Error('Missing movie ID');

  const sessionObj = session as unknown as Record<string, unknown>;
  const token = sessionObj?.accessToken;
  if (typeof token !== 'string') throw new Error('No access token');

  const outbound = new FormData();
  const title = formData.get('title');
  if (typeof title === 'string' && title.trim()) {
    outbound.append('title', title.trim());
  }
  const poster = formData.get('display_image');
  if (poster instanceof File && poster.size > 0) {
    outbound.append('display_image', poster, poster.name);
  }

  const result = await editMovie({ id, formData: outbound, token });
  return { success: true, ...result };
}
