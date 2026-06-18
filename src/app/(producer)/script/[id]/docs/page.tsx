import { auth } from "@/lib/auth/authConfig";
import { getMovieById } from "@/lib/movies/getMovieById";
import { getScreenplayById } from "@/lib/screenplay/screenplay";
import { notFound, redirect } from "next/navigation";
import { ScriptTopbarSlot } from "../ScriptTopbarSlot";
import { DocsWorkspace } from "@/components/docs/DocsWorkspace";

export default async function ScriptDocsPage({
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
      <ScriptTopbarSlot
        projectName={movie.projectName}
        pageName="Docs"
        movieId={movie.id}
        scriptId={id}
      />
      <DocsWorkspace screenplayId={id} />
    </>
  );
}
