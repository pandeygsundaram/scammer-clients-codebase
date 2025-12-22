// lib/movies/createMovie.ts

'use server';

import { redirect } from 'next/navigation';
import { auth } from '../auth/authConfig';
import { createMovie } from './moviesServer';

export async function createMovieProject({
  title,
  image,
}: {
  title: string;
  image: string;
}) {
  const session = await auth();
  const user = session?.user;

  if (!user) redirect('/auth/login');
  if (user.role !== 'ADMIN') throw new Error('Unauthorized');

  if (!title) throw new Error('Missing required fields');

  const sessionObj = session as unknown as Record<string, unknown>;
  const token = sessionObj?.accessToken;
  if (typeof token !== 'string') throw new Error('No access token');

  const result = await createMovie({
    title,
    image: image ?? 'default',
    token,
  });

  return { success: true, id: result.id };
}