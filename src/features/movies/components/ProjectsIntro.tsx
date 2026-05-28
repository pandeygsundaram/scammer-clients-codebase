"use client";
import { createMovieProject } from "@/lib/movies/createMovie";
import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import WelcomeScreen from "@/components/shared/WelcomeScreen";
import { Plus, PlayCircle, Clapperboard, X, ImagePlus } from "lucide-react";

const MAX_POSTER_BYTES = 10 * 1024 * 1024; // 10 MB
const ACCEPTED_POSTER_TYPES = ["image/png", "image/jpeg"];

export default function ProjectsIntro() {
  const router = useRouter();
  const [started, setStarted] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("projects_intro_started");
      if (saved === "1") setStarted(true);
    } catch (e) {
      // ignore
    }
  }, []);

  const handleStart = () => {
    setStarted(true);
    try {
      localStorage.setItem("projects_intro_started", "1");
    } catch (e) {}
  };

  const [modalOpen, setModalOpen] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [posterFile, setPosterFile] = useState<File | null>(null);
  const [posterPreview, setPosterPreview] = useState<string | null>(null);
  const [posterError, setPosterError] = useState<string | null>(null);
  const [isDraggingPoster, setIsDraggingPoster] = useState(false);
  const [creating, setCreating] = useState(false);
  const posterInputRef = useRef<HTMLInputElement | null>(null);

  // Revoke the object URL when the preview changes / modal closes to avoid leaks.
  useEffect(() => {
    return () => {
      if (posterPreview) URL.revokeObjectURL(posterPreview);
    };
  }, [posterPreview]);

  const resetCreateModal = () => {
    setProjectName("");
    setPosterFile(null);
    setPosterPreview(null);
    setPosterError(null);
    setIsDraggingPoster(false);
    if (posterInputRef.current) posterInputRef.current.value = "";
  };

  const closeCreateModal = () => {
    if (creating) return;
    resetCreateModal();
    setModalOpen(false);
  };

  const acceptPosterFile = (file: File | null | undefined) => {
    setPosterError(null);
    if (!file) return;
    if (!ACCEPTED_POSTER_TYPES.includes(file.type)) {
      setPosterError("Please choose a PNG or JPG image.");
      return;
    }
    if (file.size > MAX_POSTER_BYTES) {
      setPosterError("File must be 10MB or smaller.");
      return;
    }
    setPosterFile(file);
    setPosterPreview(URL.createObjectURL(file));
  };

  const handleCreateProject = async (e?: React.FormEvent) => {
    if (e && typeof e.preventDefault === "function") e.preventDefault();
    if (!projectName.trim() || creating) return;
    try {
      setCreating(true);
      const fd = new FormData();
      fd.append("title", projectName.trim());
      if (posterFile) fd.append("display_image", posterFile);
      await createMovieProject(fd);
      resetCreateModal();
      setModalOpen(false);
      router.push("/movies");
    } catch (error) {
      console.error("Failed to create project:", error);
      setPosterError("Could not create project. Please try again.");
    } finally {
      setCreating(false);
    }
  };

  const features = [
    {
      id: "m1",
      title: "Create Projects",
      desc: "Start and organize productions with structured workspaces.",
      icon: "/m1.svg",
    },
    {
      id: "m2",
      title: "Script & Breakdown",
      desc: "Develop screenplays and tag scene elements for pre-production planning.",
      icon: "/m2.svg",
    },
    {
      id: "m3",
      title: "Budget & Schedule",
      desc: "Plan budgets and production timelines efficiently. Find Cast & Crew Talent Database & Auditions.",
      icon: "/m4.svg",
    },
    {
      id: "m4",
      title: "Manage Operations",
      desc: "Handle bookings, Call Sheets, invoices, approvals, and production transactions in one workflow.",
      icon: "/m5.svg",
    },
  ];

  if (!started) {
    return (
      <div className="flex flex-col items-center justify-center p-6 md:p-8 text-center mt-12 md:mt-24 min-h-[60vh]">
        <div className="relative w-40 h-40 md:w-56 md:h-56 mb-8 animate-in zoom-in duration-500">
          <Image
            src="/movies.svg"
            alt="Movies"
            fill
            className="object-contain"
          />
        </div>
        <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-[#202224] mb-4 tracking-tight">Launch Your Production</h2>
        <p className="px-4 md:px-10 max-w-xl text-base text-[#202224]/70 font-light leading-relaxed">
          Kickstart your filmmaking journey by crafting storyboards, breaking
          down scenes, and planning your budget. Seamlessly schedule tasks for
          your crew and bring your vision to life.
        </p>
        <button
          onClick={handleStart}
          className="bg-[#4880FF] text-white py-4 rounded-xl mt-10 hover:bg-[#3f72ea] transition-all transform hover:scale-105 shadow-xl shadow-blue-500/25 w-full max-w-[200px] font-bold text-lg cursor-pointer"
        >
          Get Started
        </button>
        <div className="text-sm font-medium text-slate-400 mt-8 flex items-center justify-center gap-2">
          <span className="w-1.5 h-1.5 bg-[#4880FF] rounded-full animate-pulse" />
          Pro production tools included
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <WelcomeScreen
        mainIcon={<Image src="/m1.svg" alt="m1" width={28} height={28} />}
        badgeText="Movies"
        title="Create a project"
        description="Set up and manage film projects with all production tools connected in one workflow."
        primaryButton={{
          label: "New Project",
          onClick: () => setModalOpen(true),
          icon: <Plus className="w-4 h-4" />,
        }}
        secondaryButton={{
          label: "Tutorials",
          onClick: () => {},
          icon: <PlayCircle className="w-4 h-4" />,
        }}
        illustrationSrc="/mbg.svg"
        features={features}
        featuresAlign="left"
      />
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={closeCreateModal}
          />

          <div className="relative bg-white rounded-2xl p-8 w-full max-w-[540px] shadow-2xl">
            {/* Close (top-right) */}
            <button
              type="button"
              onClick={closeCreateModal}
              aria-label="Close"
              className="absolute top-5 right-5 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Title */}
            <div className="flex items-center gap-2.5 mb-7">
              <Clapperboard className="w-5 h-5 text-gray-900" />
              <h2 className="text-[28px] font-semibold text-gray-900 tracking-tight">
                Name your project
              </h2>
            </div>

            {/* Project Name */}
            <div className="mb-6">
              <label
                htmlFor="project-name"
                className="block text-[13px] font-bold text-gray-700 uppercase tracking-[0.08em] mb-2"
              >
                Project Name
              </label>
              <input
                id="project-name"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="e.g., Feature Film Name, Production No. 1"
                className="w-full border-b border-gray-200 pb-2 outline-none text-sm text-gray-900 placeholder:text-gray-300 focus:border-blue-500 transition-colors"
              />
            </div>

            {/* Movie Poster */}
            <div className="mb-7">
              <span className="block text-[13px] font-bold text-gray-700 uppercase tracking-[0.08em] mb-2">
                Movie Poster
              </span>
              <label
                htmlFor="poster-input"
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingPoster(true);
                }}
                onDragLeave={() => setIsDraggingPoster(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDraggingPoster(false);
                  acceptPosterFile(e.dataTransfer.files?.[0]);
                }}
                className={`block border-2 border-dashed rounded-xl py-10 px-4 cursor-pointer transition-colors ${
                  isDraggingPoster
                    ? "border-blue-400 bg-blue-50"
                    : "border-gray-200 bg-gray-50/60 hover:border-blue-300"
                }`}
              >
                {posterPreview ? (
                  <div className="flex flex-col items-center gap-2">
                    <img
                      src={posterPreview}
                      alt="Poster preview"
                      className="max-h-32 rounded-md object-contain"
                    />
                    <p className="text-xs text-gray-500 truncate max-w-full">
                      {posterFile?.name}
                    </p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setPosterFile(null);
                        setPosterPreview(null);
                        if (posterInputRef.current)
                          posterInputRef.current.value = "";
                      }}
                      className="text-xs text-blue-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center text-center">
                    <div className="mb-2 text-gray-400">
                      <ImagePlus className="w-8 h-8" strokeWidth={1.5} />
                    </div>
                    <p className="text-sm text-gray-500">
                      <span className="font-semibold text-gray-900">
                        Click to upload
                      </span>{" "}
                      or drag and drop
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      PNG, JPG up to 10MB
                    </p>
                  </div>
                )}
              </label>
              <input
                id="poster-input"
                ref={posterInputRef}
                type="file"
                accept="image/png,image/jpeg"
                className="hidden"
                onChange={(e) => acceptPosterFile(e.target.files?.[0])}
              />
              {posterError && (
                <p className="text-xs text-red-500 mt-2">{posterError}</p>
              )}
            </div>

            {/* Footer actions — Cancel : Create = 4 : 6 (matches the reference). */}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={closeCreateModal}
                disabled={creating}
                className="basis-2/5 border border-gray-200 text-gray-900 text-sm font-semibold py-3 rounded-xl hover:bg-gray-50 transition cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={(e) => handleCreateProject(e)}
                disabled={!projectName.trim() || creating}
                className="basis-3/5 bg-blue-600 text-white text-sm font-semibold py-3 rounded-xl hover:bg-blue-700 transition cursor-pointer disabled:bg-blue-300 disabled:cursor-not-allowed"
              >
                {creating ? "Creating..." : "Create Project"}
              </button>
            </div>
          </div>
        </div>
      )}
      <br />
    </div>
  );
}
