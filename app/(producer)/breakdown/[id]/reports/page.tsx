import BreakdownTopbar from "@/components/breakdown/breakdown_topbar";
import { auth } from "@/lib/auth/authConfig";
import { getMovieById } from "@/lib/movies/getMovieById";
import { getAllScreenplays } from "@/lib/screenplay/screenplay";
import { notFound, redirect } from "next/navigation";
import {
  getElementsWithScenes,
  getElementCategories,
  getScreenplayIdWithBreakdown,
} from "@/lib/breakdown/breakdown";
import ReportsTable from "@/components/breakdown/Reports";

export default async function ElementsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  const user = session?.user;

  if (!user) {
    redirect("/auth/login");
  }
  const { id } = await params;
  const movies = await getMovieById(id);
  const movie = Array.isArray(movies) ? movies[0] : movies;
  if (!movie) return notFound();

  const screenplays = await getAllScreenplays({ movieId: id });

  const screenplayId = await getScreenplayIdWithBreakdown(id);

  const activeScreenplayId =
    screenplayId ||
    (Array.isArray(screenplays) && screenplays.length > 0
      ? screenplays[0].id
      : null);

  if (!activeScreenplayId) {
    return (
      <>
        <BreakdownTopbar
          name={user.name!}
          projectName={movie.projectName}
          pageName="Elements"
          movieId={movies[0].id}
        />
        <div className="p-6 text-sm text-gray-500">
          No screenplay available. Create or import a screenplay first.
        </div>
      </>
    );
  }

  const elements = await getElementsWithScenes(activeScreenplayId);
  const categories = await getElementCategories();

  return (
    <>
      <BreakdownTopbar
        name={user.name!}
        projectName={movie.projectName}
        pageName="Reports"
        movieId={movies[0].id}
      />
      <div className="flex-1 overflow-hidden">
        <ReportsTable
          elements={elements}
          categories={categories}
          movieId={id}
          screenplayId={activeScreenplayId}
        />
      </div>
    </>
  );
}
