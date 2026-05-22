// components/movies/ViewMovies.tsx
"use client";

import Image from "next/image";
import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { IoAdd, IoGrid, IoList } from "react-icons/io5";
import { Lock, LockOpen, Pencil, ArrowRight, Search } from "lucide-react";

import { deleteMovieProject } from "@/lib/movies/deleteMovie";
import { editMovieProject } from "@/lib/movies/editMovie";
import apiClient from "@/lib/api-client";
import { useAuditionStore } from "@/store/useAuditionStore";
import { producerPlansAPI } from "@/lib/api/produderPlan";

type Movie = {
  id: string;
  title: string;
  production_house?: string;
  display_picture?: string;
  created_at?: string;
  productionHouseName?: string;
  active_movie_plans?: boolean;
};

const MOCK: Movie[] = Array.from({ length: 6 }).map((_, i) => ({
  id: String(i + 1),
  title: `Project ${i + 1}`,
  production_house: "Zillul Design Agency",
  display_picture: "/movieplaceholder.jpg",
  created_at: "2026-03-25T11:41:00Z",
}));

export default function ViewMovies({ movies }: { movies?: Movie[] }) {
  const router = useRouter();
  const [view, setView] = useState<"grid" | "list">("grid");
  const [selectedMovies, setSelectedMovies] = useState<Set<string>>(new Set());
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editData, setEditData] = useState({
    title: "",
    image: "",
    productionHouseId: "",
  });
  const data = movies ?? MOCK;
  const [inTrial, setInTrial] = useState(false);
  const [trialChecked, setTrialChecked] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "oldest">("newest");
  const [filterBy, setFilterBy] = useState<"all" | "active" | "locked">("all");

  const processedData = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    let list = data.filter((m) => !term || (m.title ?? "").toLowerCase().includes(term));
    if (filterBy === "active")
      list = list.filter((m) => m.active_movie_plans || inTrial);
    else if (filterBy === "locked")
      list = list.filter((m) => !m.active_movie_plans && !inTrial);
    return [...list].sort((a, b) => {
      const ta = a.created_at ? new Date(a.created_at).getTime() : 0;
      const tb = b.created_at ? new Date(b.created_at).getTime() : 0;
      return sortBy === "newest" ? tb - ta : ta - tb;
    });
  }, [data, searchTerm, filterBy, sortBy, inTrial]);

  /**
   * Resolve whether the user is in an active trial. Returns `null` when the
   * status could not be determined (network/parse error) so callers can avoid
   * wrongly treating an unknown state as "not in trial".
   */
  const checkInTrial = async (): Promise<boolean | null> => {
    try {
      const response = await producerPlansAPI.getUserProfile();
      const profile = response?.data;
      const active = !!(
        profile?.in_trial_period ||
        profile?.in_trail_period ||
        profile?.subscription?.in_trial_period ||
        profile?.subscription?.in_trail_period
      );
      setInTrial(active);
      setTrialChecked(true);
      return active;
    } catch (error) {
      console.error("Failed to check trial status in ViewMovies:", error);
      return null;
    }
  };

  useEffect(() => {
    checkInTrial();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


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
    if (!src) return "/movieplaceholder.jpg";
    // Treat explicit 'default' placeholder value as missing
    if (src === "default") return "/movieplaceholder.jpg";
    try {
      // If src is an absolute URL and its filename is 'default' (possibly with querystring), treat as missing
      if (src.startsWith("http://") || src.startsWith("https://")) {
        try {
          const u = new URL(src);
          if (u.pathname && u.pathname.split("/").pop() === "default")
            return "/movieplaceholder.jpg";
        } catch (e) {
          // ignore parse errors
        }
      }
    } catch (e) {
      // ignore
    }
    try {
      // allow absolute URLs and root-relative paths
      if (
        src.startsWith("/") ||
        src.startsWith("http://") ||
        src.startsWith("https://")
      )
        return src;
    } catch (e) {
      // ignore
    }
    return "/movieplaceholder.jpg";
  };

  const formatTimeAgo = (iso?: string) => {
    if (!iso) return "unknown";
    const then = new Date(iso).getTime();
    if (Number.isNaN(then)) return iso;
    const now = Date.now();
    const s = Math.floor((now - then) / 1000);
    if (s < 60) return "just now";
    if (s < 3600) return `${Math.floor(s / 60)}m ago`;
    if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
    if (s < 2592000) return `${Math.floor(s / 86400)}d ago`;
    if (s < 31536000) return `${Math.floor(s / 2592000)}mo ago`;
    return `${Math.floor(s / 31536000)}y ago`;
  };

  const formatDateTime = (iso?: string) => {
    if (!iso) return "unknown";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatEdited = (iso?: string) => {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d
      .toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
      .toUpperCase();
  };

  const { selectMovie, clearSelectedMovie } = useAuditionStore();

  const enterProject = async (project: any) => {
    try {
      const { data }: any = await apiClient.get(
        `/audition-projects/project-setup-details/${project.id}/`,
      );

      if (!data || typeof data.is_completed !== "boolean") {
        throw new Error("Invalid project setup response");
      }

      selectMovie(data.is_completed === false ? project : data);
      router.push(`/script/${project.id}`);
    } catch (error) {
      console.error("Failed to fetch project setup details:", error);
    }
  };

  const handleProjectClick = async (project: any): Promise<void> => {
    clearSelectedMovie();

    // A movie with its own active plan can always be opened.
    if (project.active_movie_plans) {
      await enterProject(project);
      return;
    }

    // Otherwise the trial status decides. Resolve it reliably BEFORE deciding:
    // if the mount-time check hasn't completed yet, fetch it now. This prevents
    // the intermittent bug where a trial user is sent to the payment screen
    // because they clicked before `inTrial` had resolved.
    const trial = trialChecked ? inTrial : await checkInTrial();

    // Unknown status (request failed) → don't block with a payment prompt;
    // let the project/server enforce access instead of a false redirect.
    if (trial === null || trial) {
      await enterProject(project);
    } else {
      router.push(`/movies/producer-subscribe?movie_id=${project.id}`);
    }
  };

  return (
    <div
      className="w-full flex flex-col gap-4"
      style={{ scrollbarGutter: "stable" }}
    >
      {/* My Workspace bar */}
      <div className="flex items-start justify-between gap-4 bg-white p-5 rounded-2xl shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-gray-900">My Workspace</h1>
          <p className="text-sm text-gray-500 mt-1 max-w-2xl">
            Manage all your projects, production workflows from scripts,
            breakdown, budget, schedule and Auditions
          </p>
        </div>
        <button
          onClick={() => router.push("/movies/create")}
          className="shrink-0 bg-blue-500 text-white pl-4 pr-1 py-1 rounded-xl flex items-center gap-2 hover:bg-blue-400 cursor-pointer transition-all duration-200 justify-center"
        >
          <span className="font-semibold text-sm">New Project</span>
          <div className="bg-[#458df9c5] rounded-lg w-8 h-8 flex items-center justify-center text-lg font-bold">
            <span className="text-white">
              <IoAdd />
            </span>
          </div>
        </button>
      </div>

      {/* Search + filter + sort bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 px-4 rounded-2xl shadow-sm">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search workspace..."
            className="rounded-lg border border-gray-200 pl-9 pr-3 py-2 w-72 max-w-full bg-gray-50 placeholder-gray-400 outline-none text-sm focus:border-blue-300"
          />
        </div>

        <div className="flex items-center gap-4">
          {/* Filter */}
          <label className="flex items-center gap-2 text-xs">
            <span className="text-gray-400 font-semibold uppercase tracking-wide">
              Filter
            </span>
            <select
              value={filterBy}
              onChange={(e) =>
                setFilterBy(e.target.value as "all" | "active" | "locked")
              }
              className="text-sm font-medium text-blue-600 bg-transparent outline-none cursor-pointer"
            >
              <option value="all">All Projects</option>
              <option value="active">Active</option>
              <option value="locked">Locked</option>
            </select>
          </label>

          {/* Sort */}
          <label className="flex items-center gap-2 text-xs">
            <span className="text-gray-400 font-semibold uppercase tracking-wide">
              Sort by
            </span>
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "newest" | "oldest")
              }
              className="text-sm font-medium text-blue-600 bg-transparent outline-none cursor-pointer"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </label>

          {/* combined grid/list toggle pill */}
          <div className="inline-flex items-center rounded-xl bg-blue-100  shadow-sm overflow-hidden min-w-[96px]">
            <button
              onClick={() => setView(view === "grid" ? "list" : "grid")}
              className="flex items-center justify-center gap-2 cursor-pointer px-3 py-2 sm:px-4 sm:py-2 text-sm font-semibold text-blue-500 transition"
              title={`Switch to ${view === "grid" ? "List" : "Grid"} view`}
            >
              {view === "grid" ? (
                <>
                  <IoList className="w-5 h-5 text-blue-500" />
                  <span>List</span>
                </>
              ) : (
                <>
                  <IoGrid className="w-5 h-5 text-blue-500" />
                  <span>Grid</span>
                </>
              )}
            </button>
          </div>

          {view === "list" && selectedMovies.size > 0 ? (
            <div className="flex flex-row bg-white rounded-lg shadow-sm overflow-hidden">
              <button
                title="Edit Selected"
                onClick={() => {
                  const selectedId = Array.from(selectedMovies)[0];
                  const movie = data.find((m) => m.id === selectedId);
                  if (movie) {
                    setEditData({
                      title: movie.title,
                      image: movie.display_picture || "",
                      productionHouseId: movie.production_house || "",
                    });
                    setEditModalOpen(true);
                  }
                }}
                className="p-2 m-1 rounded-full bg-white hover:bg-gray-50 cursor-pointer flex items-center justify-center"
                disabled={selectedMovies.size !== 1}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className={`w-4 h-4 ${selectedMovies.size === 1 ? "text-gray-600" : "text-gray-300"}`}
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
              <div className="w-px bg-gray-300 self-stretch" />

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
            </div>
          ) : null}
        </div>
      </div>

      {view === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 content-start bg-white p-6 rounded-2xl">
          {processedData.length === 0 ? (
            <div className="col-span-full py-16 text-center text-sm text-gray-400">
              No projects found.
            </div>
          ) : (
            processedData.map((m) => {
              const hasAccess = m.active_movie_plans || inTrial;
              return (
                <div
                  key={m.id}
                  onClick={() => handleProjectClick(m)}
                  className="group flex flex-col bg-white rounded-2xl border border-gray-200/80 shadow-sm hover:shadow-md transition-shadow cursor-pointer overflow-hidden"
                >
                  {/* Cover */}
                  <div className="relative m-3 mb-0 rounded-xl overflow-hidden aspect-[16/9] bg-gray-100">
                    <Image
                      src={resolveImage(m.display_picture)}
                      alt={m.title}
                      fill
                      className="object-cover"
                    />
                  </div>

                  {/* Body */}
                  <div className="p-4 flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-gray-900 text-base leading-tight line-clamp-1">
                        {m.title}
                      </h3>
                      <button
                        title="Edit project"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditData({
                            title: m.title,
                            image: m.display_picture || "",
                            productionHouseId: m.production_house || "",
                          });
                          setSelectedMovies(new Set([m.id]));
                          setEditModalOpen(true);
                        }}
                        className="shrink-0 p-1 rounded-md text-gray-400 hover:text-blue-500 hover:bg-blue-50 transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Capabilities (static — same module set for every project) */}
                    <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
                      {hasAccess ? (
                        <Lock className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      ) : (
                        <LockOpen className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      )}
                      <span className="truncate">
                        Script · Breakdown · Budget · Schedule · Audition
                      </span>
                    </div>

                    {/* Edited */}
                    <div
                      className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide"
                      suppressHydrationWarning
                    >
                      Edited {formatEdited(m.created_at)}
                    </div>

                    {/* Footer: collaborators (placeholder) + open */}
                    <div className="flex items-center justify-between pt-3 mt-1 border-t border-gray-100">
                      <div className="flex items-center gap-2">
                        <div className="flex -space-x-2">
                          {[0, 1, 2].map((i) => (
                            <span
                              key={i}
                              className="w-6 h-6 rounded-full bg-gray-200 border-2 border-white"
                            />
                          ))}
                        </div>
                        <span className="text-[11px] font-semibold text-gray-400">
                          +12 COLLABS
                        </span>
                      </div>
                      <button
                        title="Open project"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleProjectClick(m);
                        }}
                        className="shrink-0 w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:border-blue-300 hover:text-blue-500 transition-colors"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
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
              {processedData.map((m) => (
                <tr key={m.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-4 w-32 flex flex-row items-center gap-4">
                    <input
                      type="checkbox"
                      checked={selectedMovies.has(m.id)}
                      onChange={() => handleSelect(m.id)}
                      className="cursor-pointer"
                    />
                    <div className="h-20 w-28 rounded overflow-hidden bg-gray-100">
                      <Image
                        src={resolveImage(m.display_picture)}
                        alt={m.title}
                        width={112}
                        height={80}
                        className="object-cover w-full h-full"
                      />
                    </div>
                  </td>
                  <td className="px-4 py-4">{m.title}</td>
                  <td className="px-4 py-4">{m.productionHouseName}</td>
                  <td className="px-4 py-4">Production House</td>
                  <td className="px-4 py-4">
                    {/* {formatTimeAgo(m.created_at)}{' '} */}
                    <span className="text-xs" suppressHydrationWarning>
                      {formatDateTime(m.created_at)}
                    </span>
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
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setDeleteModalOpen(false)}
          />

          <div className="relative bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl">
            <h2 className="text-lg font-semibold flex items-center gap-3">
              <span className="inline-block w-1 h-6 bg-red-500 rounded" />
              Delete Projects
            </h2>

            <p className="mt-4 text-gray-600">
              Are you sure you want to delete {selectedMovies.size} selected
              project{selectedMovies.size !== 1 ? "s" : ""}? This action cannot
              be undone.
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
                    console.error("Failed to delete:", error);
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
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setEditModalOpen(false)}
          />

          <div className="relative bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl">
            <h2 className="text-lg font-semibold flex items-center gap-3">
              <span className="inline-block w-1 h-6 bg-blue-500 rounded" />
              Edit Project
            </h2>

            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-sm text-gray-700">
                  Project name
                </label>
                <input
                  value={editData.title}
                  onChange={(e) =>
                    setEditData({ ...editData, title: e.target.value })
                  }
                  placeholder="Project name"
                  className="mt-2 w-full px-4 py-3 rounded-xl border border-gray-300 placeholder:text-gray-300 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-700">Image URL</label>
                <input
                  value={editData.image}
                  onChange={(e) =>
                    setEditData({ ...editData, image: e.target.value })
                  }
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
                      productionHouseId: editData.productionHouseId,
                    });
                    setEditModalOpen(false);
                    setSelectedMovies(new Set());
                    router.refresh();
                  } catch (error) {
                    console.error("Failed to edit:", error);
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

