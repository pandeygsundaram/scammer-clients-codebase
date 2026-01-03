import ScriptSidebar from "@/components/home/script_sidebar";
import TaggerPageClient from "@/components/breakdown/TaggerPageClient";
import { auth } from "@/lib/auth/authConfig";
import { getMovieById } from "@/lib/movies/getMovieById";
import { getScreenplayById } from '@/lib/screenplay/screenplay';
import { getBreakdownById, getBreakdownsByScreenplayId, getBreakdownLocations, getBreakdownCasts, getScenePreview, getSceneContent, getSceneNote, getElementCategories, getBreakdownTags } from '@/lib/breakdown/breakdown';
import { notFound, redirect } from "next/navigation";
import BreakdownTopbar from "@/components/breakdown/breakdown_topbar";


export default async function ScriptTagPage({ params }: { params: Promise<{ id: string }> }) {
    const session = await auth();
    const user = session?.user;

    if (!user) {
        redirect('/auth/login');
    }
    const { id } = await params; 


    const breakdown = await getBreakdownById(id);
    if (!breakdown) return notFound();
    
    const sp = await getScreenplayById(breakdown.screenplay_id);
    if (!sp) return notFound();

    const movies = await getMovieById(sp.movie_id);
    const movie = Array.isArray(movies) ? movies[0] : movies;
    if (!movie) return notFound();

    const allBreakdowns = await getBreakdownsByScreenplayId(breakdown.screenplay_id);
    const currentIndex = allBreakdowns.findIndex((b: { id: string; }) => b.id === id);
    const prevBreakdown = currentIndex > 0 ? allBreakdowns[currentIndex - 1] : null;
    const nextBreakdown = currentIndex < allBreakdowns.length - 1 ? allBreakdowns[currentIndex + 1] : null;

    const locationMap = await getBreakdownLocations([id]) as Record<string, string>;
    const castMap = await getBreakdownCasts([id]) as Record<string, Array<{ castId: string; castName: string; characterName: string | null }>>;
    const breakdownLocation = locationMap[id] || null;
    let breakdownCasts = castMap[id] || [];

    const scenePreview = await getScenePreview(id);
    const characterOrder = scenePreview.characters || [];

    if (characterOrder.length > 0 && breakdownCasts.length > 0) {
        breakdownCasts = breakdownCasts.sort((a, b) => {
            const aIndex = a.characterName ? characterOrder.indexOf(a.characterName) : -1;
            const bIndex = b.characterName ? characterOrder.indexOf(b.characterName) : -1;
            
            if (aIndex !== -1 && bIndex !== -1) {
                return aIndex - bIndex;
            }
            if (aIndex !== -1) return -1;
            if (bIndex !== -1) return 1;
            return (a.castName || '').localeCompare(b.castName || '');
        });
    }

    // Fetch initial data on server side to avoid loading state
    const [sceneContent, sceneNote, elementCategories, breakdownTagsData] = await Promise.all([
        getSceneContent(id),
        getSceneNote(id),
        getElementCategories(breakdown.screenplay_id),
        getBreakdownTags(id, breakdown.screenplay_id)
    ]);

    return (
        <div className="flex min-h-screen bg-gray-50 text-gray-800">
                <ScriptSidebar active='Breakdown' movieId={movie.id} />

                <div className="flex-1 flex flex-col  md:ml-[216px]">
                    <BreakdownTopbar 
                        name={user.name!} 
                        projectName={movie.projectName} 
                        pageName={'Breakdown'}
                        movieId={movie.id} 
                    />
                    
                    <TaggerPageClient
                        screenplayId={breakdown.screenplay_id}
                        breakdownId={id}
                        currentSceneNumber={breakdown.scene_number}
                        sceneLabel={breakdown.scene_label || 'Untitled Scene'}
                        totalScenes={allBreakdowns.length}
                        currentPage={currentIndex}
                        prevBreakdownId={prevBreakdown?.id}
                        nextBreakdownId={nextBreakdown?.id}
                        location={breakdownLocation}
                        castMembers={breakdownCasts}
                        initialSceneContent={sceneContent}
                        initialSceneNote={sceneNote}
                        initialElementCategories={elementCategories}
                        initialBreakdownTags={breakdownTagsData}
                    />
                </div>
            </div>
    );
}