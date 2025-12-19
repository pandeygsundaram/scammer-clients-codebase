import { auth } from '@/lib/auth/authConfig';
import { redirect } from 'next/navigation';
import { getMovies } from '@/lib/movies/getMovies';
import MagazinePageClient from './MagazinePageClient';

export default async function MagazinePage({ 
  params 
}: { 
  params: Promise<{ id: string }> 
}) {
  const session = await auth();
  
  if (!session?.user) {
    redirect('/auth/login');
  }

  // ✅ Await params before accessing
  const { id: movieId } = await params;

  // Fetch the specific movie to get its name
  let movieName = 'Project';
  try {
    const movies = await getMovies();
    const currentMovie = movies.find(m => m.id === movieId);
    if (currentMovie) {
      movieName = currentMovie.projectName || 'Project';
    }
  } catch (error) {
    console.error('Error fetching movie:', error);
  }

  return (
    <MagazinePageClient
      movieId={movieId}
      movieName={movieName}
      userName={session.user.name || undefined}
      userEmail={session.user.email || undefined}
    />
  );
}