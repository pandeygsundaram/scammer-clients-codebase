// lib/movies/createMovie.ts

'use server';

import { redirect } from 'next/navigation';
import { auth } from '../auth/authConfig';
import { createMovie } from './moviesServer';

/**
 * Server action invoked from the "Create Project" modal.
 *
 * Accepts a FormData with:
 *   - title         (string, required)
 *   - display_image (File, optional — PNG/JPG poster, ≤10MB)
 *
 * The backend derives production_house from the user token; we do not send it.
 * If no poster is provided, the field is omitted and the backend applies its
 * own placeholder behaviour.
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
  const poster = formData.get('display_image');
  if (poster instanceof File && poster.size > 0) {
    outbound.append('display_image', poster, poster.name);
  }

  const result = (await createMovie({ formData: outbound, token })) as any;
  return { success: true, id: result?.id };
}
