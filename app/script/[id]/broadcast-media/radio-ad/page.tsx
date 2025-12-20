// app/script/[id]/broadcast-media/radio-ad/page.tsx

import { auth } from '@/lib/auth/authConfig';
import { redirect } from 'next/navigation';
import { getMovies } from '@/lib/movies/getMovies';
import RadioPageClient from './RadioPageClient';

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function RadioPage({ params }: PageProps) {
  const { id } = await params;

  const session = await auth();
  const user = session?.user;

  if (!user) {
    redirect('/auth/login');
  }

  // ✅ Fetch the specific movie to get its name
  let movieName = 'Project';
  try {
    const movies = await getMovies();
    const currentMovie = movies.find(m => m.id === id);
    if (currentMovie) {
      movieName = currentMovie.projectName || 'Project';
    }
  } catch (error) {
    console.error('Error fetching movie:', error);
  }

  console.log('🔍 SERVER PAGE - Passing to RadioPageClient:', {
    movieId: id,
    movieIdType: typeof id,
    movieName,
    movieNameType: typeof movieName,
    userName: user.name,
    userNameType: typeof user.name,
  });

  // ✅ CRITICAL: Your code shows movieId={id} but it should be movieId={String(id)}
  return (
    <RadioPageClient
      movieId={String(id)}  // ✅ MUST convert to string
      movieName={String(movieName)}  // ✅ MUST convert to string
      userName={user.name ? String(user.name) : undefined}
      userEmail={user.email ? String(user.email) : undefined}
    />
  );
}