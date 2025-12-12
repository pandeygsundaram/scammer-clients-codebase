'use server';

import { redirect } from 'next/navigation';
import { auth } from '../auth/authConfig';
import { createMovie } from './moviesServer';

export async function createMovieProject({
  title,
  image,
  productionHouseId,
}: {
  title: string;
  image: string;
  productionHouseId?: string;
}) {
  const session = await auth();
  const user = session?.user;

  if (!user) redirect('/auth/login');
  if (user.role !== 'ADMIN') throw new Error('Unauthorized');

  if (!title) throw new Error('Missing required fields');

  const token = (session as any)?.accessToken;
  if (!token) throw new Error('No access token');

  const result = await createMovie({
    title,
    image: image ?? 'default',
    token,
  });

  return { success: true, id: result.id };
}
