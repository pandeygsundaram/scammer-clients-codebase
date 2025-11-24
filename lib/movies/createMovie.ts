'use server';

import { redirect } from 'next/navigation';
import { auth } from '../auth/authConfig';
import { db } from '../db/db';
import { movies_movie } from '../db/schema';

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

  const DEFAULT_PRODUCTION_HOUSE_ID = '33333333-3333-3333-3333-333333333333';
  const prodId = productionHouseId || DEFAULT_PRODUCTION_HOUSE_ID;
  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  await db.insert(movies_movie).values({
    id,
    production_house_id: prodId,
    title,
    display_picture: image ?? 'default',
    is_active: true,
    created_at: now,
    updated_at: now,
  });

  return { success: true, id };
  }
