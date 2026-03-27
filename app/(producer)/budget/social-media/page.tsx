export const dynamic = 'force-dynamic';

// app/(producer)/budget/social-media/page.tsx

import { auth } from '@/lib/auth/authConfig';
import { redirect } from 'next/navigation';
import { getMovies } from '@/lib/movies/getMovies';
import SocialMediaPageClient from './SocialMediaPageClient';

export default async function SocialMediaPage() {
  const session = await auth();
  const user = session?.user;

  if (!user) {
    redirect('/auth/login');
  }

  // No movieId in the URL — get the first/active movie from the store
  // or pass a placeholder; SocialMediaPageClient reads movieId from Redux anyway
  let movieName = 'Project';
  let movieId = '';
  try {
    const movies = await getMovies();
    if (movies?.length > 0) {
      movieId   = movies[0].id          || '';
      movieName = movies[0].projectName || 'Project';
    }
  } catch (error) {
    console.error('Error fetching movie:', error);
  }

  return (
    <SocialMediaPageClient
      movieId={movieId}
      movieName={movieName}
      userName={user.name   ? String(user.name)  : undefined}
      userEmail={user.email ? String(user.email) : undefined}
    />
  );
}