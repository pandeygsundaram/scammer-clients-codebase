import ScriptSidebar from "@/components/layout/sidebars/ProducerSidebar";
import ScriptTopbar from "@/components/home/script_topbar";
import { ScreenplayEditor } from "@/components/scriptwriting/ScreenplayEditor";
import { auth } from "@/lib/auth/authConfig";
import { getMovieById } from "@/lib/movies/getMovieById";
import { getScreenplayById } from "@/lib/screenplay/screenplay";
import { notFound } from "next/navigation";
import SidebarLayoutWrapper from "@/components/layout/sidebars/SidebarLayoutWrapper";

export default async function ScriptWritePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  const user = session!.user;
  const { id } = await params;

  const sp = await getScreenplayById(id);
  if (!sp) return notFound();

  const movies = await getMovieById(sp.movie_id);
  const movie = Array.isArray(movies) ? movies[0] : movies;
  if (!movie) return notFound();

  return (
    <SidebarLayoutWrapper>
      <ScriptSidebar active="Script Writing" />
      <div className="flex-1 flex flex-col transition-all duration-300">
        <ScriptTopbar
          name={user.name!}
          projectName={movie.projectName}
          pageName="Screenwrite"
          movieId={movies[0].id}
        />
        <ScreenplayEditor screenplayId={id} screenName={sp.title} />
      </div>
    </SidebarLayoutWrapper>
  );
}
