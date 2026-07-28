import { ScreenplayEditor } from "@/components/scriptwriting/ScreenplayEditor";
import { auth } from "@/lib/auth/authConfig";
import { getMovieById } from "@/lib/movies/getMovieById";
import { getScreenplayById } from "@/lib/screenplay/screenplay";
import { notFound, redirect } from "next/navigation";
import { ScriptTopbarSlot } from "../ScriptTopbarSlot";
import { EnsureSelectedMovie } from "@/features/movies/components/EnsureSelectedMovie";

export default async function ScriptWritePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session) redirect("/auth/login");
  const { id } = await params;

  const sp = await getScreenplayById(id);
  if (!sp) return notFound();

  const movies = await getMovieById(sp.movie_id);
  const movie = Array.isArray(movies) ? movies[0] : movies;
  if (!movie) return notFound();

  return (
    <>
      <EnsureSelectedMovie movieId={movies[0].id} />
      <ScriptTopbarSlot
        projectName={movie.projectName}
        pageName="Screenwrite"
        movieId={movies[0].id}
        scriptId={id}
      />
      <ScreenplayEditor screenplayId={id} screenName={sp.title} />
    </>
  );
}
