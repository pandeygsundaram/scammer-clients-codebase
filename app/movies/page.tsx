export const dynamic = 'force-dynamic';

import { auth } from "@/lib/auth/authConfig";
import Sidebar from "@/components/home/sidebar";
import Topbar from "@/components/home/topbar";
import ViewMovies from "@/components/movies/ViewMovies";
import { getMovies } from "@/lib/movies/getMovies";
import type { ExtendedSession, MovieQueryResult } from "@/types/screenplay";
import ProjectsIntro from "@/components/movies/ProjectsIntro";

export default async function MoviesPage() {
  const session = await auth();
  const user = session?.user;

  if (!user?.name) {
    return <div>Loading...</div>;
  }

  let movies: MovieQueryResult[] = [];
  try {
    movies = await getMovies();
  } catch (e) {
    console.error("Failed to fetch movies:", e);
  }

  const displayMovies =
    movies.map((m) => ({
      id: String(m.id),
      title: m.projectName ?? "Untitled",
      production_house: m.productionHouseId ?? undefined,
      display_picture: m.image ?? undefined,
      created_at: m.created ?? undefined,
      productionHouseName: m.productionHouseName ?? undefined,
      active_movie_plans: m.active_movie_plans,
    })) || [];

  return (
    <div className="flex min-h-screen w-screen bg-gray-50 text-gray-800">
      <Sidebar active="Movies" />
      <div className="flex-1 flex flex-col md:ml-[216px]">
        <Topbar name={user?.name} />
        {displayMovies?.length > 0 ? (
          <main className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
            <ViewMovies movies={displayMovies} />
          </main>
        ) : (
          <ProjectsIntro />
        )}
      </div>
    </div>
  );
}
