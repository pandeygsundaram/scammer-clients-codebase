'use server';

import { redirect } from 'next/navigation';
import { auth } from '../auth/authConfig';
import { db } from '../db/db';
import { movies_movie } from '../db/schema';
import { eq } from 'drizzle-orm';

export async function editMovieProject({
  id,
  title,
  image,
  productionHouseId,
}: {
  id: string;
  title?: string;
  image?: string;
  productionHouseId?: string;
}) {
  const session = await auth();
  const user = session?.user;

  if (!user) redirect('/auth/login');
  if (user.role !== 'ADMIN') throw new Error('Unauthorized');
  if (!id) throw new Error('Missing movie ID');

  // Build the update object dynamically
  const updateData: {
    title?: string;
    display_picture?: string;
    production_house_id?: string;
    updated_at: string;
  } = {
    updated_at: new Date().toISOString(),
  };

  if (title) updateData.title = title;
  if (image) updateData.display_picture = image;
  if (productionHouseId) updateData.production_house_id = productionHouseId;

  await db
    .update(movies_movie)
    .set(updateData)
    .where(eq(movies_movie.id, id));

  return { success: true };
}
