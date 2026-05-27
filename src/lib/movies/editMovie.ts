// lib/movies/editMovie.ts
'use server';

import { redirect } from 'next/navigation';
import { auth } from '../auth/authConfig';
import { editMovie } from './moviesServer';

/**
 * Server action invoked from the "Edit Project" modal.
 *
 * Accepts a FormData with:
 *   - id                  (string, required — the movie id)
 *   - title               (string, optional)
 *   - poster_url          (File, optional — PNG/JPG poster, ≤10MB)
 *   - production_house_id (string, optional)
 *
 * Only the fields actually present in `formData` are forwarded; the backend
 * keeps the existing value for anything we don't send.
 */
export async function editMovieProject(formData: FormData) {
  const session = await auth();
  const user = session?.user;

  if (!user) redirect('/auth/login');
  if (user.role !== 'ADMIN') throw new Error('Unauthorized');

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
  const poster = formData.get('poster_url');
  if (poster instanceof File && poster.size > 0) {
    outbound.append('poster_url', poster, poster.name);
  }
  const productionHouseId = formData.get('production_house_id');
  if (typeof productionHouseId === 'string' && productionHouseId.trim()) {
    outbound.append('production_house_id', productionHouseId.trim());
  }

  const result = await editMovie({ id, formData: outbound, token });
  return { success: true, ...result };
}
