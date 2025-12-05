import ScriptSidebar from "@/components/home/script_sidebar";
import ScriptTopbar from "@/components/home/script_topbar";
import Sidebar from "@/components/home/sidebar";
import Topbar from "@/components/home/topbar";
import ViewMovies from "@/components/movies/ViewMovies";
import ScriptIntro from "@/components/scriptwriting/ScriptIntro";
import { EditorShell } from "@/components/scriptwriting/EditorShell";
import { ScreenplayEditor } from "@/components/scriptwriting/ScreenplayEditor";
import { auth } from "@/lib/auth/authConfig";
import { getMovieById } from "@/lib/movies/getMovieById";
import { getScreenplayById } from '@/lib/screenplay/screenplay';
import { notFound, redirect } from "next/navigation";


export default async function ScriptWritePage({ params }: { params: Promise<{ id: string }> }) {
    const session = await auth();
    const user = session?.user;

    if (!user) {
        redirect('/auth/login');
    }
    const { id } = await params; // this id is now the screenplay id

    // Load the screenplay (access checks are done inside the server action)
    const sp = await getScreenplayById(id);
    if (!sp) return notFound();

    // Load the movie for display/context
    const movies = await getMovieById(sp.movie_id);
    const movie = Array.isArray(movies) ? movies[0] : movies;
    if (!movie) return notFound();

    return (
        <div className="flex min-h-screen bg-gray-50 text-gray-800">
                <ScriptSidebar active='Script Writing' />

                <div className="flex-1 flex flex-col ml-64">
                    <ScriptTopbar name={user.name!} projectName={movie.projectName} pageName="Screenwrite" movieId={movies[0].id} />
                    <ScreenplayEditor screenplayId={id} screenName={sp.title}/>
                </div>
            </div>
    );



}