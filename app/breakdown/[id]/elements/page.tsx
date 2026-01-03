import BreakdownTopbar from "@/components/breakdown/breakdown_topbar";
import ScriptSidebar from "@/components/home/script_sidebar";
import { auth } from "@/lib/auth/authConfig";
import { getMovieById } from "@/lib/movies/getMovieById";
import { getAllScreenplays } from '@/lib/screenplay/screenplay';
import { notFound, redirect } from "next/navigation";
import { getElementsWithScenes, getElementCategories, getScreenplayIdWithBreakdown, getBreakdownByScreenplay } from '@/lib/breakdown/breakdown';
import ElementsTable from '@/components/breakdown/ElementsTable';


export default async function ElementsPage({ params }: { params: Promise<{ id: string }> }) {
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

    const screenplayId = await getScreenplayIdWithBreakdown(id);

    const activeScreenplayId = screenplayId || (Array.isArray(screenplays) && screenplays.length > 0 ? screenplays[0].id : null);

    if (!activeScreenplayId) {
        return (
            <div className="flex min-h-screen bg-gray-50 text-gray-800">
                <ScriptSidebar active='Breakdown' />
                <div className="flex-1 flex flex-col md:ml-[216px]">
                    <BreakdownTopbar name={user.name!} projectName={movie.projectName} pageName="Elements" movieId={movies[0].id} />
                    <div className="p-6 text-sm text-gray-500">No screenplay available. Create or import a screenplay first.</div>
                </div>
            </div>
        );
    }

    // Get breakdown ID to scope elements to this breakdown only
    const breakdowns = await getBreakdownByScreenplay(activeScreenplayId);
    const breakdownId = Array.isArray(breakdowns) && breakdowns.length > 0 ? breakdowns[0].id : undefined;
    
    const elements = await getElementsWithScenes(activeScreenplayId, breakdownId);
    const categories = await getElementCategories();

    return (
        <div className="flex min-h-screen bg-gray-50 text-gray-800">
            <ScriptSidebar active='Breakdown' movieId={movie.id}/>
            <div className="flex-1 flex flex-col md:ml-[216px]">
                <BreakdownTopbar name={user.name!} projectName={movie.projectName} pageName="Elements" movieId={movies[0].id} />
                <div className="flex-1 overflow-hidden">
                    <ElementsTable 
                        elements={elements} 
                        categories={categories} 
                        movieId={id} 
                        screenplayId={activeScreenplayId} 
                    />
                </div>
            </div>
        </div>
    );
}