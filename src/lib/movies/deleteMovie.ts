// lib/movies/deleteMovie.ts
'use server';

import { redirect } from 'next/navigation';
import { auth } from '../auth/authConfig';
import { deleteMovie } from './moviesServer';

export async function deleteMovieProject(id: string) {
  const session = await auth();
  const user = session?.user;

  if (!user) redirect('/auth/login');
  if (user.role !== 'ADMIN') throw new Error('Unauthorized');

  if (!id) throw new Error('Missing movie ID');

  const sessionObj = session as unknown as Record<string, unknown>;
  const token = sessionObj?.accessToken;
  if (typeof token !== 'string') throw new Error('No access token');

  const result = await deleteMovie(id, token);

  return result;
}
