import { auth } from "@/lib/auth/authConfig";
import { getMovieById } from "@/lib/movies/getMovieById";
import { getAllScreenplays } from "@/lib/screenplay/screenplay";
import { notFound, redirect } from "next/navigation";
import BreakdownTable from "@/components/breakdown/BreakdownTable";
import {
  getBreakdownByScreenplayV2,
  getScreenplayIdWithBreakdown,
} from "@/lib/breakdown/breakdown";
import { BreakdownTopbarSlot } from "../BreakdownTopbarSlot";

export const dynamic = "force-dynamic";

export default async function BreakdownPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ omitted?: string }>;
}) {
  const session = await auth();
  if (!session) redirect("/auth/login");

  const { id } = await params;
  const { omitted } = await searchParams;
  const movies = await getMovieById(id);
  const movie = Array.isArray(movies) ? movies[0] : movies;
  if (!movie) return notFound();

  const screenplays = await getAllScreenplays({ movieId: id });

  let breakdownRows: any[] = [];
  let savedColumns: string[] = [];
  let hasColumnPreference = false;

  const omittedParam = omitted === 'true' ? true : omitted === 'false' ? false : undefined;
  const omittedFilter = omitted === 'true' ? 'omitted' : omitted === 'false' ? 'active' : 'all';

  const spWithBreakdown = await getScreenplayIdWithBreakdown(id);
  const spId = spWithBreakdown ?? (Array.isArray(screenplays) && screenplays.length > 0 ? screenplays[0].id : null);

  if (spId) {
    const v2 = await getBreakdownByScreenplayV2(spId, omittedParam);
    breakdownRows = v2.results;
    savedColumns = v2.columns;
    hasColumnPreference = v2.hasColumnPreference;
  }

  return (
    <>
      <BreakdownTopbarSlot
        projectName={movie.projectName}
        pageName="Breakdown"
        movieId={movies[0].id}
      />
      {Array.isArray(screenplays) && screenplays.length > 0 ? (
        <BreakdownTable rows={breakdownRows} movieId={id} omittedFilter={omittedFilter} savedColumns={savedColumns} hasColumnPreference={hasColumnPreference} />
      ) : (
        <div className="p-6 text-sm text-gray-500">
          No screenplay available to create a breakdown. Use the Breakdown intro
          to create or import a screenplay.
        </div>
      )}
    </>
  );
}
