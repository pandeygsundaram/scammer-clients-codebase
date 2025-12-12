"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { IoAdd, IoSwapVertical } from "react-icons/io5";

import { deleteMovieProject } from "@/lib/movies/deleteMovie";
import { editMovieProject } from "@/lib/movies/editMovie";
import Link from "next/link";

type Movie = {
    id: string;
    title: string;
    production_house?: string;
    display_picture?: string;
    created_at?: string;
    productionHouseName?: string;
};

const MOCK: Movie[] = Array.from({ length: 6 }).map((_, i) => ({
    id: String(i + 1),
    title: `Project ${i + 1}`,
    production_house: "Zillul Design Agency",
    display_picture: "/movieplaceholder.jpg",
    created_at: new Date().toISOString().slice(0, 10),
}));

export default function ViewMovies({ movies }: { movies?: Movie[] }) {
    const router = useRouter();
    const [view, setView] = useState<'grid' | 'list'>('grid');
    const [selectedMovies, setSelectedMovies] = useState<Set<string>>(new Set());
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [editData, setEditData] = useState({ title: '', image: '', productionHouseId: '' });
    const data = movies ?? MOCK;

    const handleSelect = (id: string) => {
        const newSelected = new Set(selectedMovies);
        if (newSelected.has(id)) {
            newSelected.delete(id);
        } else {
            newSelected.add(id);
        }
        setSelectedMovies(newSelected);
    };

    const resolveImage = (src?: string) => {
        console.log("Resolving image for src:", src);
        if (!src) return '/movieplaceholder.jpg';
        // Treat explicit 'default' placeholder value as missing
        if (src === 'default') return '/movieplaceholder.jpg';
        try {
            // If src is an absolute URL and its filename is 'default' (possibly with querystring), treat as missing
            if (src.startsWith('http://') || src.startsWith('https://')) {
                try {
                    const u = new URL(src);
                    if (u.pathname && u.pathname.split('/').pop() === 'default') return '/movieplaceholder.jpg';
                } catch (e) {
                    // ignore parse errors
                }
            }
        } catch (e) {
            // ignore
        }
        try {
            // allow absolute URLs and root-relative paths
            if (src.startsWith('/') || src.startsWith('http://') || src.startsWith('https://')) return src;
        } catch (e) {
            // ignore
        }
        return '/movieplaceholder.jpg';
    };

    const formatTimeAgo = (iso?: string) => {
        if (!iso) return 'unknown';
        const then = new Date(iso).getTime();
        if (Number.isNaN(then)) return iso;
        const now = Date.now();
        const s = Math.floor((now - then) / 1000);
        if (s < 60) return 'just now';
        if (s < 3600) return `${Math.floor(s / 60)}m ago`;
        if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
        if (s < 2592000) return `${Math.floor(s / 86400)}d ago`;
        if (s < 31536000) return `${Math.floor(s / 2592000)}mo ago`;
        return `${Math.floor(s / 31536000)}y ago`;
    };

    const formatDateTime = (iso?: string) => {
        if (!iso) return 'unknown';
        const d = new Date(iso);
        if (Number.isNaN(d.getTime())) return iso;
        return d.toLocaleString(undefined, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <div className="col-span-1 lg:col-span-3">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                    {/* <input
                        type="text"
                        placeholder="Search"
                        className="border rounded-lg px-3 py-2 w-64 bg-white"
                    /> */}
                    <span className="text-lg font-semibold">All Movies</span>
                </div>

                <div className="flex items-center gap-3">

                    {/* New Project button (use existing styling, but align horizontally) */}
                    <button
                        onClick={() => router.push('/movies/create')}
                        className="bg-blue-500 text-white px-4 py-0.5 rounded-xl flex items-center gap-2 hover:bg-blue-400 cursor-pointer trainsition-all duration-200"
                    >
                        <span className="font-semibold text-sm">New Project</span>
                        <div className="m-1 bg-[#458df9c5] rounded-xl w-10 h-10 flex items-center justify-center text-lg font-bold">
                            <span className="-mt-0.5 text-white ">
                                <IoAdd></IoAdd>
                            </span>
                        </div>

                    </button>
                    {/* combined grid/list toggle pill */}


                    <div className="inline-flex items-center rounded-xl bg-white  shadow-sm overflow-hidden">
                        <button
                            onClick={() => setView(view === 'grid' ? 'list' : 'grid')}
                            className="flex items-center gap-2 cursor-pointer px-3 py-2 sm:px-4 sm:py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
                            title={`Switch to ${view === 'grid' ? 'List' : 'Grid'} view`}
                        >
                            {view === 'grid' ? (
                                <>
                                    {/* List icon */}
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="w-4 h-4 text-gray-600"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeWidth={2}
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M4 6h16M4 12h16M4 18h16"
                                        />
                                    </svg>
                                    <span>List</span>
                                </>
                            ) : (
                                <>
                                    {/* Grid icon */}
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="w-4 h-4 text-gray-600"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeWidth={2}
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M3 3h8v8H3V3zm10 0h8v8h-8V3zM3 13h8v8H3v-8zm10 0h8v8h-8v-8z"
                                        />
                                    </svg>
                                    <span>Grid</span>
                                </>
                            )}
                        </button>
                    </div>


                    {(view === 'list' && selectedMovies.size > 0) ?
                        <div className="flex flex-row bg-white rounded-lg shadow-sm overflow-hidden">
                            <button
                                title="Edit Selected"
                                onClick={() => {
                                    const selectedId = Array.from(selectedMovies)[0];
                                    const movie = data.find(m => m.id === selectedId);
                                    if (movie) {
                                        setEditData({
                                            title: movie.title,
                                            image: movie.display_picture || '',
                                            productionHouseId: movie.production_house || ''
                                        });
                                        setEditModalOpen(true);
                                    }
                                }}
                                className="p-2 m-1 rounded-full bg-white hover:bg-gray-50 cursor-pointer flex items-center justify-center"
                                disabled={selectedMovies.size !== 1}
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className={`w-4 h-4 ${selectedMovies.size === 1 ? 'text-gray-600' : 'text-gray-300'}`}
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeWidth={2}
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M15.232 5.232l3.536 3.536M16.5 3.5l4 4L8 20H4v-4L16.5 3.5z"
                                    />
                                </svg>
                            </button>

                            {/* Separator */}
                            <div className="w-px bg-gray-200 self-stretch" />

                            <button
                                title="Delete Selected"
                                onClick={() => setDeleteModalOpen(true)}
                                className="p-2 m-1 rounded-full bg-white hover:bg-gray-50 text-red-500 cursor-pointer flex items-center justify-center"
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="w-4 h-4"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path
                                        strokeWidth={2}
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M9 7V4a1 1 0 011-1h4a1 1 0 011 1v3"
                                    />
                                </svg>
                            </button>
                        </div> : null
                    }

                </div>
            </div>

            {view === 'grid' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 ">
                    {data.map((m) => (
                        <Link href={`/script/${m.id}`} key={m.id}>
                            <div key={m.id} className="bg-white rounded-2xl shadow p-4 cursor-pointer">
                                <div className="w-full rounded-lg overflow-hidden bg-gray-100 relative pb-[100%]">
                                    <Image src={resolveImage(m.display_picture)} alt={m.title} fill className="object-cover" />
                                </div>
                                <h3 className="mt-3 font-semibold">{m.title}</h3>
                                <div className="text-sm text-gray-500">{m.productionHouseName}</div>
                                <div className="mt-3 flex items-center justify-between text-xs text-gray-400">
                                    <div>
                                        {formatTimeAgo(m.created_at)}{' '}
                                        <span className="text-xs text-gray-300">({formatDateTime(m.created_at)})</span>
                                    </div>
                                    <div className="flex -space-x-2">
                                        <span className="w-6 h-6 rounded-full bg-gray-200 inline-flex items-center justify-center text-xs">A</span>
                                        <span className="w-6 h-6 rounded-full bg-gray-200 inline-flex items-center justify-center text-xs">B</span>
                                    </div>
                                </div>
                            </div></Link>
                    ))}
                </div>
            ) : (
                <div className="bg-white rounded-2xl shadow">
                    <table className="w-full table-fixed">
                        <thead>
                            <tr className="text-left border-b">
                                <th className="px-4 py-3">Image</th>
                                <th className="px-4 py-3">Project Name</th>
                                <th className="px-4 py-3">Creator</th>
                                <th className="px-4 py-3">Designation</th>
                                <th className="px-4 py-3">Created</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.map((m) => (
                                <tr key={m.id} className="border-b hover:bg-gray-50">
                                    <td className="px-4 py-4 w-32 flex flex-row items-center gap-4">
                                        <input
                                            type="checkbox"
                                            checked={selectedMovies.has(m.id)}
                                            onChange={() => handleSelect(m.id)}
                                            className="cursor-pointer"
                                        />
                                        <div className="h-20 w-28 rounded overflow-hidden bg-gray-100">
                                            <Image src={resolveImage(m.display_picture)} alt={m.title} width={112} height={80} className="object-cover w-full h-full" />
                                        </div>
                                    </td>
                                    <td className="px-4 py-4">{m.title}</td>
                                    <td className="px-4 py-4">{m.productionHouseName}</td>
                                    <td className="px-4 py-4">Production House</td>
                                    <td className="px-4 py-4">
                                        {/* {formatTimeAgo(m.created_at)}{' '} */}
                                        <span className="text-xs">{formatDateTime(m.created_at)}</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <div className="absolute inset-0 bg-black/40" onClick={() => setDeleteModalOpen(false)} />

                    <div className="relative bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl">
                        <h2 className="text-lg font-semibold flex items-center gap-3">
                            <span className="inline-block w-1 h-6 bg-red-500 rounded" />
                            Delete Projects
                        </h2>

                        <p className="mt-4 text-gray-600">
                            Are you sure you want to delete {selectedMovies.size} selected project{selectedMovies.size !== 1 ? 's' : ''}? This action cannot be undone.
                        </p>

                        <div className="mt-6 flex gap-3">
                            <button
                                onClick={() => setDeleteModalOpen(false)}
                                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={async () => {
                                    try {
                                        for (const id of selectedMovies) {
                                            await deleteMovieProject(id);
                                        }
                                        setDeleteModalOpen(false);
                                        setSelectedMovies(new Set());
                                        router.refresh();
                                    } catch (error) {
                                        console.error('Failed to delete:', error);
                                        // You might want to show an error message to the user here
                                    }
                                }}
                                className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 cursor-pointer"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Modal */}
            {editModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <div className="absolute inset-0 bg-black/40" onClick={() => setEditModalOpen(false)} />

                    <div className="relative bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl">
                        <h2 className="text-lg font-semibold flex items-center gap-3">
                            <span className="inline-block w-1 h-6 bg-blue-500 rounded" />
                            Edit Project
                        </h2>

                        <div className="mt-4 space-y-4">
                            <div>
                                <label className="block text-sm text-gray-700">Project name</label>
                                <input
                                    value={editData.title}
                                    onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                                    placeholder="Project name"
                                    className="mt-2 w-full px-4 py-3 rounded-xl border border-gray-300 placeholder:text-gray-300 outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm text-gray-700">Image URL</label>
                                <input
                                    value={editData.image}
                                    onChange={(e) => setEditData({ ...editData, image: e.target.value })}
                                    placeholder="Image URL"
                                    className="mt-2 w-full px-4 py-3 rounded-xl border border-gray-300 placeholder:text-gray-300 outline-none"
                                />
                            </div>
                        </div>

                        <div className="mt-6 flex gap-3">
                            <button
                                onClick={() => setEditModalOpen(false)}
                                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={async () => {
                                    try {
                                        const id = Array.from(selectedMovies)[0];
                                        await editMovieProject({
                                            id,
                                            title: editData.title,
                                            poster_url: editData.image,
                                            productionHouseId: editData.productionHouseId
                                        });
                                        setEditModalOpen(false);
                                        setSelectedMovies(new Set());
                                        router.refresh();
                                    } catch (error) {
                                        console.error('Failed to edit:', error);
                                    }
                                }}
                                className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 cursor-pointer"
                            >
                                Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
