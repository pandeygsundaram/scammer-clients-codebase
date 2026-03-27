  export const dynamic = 'force-dynamic';

  import { getMovies } from '@/lib/movies/getMovies';
  import NewspaperPageClient from './MagazinePageClient';
  import { API_BASE_URL } from '@/lib/api/config';
  import { cookies } from 'next/headers';

  // Fetch user profile from Django API
  async function getUserProfile() {
    try {
      const cookieStore = await cookies();
      const token = cookieStore.get('django_token')?.value;

      if (!token) {
        return null;
      }

      const response = await fetch(`${API_BASE_URL}/api/users/profile/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        cache: 'no-store',
      });

      if (!response.ok) {
        return null;
      }

      const data = await response.json();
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