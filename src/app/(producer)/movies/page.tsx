import { auth } from "@/lib/auth/authConfig";
import ViewMovies from "@/features/movies/components/ViewMovies";
import { getMovies } from "@/lib/movies/getMovies";
import type { ExtendedSession, MovieQueryResult } from "@/types/screenplay";
import ProjectsIntro from "@/features/movies/components/ProjectsIntro";
import { DefaultTopbarRegistrar } from "@/components/home/DefaultTopbarRegistrar";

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
    <>
      <DefaultTopbarRegistrar />
      {displayMovies?.length > 0 ? (
        <main className="flex-1 p-6 overflow-y-auto">
          <ViewMovies movies={displayMovies} />
        </main>
      ) : (
        <ProjectsIntro />
      )}
    </>
  );
}
