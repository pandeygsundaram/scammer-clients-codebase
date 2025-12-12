import { auth } from '@/lib/auth/authConfig';
import { redirect } from 'next/navigation';

import DashboardCards from '@/components/home/dashboardcards';
import MySchedules from '@/components/home/myschedules';
import RecentActivity from '@/components/home/recentactivity';
import RecentProjects from '@/components/home/recentprojects';
import Sidebar from '@/components/home/sidebar';
import Topbar from '@/components/home/topbar';
import ProjectList from "@/components/home/projectlist";
import SettingsForm from '@/components/settings/SettingsForm';
import ViewMovies from '@/components/movies/ViewMovies';
import { getMovies } from '@/lib/movies/getMovies';
import type { ExtendedSession, MovieQueryResult } from '@/types/screenplay';


export default async function SettingsPage() {
  const session = await auth() as ExtendedSession | null;
  const user = session?.user;

  if (!user) {
    redirect('/auth/login');
  }

  // Fetch movies using centralized server action
  let movies: MovieQueryResult[] = [];
  try {
    movies = await getMovies();
  } catch (e) {
    console.error('Failed to fetch movies:', e);
  }

  // Map to component format
  const displayMovies = movies.map((m) => ({
    id: String(m.id),
    title: m.projectName ?? 'Untitled',
    production_house: m.productionHouseId ?? undefined,
    display_picture: m.image ?? undefined,
    created_at: m.created ?? undefined,
    productionHouseName: m.productionHouseName ?? undefined,
  }));

  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-800">
      <Sidebar active='Movies' />

      <div className="flex-1 flex flex-col md:ml-64">
         <Topbar name={user.name!} />

        <main className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <ViewMovies movies={displayMovies} />
        </main>
      </div>
    </div>
  );
}