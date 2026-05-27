// lib/movies/createMovie.ts

'use server';

import { redirect } from 'next/navigation';
import { auth } from '../auth/authConfig';
import { createMovie } from './moviesServer';

/**
 * Server action invoked from the "Create Project" modal.
 *
 * Accepts a FormData with:
 *   - title           (string, required)
 *   - display_picture (File, optional — PNG/JPG poster, ≤10MB)
 *
 * If no `display_picture` is provided, the backend keeps the legacy placeholder
 * behaviour (treats it as "default").
 */
export async function createMovieProject(formData: FormData) {
  const session = await auth();
  const user = session?.user;

  if (!user) redirect('/auth/login');

  const title = String(formData.get('title') ?? '').trim();
  if (!title) throw new Error('Missing required fields');

  const sessionObj = session as unknown as Record<string, unknown>;
  const token = sessionObj?.accessToken;
  if (typeof token !== 'string') throw new Error('No access token');

  // Build the multipart payload forwarded to the backend.
  const outbound = new FormData();
  outbound.append('title', title);
  const poster = formData.get('display_picture');
  if (poster instanceof File && poster.size > 0) {
    outbound.append('display_picture', poster, poster.name);
  } else {
    outbound.append('display_picture', 'default');
  }

  const result = (await createMovie({ formData: outbound, token })) as any;
  return { success: true, id: result?.id };
}
