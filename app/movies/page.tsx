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

  // Fetch movies server-side and pass to the client component
  const rows = await getMovies(user.productionHouseId);
  const movies = (rows || []).map((r: MovieQueryResult) => ({
    id: String(r.id),
    title: r.projectName,
    production_house: r.productionHouseId ?? undefined,
    display_picture: r.image ?? undefined,
    created_at: r.created ?? undefined,
    productionHouseName: r.productionHouseName ?? undefined,
  }));

  // call the getMovies server action here to fetch movies and pass it to ViewMovies component if needed


  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-800">
      <Sidebar active='Movies' />

      <div className="flex-1 flex flex-col md:ml-64">
         <Topbar name={user.name!} />

        <main className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <ViewMovies movies={movies} />
        </main>
      </div>
    </div>
  );



}