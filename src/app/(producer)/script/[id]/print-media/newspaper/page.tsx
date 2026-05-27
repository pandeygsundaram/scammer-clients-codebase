import { auth } from '@/lib/auth/authConfig';
import { redirect } from 'next/navigation';
import { getMovies } from '@/lib/movies/getMovies';
import NewspaperPageClient from './NewspaperPageClient';
import serverApiClient from '@/lib/server-api-client';

// Fetch user profile from Django API
async function getUserProfile() {
  try {
    const data: any = await serverApiClient.get('/users/profile/');
    return data;
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return null;
  }
}

export default async function NewspaperPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id: movieId } = await params;

  const session = await auth();
  if (!session) redirect('/auth/login');

  // Fetch the specific movie to get its name
  const movieName = 'Project';
  try {
    await getMovies();
  } catch (error) {
    // Re-throw Next.js redirect errors so they are handled correctly
    if (error instanceof Error && (error as any).digest?.startsWith('NEXT_REDIRECT')) {
      throw error;
    }
    console.error("Error fetching movie:", error);
  }

  // Fetch user profile
  const userProfile = await getUserProfile();

  // Extract user data
  const userName = userProfile?.name || userProfile?.username || 'User';
  const userEmail = userProfile?.email || userProfile?.mobile_number || 'user@example.com';

  return (
    <NewspaperPageClient
      movieId={movieId}
      movieName={movieName}
      userName={userName}
      userEmail={userEmail}
    />
  );
}
