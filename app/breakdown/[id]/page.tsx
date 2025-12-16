import BreakdownTopbar from "@/components/breakdown/breakdown_topbar";
import BreakdownIntro from "@/components/breakdown/BreakdownIntro";
import ScriptSidebar from "@/components/home/script_sidebar";

import { auth } from "@/lib/auth/authConfig";
import { getMovieById } from "@/lib/movies/getMovieById";
import { getAllScreenplays } from '@/lib/screenplay/screenplay';
import { getBreakdownExistsForMovie } from '@/lib/breakdown/breakdown';
import { notFound, redirect } from "next/navigation";


export default async function BreakdownPage({ params }: { params: Promise<{ id: string }> }) {
    const session = await auth();
    const user = session?.user;

    if (!user) {
        redirect('/auth/login');
    }
    const { id } = await params;
    const movies = await getMovieById(id);
    const movie = Array.isArray(movies) ? movies[0] : movies;
    if (!movie) return notFound();

    const screenplays = await getAllScreenplays({ movieId: id });
    const has = await getBreakdownExistsForMovie(id);
    if (has) redirect(`/breakdown/${id}/edit`);

    

    return (
        <div className="flex min-h-screen bg-gray-50 text-gray-800">
            <ScriptSidebar active='Breakdown' movieId={movie.id} />

        <div className="flex-1 flex flex-col md:ml-64">
                <BreakdownTopbar name={user.name!} projectName={movie.projectName} pageName="Screenwrite" movieId={movies[0].id} />
                <BreakdownIntro movieId={id} />
                
            </div>
        </div>
    );



}