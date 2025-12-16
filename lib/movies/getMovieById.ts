// lib/movies/getMovieById.ts
'use server';

import { redirect } from 'next/navigation';
import { auth } from '../auth/authConfig';
import { getMovieById as getMovieByIdFromDjango } from './moviesServer';

interface SessionWithToken {
  accessToken?: string;
}

export async function getMovieById(id: string) {
  const session = await auth();
  const user = session?.user;

  if (!user) {
    redirect('/auth/login'); 
  }

  if (!id) throw new Error('Missing movie ID');

  const token = (session as SessionWithToken)?.accessToken;
  if (!token) throw new Error('No access token');

  const movie = await getMovieByIdFromDjango(id, token);
  console.log('Raw movie from Django:', movie);

  // Normalize Django response to expected format
  // Django returns: projectName, posterUrl, productionHouseId, productionHouseName, created
  const imageUrl = movie.posterUrl || movie.image || '';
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
    id: movie.id,
    projectName: movie.projectName,
    image,
    productionHouseId: movie.productionHouseId,
    productionHouseName: movie.productionHouseName,
    created: movie.created,
  }];
}