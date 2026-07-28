import BreakdownIntro from "@/components/breakdown/BreakdownIntro";
import { auth } from "@/lib/auth/authConfig";
import { getMovieById } from "@/lib/movies/getMovieById";
import { getBreakdownExistsForMovie } from "@/lib/breakdown/breakdown";
import { notFound, redirect } from "next/navigation";
import { BreakdownTopbarSlot } from "./BreakdownTopbarSlot";
import { EnsureSelectedMovie } from "@/features/movies/components/EnsureSelectedMovie";

export default async function BreakdownPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session) redirect("/auth/login");

  const { id } = await params;
  // getMovieById throws on a 404 (deleted / non-existent movie). Treat that as
  // a not-found page instead of crashing the route.
  let movies;
  try {
    movies = await getMovieById(id);
  } catch {
    return notFound();
  }
  const movie = Array.isArray(movies) ? movies[0] : movies;
  if (!movie) return notFound();

  const has = await getBreakdownExistsForMovie(id);
  if (has) redirect(`/breakdown/${id}/edit`); // ✅ business logic redirect, not auth

  return (
    <>
      <EnsureSelectedMovie movieId={movies[0].id} />
      <BreakdownTopbarSlot
        projectName={movie.projectName}
        pageName="Breakdown"
        movieId={movies[0].id}
      />
      <BreakdownIntro movieId={id} />
    </>
  );
}