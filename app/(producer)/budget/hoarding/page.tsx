export const dynamic = 'force-dynamic';

// app/script/[id]/hoarding/page.tsx

import { auth } from '@/lib/auth/authConfig';
import { redirect } from 'next/navigation';
import { getMovies } from '@/lib/movies/getMovies';
import HoardingPageClient from './HoardingPageClient';

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function HoardingPage({ params }: PageProps) {
  const { id } = await params;

  const session = await auth();
  const user = session?.user;

  if (!user) {
    redirect('/auth/login');
  }

  // Fetch the specific movie to get its name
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

  return (
    <HoardingPageClient
      movieId={String(id)}
      movieName={String(movieName)}
      userName={user.name ? String(user.name) : undefined}
      userEmail={user.email ? String(user.email) : undefined}
    />
  );
}