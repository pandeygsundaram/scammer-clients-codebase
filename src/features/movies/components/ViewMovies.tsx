// components/movies/ViewMovies.tsx
"use client";

import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import type { MoviesListSort, MoviesListStatus } from "@/lib/apiRoutes";
import type { MoviesPagination } from "@/lib/movies/getMovies";
import { IoAdd, IoGrid, IoList } from "react-icons/io5";
import { Lock, LockOpen, Pencil, ArrowRight, Search, Clapperboard, X as XIcon, ImagePlus, Clock, ChevronDown } from "lucide-react";

const MAX_POSTER_BYTES = 10 * 1024 * 1024; // 10 MB
const ACCEPTED_POSTER_TYPES = ["image/png", "image/jpeg"];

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

/**
 * Sort dropdown options. Values are the backend's accepted `sort=` enum.
 * "Newest First" sends no `sort` param — the backend default is creation-
 * date descending, which is what users expect when no choice is made.
 */
const SORT_OPTIONS: { value: MoviesListSort | ""; label: string }[] = [
  { value: "recent_view", label: "Recent View" },
  { value: "", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
  { value: "alphabetical", label: "Alphabetical" },
];

/**
 * Project-completion status filter (the only filter on this screen, per the
 * design). Drives the `?status=` URL param; server filters the list.
 */
const STATUS_OPTIONS: { value: MoviesListStatus | ""; label: string }[] = [
  { value: "", label: "All Projects" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
];

export default function ViewMovies({
  movies,
  initialView = "grid",
  initialSort = "",
  initialStatus = "",
  pagination,
}: {
  movies?: Movie[];
  /**
   * SSR-friendly default for the grid/list toggle. The server reads the
   * `movies_view` cookie and passes it here so the first paint matches the
   * user's last choice — no flash of the other view on hydration.
   */
  initialView?: "grid" | "list";
  /**
   * SSR-friendly defaults for sort/status — populated from the
   * `movies_sort` / `movies_status` cookies on the server. URL params
   * (when present) override these on the client side.
   */
  initialSort?: MoviesListSort | "";
  initialStatus?: MoviesListStatus | "";
  /**
   * Pagination metadata from the backend. Drives the Prev/Next footer.
   * Omitted on data-fetch failure → footer hidden.
   */
  pagination?: MoviesPagination;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // URL-driven controls. Reads go through `searchParams`; writes push a
  // new URL which re-runs the server component with fresh data. Sort and
  // Status fall back to the SSR-supplied `initialSort` / `initialStatus`
  // (sourced from cookies) so a bare /movies URL still shows the user's
  // last filter choice.
  const urlSearch = searchParams.get("search") ?? "";
  const urlSort = (searchParams.get("sort") ??
    initialSort ??
    "") as MoviesListSort | "";
  const urlStatus = (searchParams.get("status") ??
    initialStatus ??
    "") as MoviesListStatus | "";

  function setUrlParam(name: string, value: string | undefined) {
    const sp = new URLSearchParams(searchParams.toString());
    if (value) sp.set(name, value);
    else sp.delete(name);
    // Drop page when filters change — otherwise you can land on a page
    // that no longer exists after narrowing the result set.
    if (name !== "page") sp.delete("page");
    const qs = sp.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });

    // Persist sort/status to cookies so the next visit to /movies (bare
    // URL) still applies them. View has its own cookie via `setView`.
    if (name === "sort" || name === "status") {
      if (value) {
        document.cookie = `movies_${name}=${value}; path=/; max-age=31536000; SameSite=Lax`;
      } else {
        document.cookie = `movies_${name}=; path=/; max-age=0; SameSite=Lax`;
      }
    }
  }

  const [view, setViewState] = useState<"grid" | "list">(initialView);
  // Persist the choice in a cookie so the server can render the right view
  // on the next visit (no client-side flicker). 1 year max-age.
  const setView = (next: "grid" | "list") => {
    setViewState(next);
    document.cookie = `movies_view=${next}; path=/; max-age=31536000; SameSite=Lax`;
  };
  const [selectedMovies, setSelectedMovies] = useState<Set<string>>(new Set());
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editData, setEditData] = useState({
    title: "",
    image: "", // existing poster URL (read-only — used for the current preview)
    productionHouseId: "",
  });
  // Optional NEW poster picked in the edit modal. If null, backend keeps current.
  const [editPosterFile, setEditPosterFile] = useState<File | null>(null);
  const [editPosterPreview, setEditPosterPreview] = useState<string | null>(null);
  const [editPosterError, setEditPosterError] = useState<string | null>(null);
  const [isEditDraggingPoster, setIsEditDraggingPoster] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const editPosterInputRef = useRef<HTMLInputElement | null>(null);
  const data = movies ?? MOCK;
  const [inTrial, setInTrial] = useState(false);
  const [trialChecked, setTrialChecked] = useState(false);

  // Local input state mirrors `?search=` and debounces URL pushes so we
  // don't fire a network request per keystroke.
  const [searchInput, setSearchInput] = useState(urlSearch);
  useEffect(() => {
    setSearchInput(urlSearch);
  }, [urlSearch]);
  useEffect(() => {
    if (searchInput === urlSearch) return;
    const t = setTimeout(() => {
      setUrlParam("search", searchInput || undefined);
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  // Server already filters/sorts/searches via URL params; no client-side
  // derivation. `inTrial` is still used per-card for lock icons.
  const processedData = data;

  /**
   * Resolve whether the user is in an active trial. Returns `null` when the
   * status could not be determined (network/parse error) so callers can avoid
   * wrongly treating an unknown state as "not in trial".
   */
  const checkInTrial = async (): Promise<boolean | null> => {
    try {
      const response = await producerPlansAPI.getUserProfile();
      const profile = response?.data;
      // Backend's new subscription schema is `{ status, is_active, ... }`
      // (`status` ∈ NEW|TRIAL_ACTIVE|TRIAL_EXPIRED|ACTIVE|CANCELLED|EXPIRED).
      // Any state with `is_active: true` (TRIAL_ACTIVE or ACTIVE) means the
      // user can open projects. Legacy `in_trial_period` fields are kept as
      // a fallback in case some endpoint still returns the old shape.
      const sub = profile?.subscription;
      const isActive = profile?.is_active === true || sub?.is_active === true;
      const status: string | undefined = profile?.status ?? sub?.status;
      const statusActive =
        status === "TRIAL_ACTIVE" ||
        status === "TRIAL ACTIVE" ||
        status === "ACTIVE";
      const active = !!(
        isActive ||
        statusActive ||
        profile?.in_trial_period ||
        profile?.in_trail_period ||
        sub?.in_trial_period ||
        sub?.in_trail_period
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

  // Revoke the temporary object URL when a NEW poster file is swapped/cleared.
  // We only revoke previews that came from a File (object URLs) — leave
  // server-hosted URLs (`editData.image`) alone.
  useEffect(() => {
    if (!editPosterFile) return;
    const url = editPosterPreview;
    return () => {
      if (url && url.startsWith("blob:")) URL.revokeObjectURL(url);
    };
  }, [editPosterFile, editPosterPreview]);

  const resetEditPosterState = () => {
    setEditPosterFile(null);
    setEditPosterPreview(null);
    setEditPosterError(null);
    setIsEditDraggingPoster(false);
    if (editPosterInputRef.current) editPosterInputRef.current.value = "";
  };

  const closeEditModal = () => {
    if (savingEdit) return;
    resetEditPosterState();
    setEditModalOpen(false);
  };

  const acceptEditPosterFile = (file: File | null | undefined) => {
    setEditPosterError(null);
    if (!file) return;
    if (!ACCEPTED_POSTER_TYPES.includes(file.type)) {
      setEditPosterError("Please choose a PNG or JPG image.");
      return;
    }
    if (file.size > MAX_POSTER_BYTES) {
      setEditPosterError("File must be 10MB or smaller.");
      return;
    }
    setEditPosterFile(file);
    setEditPosterPreview(URL.createObjectURL(file));
  };

  const handleSaveEdit = async () => {
    if (!editData.title.trim() || savingEdit) return;
    const id = Array.from(selectedMovies)[0];
    if (!id) return;
    try {
      setSavingEdit(true);
      const fd = new FormData();
      fd.append("id", id);
      fd.append("title", editData.title.trim());
      if (editPosterFile) {
        fd.append("display_image", editPosterFile, editPosterFile.name);
      }
      await editMovieProject(fd);
      resetEditPosterState();
      setEditModalOpen(false);
      setSelectedMovies(new Set());
      router.refresh();
    } catch (error) {
      console.error("Failed to edit:", error);
      setEditPosterError("Could not save changes. Please try again.");
    } finally {
      setSavingEdit(false);
    }
  };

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

  /**
   * Seed edit-modal state from a movie row and open the modal. Used by
   * the pencil button in both grid and list views so the two stay in sync.
   */
  const openEdit = (m: Movie) => {
    setEditData({
      title: m.title,
      image: m.display_picture || "",
      productionHouseId: m.production_house || "",
    });
    setEditPosterFile(null);
    setEditPosterPreview(m.display_picture || null);
    setEditPosterError(null);
    setSelectedMovies(new Set([m.id]));
    setEditModalOpen(true);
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

  /**
   * List-row timestamp: shows "TODAY 11:30 AM" when the date is today,
   * otherwise "MAY 27 11:30 AM" (same pattern but with the date prefix).
   */
  const formatListTime = (iso?: string) => {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    const now = new Date();
    const time = d
      .toLocaleString("en-US", { hour: "numeric", minute: "2-digit" })
      .toUpperCase();
    if (d.toDateString() === now.toDateString()) return `TODAY ${time}`;
    const date = d
      .toLocaleString("en-US", { month: "short", day: "numeric" })
      .toUpperCase();
    return `${date} ${time}`;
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
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search workspace..."
            className="rounded-lg border border-gray-200 pl-9 pr-3 py-2 w-72 max-w-full bg-gray-50 placeholder-gray-400 outline-none text-sm focus:border-blue-300"
          />
        </div>

        <div className="flex items-center gap-4">
          {/* Filter — project-completion status (server-side). The select is
              styled `appearance-none` so the native chevron AND the browser's
              focus ring are removed; a Lucide ChevronDown is shown next to
              the value to match the design. */}
          <label className="flex items-center gap-2 text-xs">
            <span className="text-gray-400 font-semibold uppercase tracking-wide">
              Filter
            </span>
            <div className="relative inline-flex items-center">
              <select
                value={urlStatus}
                onChange={(e) =>
                  setUrlParam("status", e.target.value || undefined)
                }
                className="text-sm font-medium text-blue-600 bg-transparent pr-5 outline-none focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 cursor-pointer appearance-none"
              >
                {STATUS_OPTIONS.map((o) => (
                  <option key={o.value || "all"} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-0 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-blue-500 pointer-events-none" />
            </div>
          </label>

          {/* Sort (server-side) — same custom-chevron treatment. */}
          <label className="flex items-center gap-2 text-xs">
            <span className="text-gray-400 font-semibold uppercase tracking-wide">
              Sort by
            </span>
            <div className="relative inline-flex items-center">
              <select
                value={urlSort}
                onChange={(e) =>
                  setUrlParam("sort", e.target.value || undefined)
                }
                className="text-sm font-medium text-blue-600 bg-transparent pr-5 outline-none focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 cursor-pointer appearance-none"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value || "default"} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-0 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-blue-500 pointer-events-none" />
            </div>
          </label>

          {/* Grid / List segmented toggle — both options visible, active one
              gets a white pill with subtle shadow. */}
          <div className="inline-flex items-center bg-gray-100 rounded-xl p-1">
            <button
              onClick={() => setView("grid")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition cursor-pointer ${
                view === "grid"
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
              aria-pressed={view === "grid"}
            >
              <IoGrid className="w-4 h-4" />
              <span>Grid</span>
            </button>
            <button
              onClick={() => setView("list")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition cursor-pointer ${
                view === "list"
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
              aria-pressed={view === "list"}
            >
              <IoList className="w-4 h-4" />
              <span>List</span>
            </button>
          </div>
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
                          openEdit(m);
                        }}
                        className="shrink-0 p-1 rounded-md text-gray-400 hover:text-blue-500 hover:bg-blue-50 transition-colors cursor-pointer"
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
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          {processedData.length === 0 ? (
            <div className="py-16 text-center text-sm text-gray-400">
              No projects found.
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {processedData.map((m) => {
                const hasAccess = m.active_movie_plans || inTrial;
                return (
                  <li
                    key={m.id}
                    onClick={() => handleProjectClick(m)}
                    className="group flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-gray-50/70 transition-colors"
                  >
                    {/* Thumbnail */}
                    <div className="relative w-24 h-16 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                      <Image
                        src={resolveImage(m.display_picture)}
                        alt={m.title}
                        fill
                        className="object-cover"
                      />
                    </div>

                    {/* Title (with inline edit pencil) + capability strip */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-gray-900 text-base leading-tight truncate">
                          {m.title}
                        </h3>
                        <button
                          title="Edit project"
                          onClick={(e) => {
                            e.stopPropagation();
                            openEdit(m);
                          }}
                          className="shrink-0 p-1 rounded-md text-gray-400 hover:text-blue-500 hover:bg-blue-50 transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center gap-1.5 mt-1.5 text-[12px] text-gray-500">
                        {hasAccess ? (
                          <Lock className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        ) : (
                          <LockOpen className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        )}
                        <span className="truncate">
                          Script · Breakdown · Budget · Schedule · Audition
                        </span>
                      </div>
                    </div>

                    {/* Right cluster: collabs/time + arrow. Wrapped in its
                        own flex so the gap between the text block and the
                        arrow is wider than the row's outer gap — keeps the
                        collabs from looking pinned to the arrow. */}
                    <div className="flex items-center gap-8 shrink-0">
                      <div className="flex flex-col items-end gap-1">
                        <div className="flex items-center gap-2">
                          <div className="flex -space-x-2">
                            {[0, 1, 2].map((i) => (
                              <span
                                key={i}
                                className="w-5 h-5 rounded-full bg-gray-200 border-2 border-white"
                              />
                            ))}
                          </div>
                          <span className="text-[11px] font-semibold text-gray-400">
                            +12 COLLABS
                          </span>
                        </div>
                        <div
                          className="flex items-center gap-1 text-[11px] font-medium text-gray-400 uppercase tracking-wide"
                          suppressHydrationWarning
                        >
                          <Clock className="w-3 h-3 shrink-0" />
                          <span>{formatListTime(m.created_at)}</span>
                        </div>
                      </div>

                      <button
                        title="Open project"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleProjectClick(m);
                        }}
                        className="shrink-0 w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:border-blue-300 hover:text-blue-500 transition-colors cursor-pointer"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}

      {/* Pagination footer — preserves all other URL params (search, sort,
          status, etc.) since `setUrlParam` writes onto a copy of the
          current searchParams. */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between px-5 py-3 bg-white rounded-2xl shadow-sm">
          <span className="text-xs text-gray-500">
            Showing {pagination.count} of {pagination.totalCount} projects
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() =>
                pagination.prevPage !== null &&
                setUrlParam(
                  "page",
                  pagination.prevPage === 1
                    ? undefined
                    : String(pagination.prevPage),
                )
              }
              disabled={pagination.prevPage === null}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
            >
              ← Prev
            </button>
            <span className="text-sm font-medium text-gray-600">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              type="button"
              onClick={() =>
                pagination.nextPage !== null &&
                setUrlParam("page", String(pagination.nextPage))
              }
              disabled={pagination.nextPage === null}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
            >
              Next →
            </button>
          </div>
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

      {/* Edit Modal — same shape as the Create modal: clapperboard title, X close,
          PROJECT NAME field, MOVIE POSTER drag-drop area (showing current poster
          when not replaced), Cancel + Save Changes. Submits via FormData. */}
      {editModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={closeEditModal}
          />

          <div className="relative bg-white rounded-2xl p-8 w-full max-w-[540px] shadow-2xl">
            <button
              type="button"
              onClick={closeEditModal}
              aria-label="Close"
              className="absolute top-5 right-5 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
            >
              <XIcon className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 mb-7">
              <Clapperboard className="w-6 h-6 text-blue-500" />
              <h2 className="text-[28px] font-semibold text-gray-900 tracking-tight">Edit project</h2>
            </div>

            {/* Project Name */}
            <div className="mb-6">
              <label
                htmlFor="edit-project-name"
                className="block text-[13px] font-bold text-gray-700 uppercase tracking-[0.08em] mb-2"
              >
                Project Name
              </label>
              <input
                id="edit-project-name"
                value={editData.title}
                onChange={(e) =>
                  setEditData({ ...editData, title: e.target.value })
                }
                placeholder="e.g., Feature Film Name, Production No. 1"
                className="w-full border-b border-gray-200 pb-2 outline-none text-sm text-gray-900 placeholder:text-gray-300 focus:border-blue-500 transition-colors"
              />
            </div>

            {/* Movie Poster — portrait card centered, with a dark "CHANGE"
                pill at the bottom-right. The whole card is clickable
                (htmlFor on the label) so the user can also tap empty space
                to open the picker; drag-and-drop still works. */}
            <div className="mb-7">
              <span className="block text-[13px] font-bold text-gray-700 uppercase tracking-[0.08em] mb-2">
                Movie Poster
              </span>
              <div className="flex justify-center">
                <label
                  htmlFor="edit-poster-input"
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsEditDraggingPoster(true);
                  }}
                  onDragLeave={() => setIsEditDraggingPoster(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsEditDraggingPoster(false);
                    acceptEditPosterFile(e.dataTransfer.files?.[0]);
                  }}
                  className={`relative block w-[240px] h-[320px] rounded-2xl overflow-hidden cursor-pointer transition-colors ${
                    isEditDraggingPoster
                      ? "bg-blue-100 ring-2 ring-blue-400"
                      : "bg-indigo-50 hover:bg-indigo-100"
                  }`}
                >
                  {editPosterPreview ? (
                    <img
                      src={editPosterPreview}
                      alt="Poster preview"
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <ImagePlus
                        className="w-12 h-12 text-indigo-400"
                        strokeWidth={1.5}
                      />
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      editPosterInputRef.current?.click();
                    }}
                    className="absolute bottom-3 right-3 bg-gray-800/90 hover:bg-gray-900 text-white text-[11px] font-bold tracking-wider px-3 py-1.5 rounded-md transition cursor-pointer"
                  >
                    CHANGE
                  </button>
                </label>
              </div>
              <input
                id="edit-poster-input"
                ref={editPosterInputRef}
                type="file"
                accept="image/png,image/jpeg"
                className="hidden"
                onChange={(e) => acceptEditPosterFile(e.target.files?.[0])}
              />
              {editPosterError && (
                <p className="text-xs text-red-500 mt-2 text-center">
                  {editPosterError}
                </p>
              )}
            </div>

            {/* Footer actions — Cancel : Save = 4 : 6 (matches the reference). */}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={closeEditModal}
                disabled={savingEdit}
                className="basis-2/5 border border-gray-200 text-gray-900 text-sm font-semibold py-3 rounded-xl hover:bg-gray-50 transition cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                disabled={!editData.title.trim() || savingEdit}
                className="basis-3/5 bg-blue-600 text-white text-sm font-semibold py-3 rounded-xl hover:bg-blue-700 transition cursor-pointer disabled:bg-blue-300 disabled:cursor-not-allowed"
              >
                {savingEdit ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

