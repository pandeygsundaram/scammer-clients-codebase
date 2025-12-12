'use server';

import { redirect } from 'next/navigation';
import { auth } from '../auth/authConfig';
import { getMovies as getMoviesFromDjango } from './moviesServer';
import type { MovieQueryResult } from '@/types/screenplay';

export async function getMovies(productionHouseId?: string): Promise<MovieQueryResult[]> {
  const session = await auth();
  const user = session?.user;

  if (!user) {
    redirect('/auth/login'); 
  }

  const token = (session as any)?.accessToken;
  if (!token) throw new Error('No access token');

  const prodId = productionHouseId || (user as any).id;
  const movies = await getMoviesFromDjango(prodId, token);

  // Normalize Django response to expected format
  return movies.map((movie: any) => {
    const imageUrl = movie.posterUrl || movie.image || '';
    const isDefaultUrl = imageUrl && /\/default($|\?)/.test(imageUrl);
    const image = !imageUrl || imageUrl === 'default' || isDefaultUrl 
      ? '/movieplaceholder.jpg' 
      : imageUrl;
    // console.log('Fetched movie:', movie);
    return {
      id: movie.id,
      projectName: movie.projectName || movie.title,
      image,
      productionHouseId: movie.productionHouseId,
      productionHouseName: movie.productionHouseName || '',
      created: movie.created,
    };
  });
}
