// lib/movies/getMovieById.ts
'use server';

import { redirect } from 'next/navigation';
import { auth } from '../auth/authConfig';
import { getMovieById as getMovieByIdFromDjango } from './moviesServer';

export async function getMovieById(id: string) {
  const session = await auth();
  const user = session?.user;

  if (!user) {
    redirect('/auth/login'); 
  }

  if (!id) throw new Error('Missing movie ID');

  const sessionObj = session as unknown as Record<string, unknown>;
  const token = sessionObj?.accessToken;
  if (typeof token !== 'string') throw new Error('No access token');

  const movieData = await getMovieByIdFromDjango(id, token);
  console.log('Raw movie from Django:', movieData);

  // Validate movie data
  if (typeof movieData !== 'object' || movieData === null) {
    throw new Error('Invalid movie data received');
  }

  const movie = movieData as Record<string, unknown>;

  // Normalize Django response to expected format
  // Django returns: projectName, posterUrl, productionHouseId, productionHouseName, created
  const imageUrl = (movie.posterUrl || movie.image || '') as string;
  const isDefaultUrl = imageUrl && /\/default($|\?)/.test(imageUrl);
  const image = !imageUrl || imageUrl === 'default' || isDefaultUrl 
    ? '/movieplaceholder.jpg' 
    : imageUrl;
 
  console.log('Normalized movie response:', {
    id: movie.id,
    projectName: movie.projectName,
    image,
    productionHouseId: movie.productionHouseId,
    productionHouseName: movie.productionHouseName,
    created: movie.created,
  });

  return [{
    id: movie.id as string,
    projectName: movie.projectName as string,
    image,
    productionHouseId: movie.productionHouseId as string,
    productionHouseName: (movie.productionHouseName || '') as string,
    created: movie.created as string,
  }];
}
