// lib/movies/getMovies.ts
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

  const sessionObj = session as unknown as Record<string, unknown>;
  const token = sessionObj?.accessToken;
  if (typeof token !== 'string') throw new Error('No access token');

  const userObj = user as unknown as Record<string, unknown>;
  const prodId = productionHouseId || (userObj.id as string);
  const movies = await getMoviesFromDjango(prodId, token);

  // Normalize Django response to expected format
  return (movies as unknown[]).map((movie: unknown) => {
    if (typeof movie !== 'object' || movie === null) {
      throw new Error('Invalid movie data received');
    }
    
    const movieObj = movie as Record<string, unknown>;
    const imageUrl = (movieObj.posterUrl || movieObj.image || '') as string;
    const isDefaultUrl = imageUrl && /\/default($|\?)/.test(imageUrl);
    const image = !imageUrl || imageUrl === 'default' || isDefaultUrl 
      ? '/movieplaceholder.jpg' 
      : imageUrl;
    // console.log('Fetched movie:', movie);
    return {
      id: movieObj.id as string,
      projectName: (movieObj.projectName || movieObj.title) as string,
      image,
      productionHouseId: movieObj.productionHouseId as string,
      productionHouseName: (movieObj.productionHouseName || '') as string,
      created: movieObj.created as string,
    };
  });
}