import BreakdownIntro from "@/components/breakdown/BreakdownIntro";
import { auth } from "@/lib/auth/authConfig";
import { getMovieById } from "@/lib/movies/getMovieById";
import { getBreakdownExistsForMovie } from "@/lib/breakdown/breakdown";
import { notFound, redirect } from "next/navigation";
import { BreakdownTopbarSlot } from "./BreakdownTopbarSlot";

export default async function BreakdownPage({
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

  const has = await getBreakdownExistsForMovie(id);
  if (has) redirect(`/breakdown/${id}/edit`); // ✅ business logic redirect, not auth

  return (
    <>
      <BreakdownTopbarSlot
        projectName={movie.projectName}
        pageName="Breakdown"
        movieId={movies[0].id}
      />
      <BreakdownIntro movieId={id} />
    </>
  );
}