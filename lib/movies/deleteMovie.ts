'use server';

import { redirect } from 'next/navigation';
import { auth } from '../auth/authConfig';
import { db } from '../db/db';
import { movies_movie } from '../db/schema';
import { eq } from 'drizzle-orm';

export async function deleteMovieProject(id: string) {
  const session = await auth();
  const user = session?.user;

  if (!user) redirect('/auth/login');
  if (user.role !== 'ADMIN') throw new Error('Unauthorized');

  if (!id) throw new Error('Missing movie ID');

  await db.delete(movies_movie).where(eq(movies_movie.id, id));

  return { success: true };
}
