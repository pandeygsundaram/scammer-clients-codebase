"use client";
import { createMovieProject } from "@/lib/movies/createMovie";
import Image from "next/image";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import WelcomeScreen from "@/components/shared/WelcomeScreen";
import { Plus, PlayCircle } from "lucide-react";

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

  const handleCreateProject = async (e?: React.FormEvent) => {
    if (e && typeof e.preventDefault === "function") e.preventDefault();
    if (!projectName.trim()) return;
    try {
      console.log("Creating project", projectName);
      await createMovieProject({ title: projectName, image: "default" });
      setProjectName("");
      setModalOpen(false);
      router.push("/movies");
    } catch (error) {
      console.error("Failed to create project:", error);
    }
  };

  const features = [
    {
      id: "m1",
      title: "Create a project",
      desc: "All your work remains organised within the project.",
      icon: "/m1.svg",
    },
    {
      id: "m2",
      title: "Script Writing",
      desc: "Crafting stories with structure.",
      icon: "/m2.svg",
    },
    {
      id: "m3",
      title: "Breakdown",
      desc: "Dissect scripts for planning.",
      icon: "/m3.svg",
    },
    {
      id: "m4",
      title: "Budget",
      desc: "Crew budgeting made simple.",
      icon: "/m4.svg",
    },
    {
      id: "m5",
      title: "Schedule",
      desc: "Organize Scenes and Timelines.",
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
        description="All your work remains organised within the project. Start by naming your new production."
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
      />
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setModalOpen(false)}
          />

          <div className="relative bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            <h2 className="text-lg font-semibold flex items-center gap-3">
              <span className="inline-block w-1 h-6 bg-blue-500 rounded" />
              Name your project
            </h2>

            <label className="block text-sm text-gray-700 mt-4">
              Project name
            </label>
            <input
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="Give a nice name to your project"
              className="mt-2 w-full px-4 py-3 rounded-xl border border-orange-300 placeholder:text-gray-300 outline-none"
            />

            <div className="mt-6">
              <button
                onClick={(e) => handleCreateProject(e)}
                className="w-full bg-blue-500 text-white py-3 rounded-full hover:bg-blue-600 cursor-pointer"
              >
                Create Project
              </button>
            </div>
          </div>
        </div>
      )}
      <br />
    </div>
  );
}
