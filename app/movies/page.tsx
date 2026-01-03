import { auth } from '@/lib/auth/authConfig';
import { redirect } from 'next/navigation';
import Sidebar from '@/components/home/sidebar';
import Topbar from '@/components/home/topbar';
import ViewMovies from '@/components/movies/ViewMovies';
import Image from 'next/image';
import Link from 'next/link';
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

      <div className="flex-1 flex flex-col md:ml-[216px]">
         <Topbar name={user.name!} />

        <main className="flex-1 p-6">
          {displayMovies.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 text-center mt-[4%] min-h-[60vh]">
              <Image src="/movies.svg" alt="Movies" width={220} height={220} className="mb-6" />
              <p className="px-10 max-w-2xl">
                Kickstart your filmmaking journey by crafting storyboards, breaking down scenes, and planning your budget.
                Seamlessly schedule tasks for your crew and bring your vision to life.
              </p>
              <Link
                href="/movies/create"
                className="bg-[#4880FF] text-white py-2 rounded-xl mt-4 hover:bg-[#3f72ea] transition w-[160px] px-6 inline-block"
              >
                Get Started
              </Link>
              <span className="text-sm font-thin mt-4">Please subscribe to one of our available plans.</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <ViewMovies movies={displayMovies} />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}