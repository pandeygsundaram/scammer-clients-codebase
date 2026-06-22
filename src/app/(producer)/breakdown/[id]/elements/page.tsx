import { auth } from "@/lib/auth/authConfig";
import { getMovieById } from "@/lib/movies/getMovieById";
import { getAllScreenplays } from "@/lib/screenplay/screenplay";
import { notFound, redirect } from "next/navigation";
import {
  getElementsWithScenes,
  getElementCategories,
  getScreenplayIdWithBreakdown,
  getBreakdownByScreenplay,
  getElementCastList,
} from "@/lib/breakdown/breakdown";
import ElementsTable from "@/components/breakdown/ElementsTable";
import { BreakdownTopbarSlot } from "../BreakdownTopbarSlot";

export default async function ElementsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session) redirect("/auth/login");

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
        <BreakdownTopbarSlot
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

  const breakdowns = await getBreakdownByScreenplay(activeScreenplayId);
  const breakdownId =
    Array.isArray(breakdowns) && breakdowns.length > 0
      ? (breakdowns[0] as { id: string }).id
      : undefined;

  const elements = await getElementsWithScenes(activeScreenplayId, breakdownId);
  const categories = await getElementCategories(activeScreenplayId ?? undefined);
  const castMembers = await getElementCastList(activeScreenplayId);

  return (
    <>
      <BreakdownTopbarSlot
        projectName={movie.projectName}
        pageName="Elements"
        movieId={movies[0].id}
      />
      <div className="flex-1 overflow-hidden">
        <ElementsTable
          elements={elements as any[]}
          categories={categories as any[]}
          movieId={id}
          screenplayId={activeScreenplayId}
          castMembers={castMembers}
        />
      </div>
    </>
  );
}