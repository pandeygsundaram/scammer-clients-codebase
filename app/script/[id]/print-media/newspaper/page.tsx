import { auth } from '@/lib/auth/authConfig';
import { redirect } from 'next/navigation';
import { getMovies } from '@/lib/movies/getMovies';
import NewspaperPageClient from './NewspaperPageClient';

export default async function NewspaperPage({ 
  params 
}: { 
  params: Promise<{ id: string }> 
}) {
  const session = await auth();
  
  if (!session?.user) {
    redirect('/auth/login');
  }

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
    <NewspaperPageClient
      movieId={movieId}
      movieName={movieName}
      userName={session.user.name || undefined}
      userEmail={session.user.email || undefined}
    />
  );
}