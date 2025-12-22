// lib/movies/editMovie.ts
'use server';

import { redirect } from 'next/navigation';
import { auth } from '../auth/authConfig';
import { editMovie } from './moviesServer';

export async function editMovieProject({
  id,
  title,
  poster_url,
  productionHouseId,
}: {
  id: string;
  title?: string;
  poster_url?: string;
  productionHouseId?: string;
}) {
  const session = await auth();
  const user = session?.user;

  if (!user) redirect('/auth/login');
  if (user.role !== 'ADMIN') throw new Error('Unauthorized');
  if (!id) throw new Error('Missing movie ID');

  const sessionObj = session as unknown as Record<string, unknown>;
  const token = sessionObj?.accessToken;
  if (typeof token !== 'string') throw new Error('No access token');

  const updates: Record<string, string | number | boolean | null> = {};
  if (title) updates.title = title;
  if (poster_url) updates.poster_url = poster_url;
  if (productionHouseId) updates.production_house_id = productionHouseId;

  const result = await editMovie({
    id,
    updates,
    token,
  });

  return { success: true, ...result };
}