import BreakdownTopbar from "@/components/breakdown/breakdown_topbar";
import ScriptSidebar from "@/components/home/script_sidebar";
import { auth } from "@/lib/auth/authConfig";
import { getMovieById } from "@/lib/movies/getMovieById";
import { getAllScreenplays } from '@/lib/screenplay/screenplay';
import { notFound, redirect } from "next/navigation";
import BreakdownTable from '@/components/breakdown/BreakdownTable';
import { getBreakdownByScreenplay, getScreenplayIdWithBreakdown } from '@/lib/breakdown/breakdown';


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

    let breakdownRows: Array<{ id: string; scene_number: number; scene_label?: string | null; description?: string | null }> = [];
    const spWithBreakdown = await getScreenplayIdWithBreakdown(id);
    if (spWithBreakdown) {
        breakdownRows = await getBreakdownByScreenplay(spWithBreakdown);
    } else if (Array.isArray(screenplays) && screenplays.length > 0) {
        const spId = screenplays[0].id;
        breakdownRows = await getBreakdownByScreenplay(spId);
    }

    

    return (
        <div className="flex min-h-screen bg-gray-50 text-gray-800">
            <ScriptSidebar active='Breakdown' movieId={movie.id}/>

        <div className="flex-1 flex flex-col md:ml-[216px]">
                <BreakdownTopbar name={user.name!} projectName={movie.projectName} pageName="Breakdown" movieId={movies[0].id} />
                {Array.isArray(screenplays) && screenplays.length > 0 ? (
                    <BreakdownTable rows={breakdownRows} movieId={id} />
                ) : (
                    <div className="p-6 text-sm text-gray-500">No screenplay available to create a breakdown. Use the Breakdown intro to create or import a screenplay.</div>
                )}
                
            </div>
        </div>
    );



}