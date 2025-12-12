<<<<<<< HEAD
import ScriptSidebar from "@/components/home/script_sidebar";
import ScriptTopbar from "@/components/home/script_topbar";
import Sidebar from "@/components/home/sidebar";
import Topbar from "@/components/home/topbar";
import ViewMovies from "@/components/movies/ViewMovies";
import ScriptIntro from "@/components/scriptwriting/ScriptIntro";
import { auth } from "@/lib/auth/authConfig";
import { getMovieById } from "@/lib/movies/getMovieById";
import { getAllScreenplays } from '@/lib/screenplay/screenplay';
import Link from 'next/link';
import { notFound, redirect } from "next/navigation";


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
    const screenplays = await getAllScreenplays({ movieId: id });

    // If we have screenplays, redirect to the most recently-updated one
    if (screenplays && screenplays.length > 0) {
        // assume server returns screenplays ordered by updated_at desc; fall back to finding the latest
        const latest = Array.isArray(screenplays) ? screenplays[0] : screenplays;
        const latestId = latest.id;
        if (latestId) {
            redirect(`/script/${latestId}/write`);
        }
    }

    return (
        <div className="flex min-h-screen bg-gray-50 text-gray-800">
            <ScriptSidebar active='Script Writing' />

        <div className="flex-1 flex flex-col md:ml-64">
                <ScriptTopbar name={user.name!} projectName={movie.projectName} pageName="Screenwrite" movieId={movies[0].id} />
                <ScriptIntro movieId={id} />

                {screenplays && screenplays.length > 0 ? (
                    <div className="w-full mx-auto mt-6 p-8 sm:px-6 lg:px-8">
                        <div className="bg-white shadow sm:rounded-lg p-4">
                            <div className="px-4 py-2 border-b border-gray-100">
                                <h3 className="text-lg font-medium text-gray-900">Screenplays for {movie.projectName}</h3>
                                <p className="text-sm text-gray-500">Click a screenplay to open the editor.</p>
                            </div>
                            <div className="p-4">
                                {/* Header row (title+version left, timestamp right) */}
                                <div className="px-3 py-2 text-xs text-gray-500 uppercase tracking-wider">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className="font-medium">Title</div>
                                            <div className="font-medium">Version</div>
                                        </div>
                                        <div className="font-medium">Updated</div>
                                    </div>
                                </div>

                                <ul className="divide-y divide-gray-100 mt-2">
                                    {screenplays.map((sp: any) => (
                                        <li key={sp.id} className="hover:bg-gray-50">
                                            <Link href={`/script/${sp.id}/write`} className="block w-full px-3 py-3">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-4">
                                                        <div className="text-sm text-gray-900">{sp.title}</div>
                                                        <div className="text-sm text-gray-700">v{sp.version ?? 1}</div>
                                                    </div>
                                                    <div className="text-sm text-gray-500">{new Date(sp.updated_at).toLocaleString()}</div>
                                                </div>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                        <br /><br /><br />
                    </div>
                ) : null}
            </div>
        </div>
    );



=======
import ScriptSidebar from "@/components/home/script_sidebar";
import ScriptTopbar from "@/components/home/script_topbar";
import Sidebar from "@/components/home/sidebar";
import Topbar from "@/components/home/topbar";
import ViewMovies from "@/components/movies/ViewMovies";
import ScriptIntro from "@/components/scriptwriting/ScriptIntro";
import { auth } from "@/lib/auth/authConfig";
import { getMovieById } from "@/lib/movies/getMovieById";
import { getAllScreenplays } from '@/lib/screenplay/screenplay';
import Link from 'next/link';
import type { Screenplay } from '@/types/screenplay';
import { notFound, redirect } from "next/navigation";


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
    const screenplays = await getAllScreenplays({ movieId: id });

    // If we have screenplays, redirect to the most recently-updated one
    if (screenplays && screenplays.length > 0) {
        // assume server returns screenplays ordered by updated_at desc; fall back to finding the latest
        const latest = Array.isArray(screenplays) ? screenplays[0] : screenplays;
        const latestId = latest.id;
        if (latestId) {
            redirect(`/script/${latestId}/write`);
        }
    }

    

    return (
        <div className="flex min-h-screen bg-gray-50 text-gray-800">
            <ScriptSidebar active='Script Writing' movieId={movies[0].id} />

        <div className="flex-1 flex flex-col md:ml-64">
                <ScriptTopbar name={user.name!} projectName={movie.projectName} pageName="Screenwrite" movieId={movies[0].id} />
                <ScriptIntro movieId={id} />

                {screenplays && screenplays.length > 0 ? (
                    <div className="w-full mx-auto mt-6 p-8 sm:px-6 lg:px-8">
                        <div className="bg-white shadow sm:rounded-lg p-4">
                            <div className="px-4 py-2 border-b border-gray-100">
                                <h3 className="text-lg font-medium text-gray-900">Screenplays for {movie.projectName}</h3>
                                <p className="text-sm text-gray-500">Click a screenplay to open the editor.</p>
                            </div>
                            <div className="p-4">
                                {/* Header row (title+version left, timestamp right) */}
                                <div className="px-3 py-2 text-xs text-gray-500 uppercase tracking-wider">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className="font-medium">Title</div>
                                            <div className="font-medium">Version</div>
                                        </div>
                                        <div className="font-medium">Updated</div>
                                    </div>
                                </div>

                                <ul className="divide-y divide-gray-100 mt-2">
                                    {screenplays.map((sp: Screenplay) => (
                                        <li key={sp.id} className="hover:bg-gray-50">
                                            <Link href={`/script/${sp.id}/write`} className="block w-full px-3 py-3">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-4">
                                                        <div className="text-sm text-gray-900">{sp.title}</div>
                                                        <div className="text-sm text-gray-700">v{sp.version ?? 1}</div>
                                                    </div>
                                                    <div className="text-sm text-gray-500">{new Date(sp.updated_at).toLocaleString()}</div>
                                                </div>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                        <br /><br /><br />
                    </div>
                ) : null}
            </div>
        </div>
    );



>>>>>>> origin/django-version
}