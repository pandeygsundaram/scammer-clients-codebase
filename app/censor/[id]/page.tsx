import ScriptSidebar from "@/components/home/script_sidebar";
import ScriptTopbar from "@/components/home/script_topbar";
import CensorEditor from '@/components/censor/CensorEditor';
import { upsertCensorScript, getCensorScript, getAllCensorRows, initCensorScriptFromScreenplay, saveCensorBatch } from '@/lib/screenplay/censor_script';
import { auth } from "@/lib/auth/authConfig";
import { getMovieById } from "@/lib/movies/getMovieById";
import { getAllScreenplays } from '@/lib/screenplay/screenplay';
import { notFound, redirect } from "next/navigation";
import type { Screenplay, CensorScriptRow } from '@/types/screenplay';


export default async function ScriptPage({ params }: { params: Promise<{ id: string }> }) {
    const session = await auth();
    const user = session?.user;

    if (!user) {
        redirect('/auth/login');
    }
    const { id } = await params;
    const movies = await getMovieById(id);
    const movie = Array.isArray(movies) ? movies[0] : movies;
    if (!movie) return notFound();

    // fetch screenplays for this movie
    const screenplays = await getAllScreenplays({ movieId: id }) as Screenplay[];

    // If we have screenplays, redirect to the most recently-updated one
    if (!screenplays || screenplays.length == 0) {
        // assume server returns screenplays ordered by updated_at desc; fall back to finding the latest
        redirect(`/movies`);
        
    }

        // choose the most recent screenplay if available
        const selectedScreenplay = (screenplays && screenplays.length) ? screenplays[0] : null;

        // fetch existing censor script rows (row-per-entry model)
    const existingRows = await getAllCensorRows(selectedScreenplay!.id);

        let initialEntries: CensorScriptRow[] = [];
        let didAutoPrefill = false;

        if (existingRows && existingRows.length > 0) {
            initialEntries = existingRows;
        } else {
            // no existing rows -> auto-prefill from screenplay and create rows
            initialEntries = await initCensorScriptFromScreenplay(selectedScreenplay!.id);
            didAutoPrefill = true;
        }

        

        return (
            <div className="flex min-h-screen bg-gray-50 text-gray-800">
                <ScriptSidebar active='Script Writing' />

                <div className="flex-1 flex flex-col md:ml-64">
                    <ScriptTopbar name={user.name!} projectName={movie.projectName} pageName="Censor Script" scriptId={screenplays[0].id} />

                    {/* hidden sync form - submitted programmatically by client-side confirm in the editor */}
                    <form id="sync-from-screenplay-form" action={async (formData: FormData) => {
                        'use server';
                        // perform server-side sync (re-import dialogues)
                        await initCensorScriptFromScreenplay(selectedScreenplay!.id);
                        const url = new URL(`/censor/${id}`, 'http://localhost');
                        url.searchParams.set('synced', '1');
                        return redirect(url.pathname + url.search);
                    }} className="hidden">
                        <input type="hidden" name="confirm" value="1" />
                    </form>

                    {/* main save form: Save button in the editor submits here */}
                    <form action={async (formData: FormData) => {
                        'use server';
                        if (!selectedScreenplay) throw new Error('No screenplay selected');
                        const entriesJson = formData.get('entries');
                        const entries = entriesJson ? JSON.parse(String(entriesJson)) : [];
                        // save batch rows
                        await saveCensorBatch(selectedScreenplay!.id, entries);
                        const url = new URL(`/censor/${id}`, 'http://localhost');
                        url.searchParams.set('saved', '1');
                        return redirect(url.pathname + url.search);
                    }} className="w-full">
                        <CensorEditor
                            initialEntries={initialEntries}
                            screenplayTitle={selectedScreenplay?.title}
                            screenplayMeta={selectedScreenplay?.logline || movie.projectName}
                            didAutoPrefill={didAutoPrefill}
                        />
                    </form>
                </div>
            </div>
        );

}