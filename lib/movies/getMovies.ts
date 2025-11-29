'use server';

import { redirect } from 'next/navigation';
import { db } from '../db/db';
import { movies_movie, production_house } from '../db/schema';
import { eq, desc } from 'drizzle-orm';
import { auth } from '../auth/authConfig';
import type { MovieQueryResult } from '@/types/screenplay';

export async function getMovies(productionHouseId?: string): Promise<MovieQueryResult[]> {
  const session = await auth();
  const user = session?.user;

  if (!user) {
    redirect('/auth/login'); 
  }

  // Use default production house ID if not provided
  const PROD_ID = productionHouseId || '33333333-3333-3333-3333-333333333333';

  const movies = await db
    .select({
      image: movies_movie.display_picture,
      projectName: movies_movie.title,
      id: movies_movie.id,
      productionHouseId: movies_movie.production_house_id,
      productionHouseName: production_house.name,
      created: movies_movie.created_at,
    })
    .from(movies_movie)
    .leftJoin(
      production_house,
      eq(movies_movie.production_house_id, production_house.id)
    )
    .where(eq(movies_movie.production_house_id, PROD_ID as string))
    .orderBy(desc(movies_movie.created_at));

  return movies;
}
