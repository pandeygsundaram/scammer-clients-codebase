"use client";
import { createMovieProject } from "@/lib/movies/createMovie";
import Image from "next/image";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { IoAdd } from "react-icons/io5";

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
        } catch (e) { }
    };

    const [modalOpen, setModalOpen] = useState(false);
    const [projectName, setProjectName] = useState("");

    const handleCreateProject = async (e?: React.FormEvent) => {
        if (e && typeof e.preventDefault === "function") e.preventDefault();
        if (!projectName.trim()) return;
        try {
            console.log("Creating project", projectName);
            await createMovieProject({ title: projectName, image: 'default' });
            setProjectName("");
            setModalOpen(false);
            router.push('/movies');
        } catch (error) {
            console.error('Failed to create project:', error);
        }
    };

    if (!started) {
        return (
            <div className="flex flex-col items-center justify-center p-8 text-center mt-[12%] min-h-[60vh]">
                <Image src="/movies.svg" alt="Movies" width={220} height={220} className="mb-6" />
                <p className="px-10 max-w-2xl">
                    Kickstart your filmmaking journey by crafting storyboards, breaking down scenes, and planning your budget.
                    Seamlessly schedule tasks for your crew and bring your vision to life.
                </p>
                <button
                    onClick={handleStart}
                    className="bg-[#4880FF] text-white py-2 rounded-xl mt-4 hover:bg-[#3f72ea] transition w-[160px] px-6 cursor-pointer"
                >
                    Get Started
                </button>
                <span className="text-sm font-thin mt-4">Please subscribe to one of our available plans.</span>
            </div>
        );
    }

    const features = [
        { id: "m1", title: "Create a project", desc: "All your work remains organised within the project." },
        { id: "m2", title: "Script Writing", desc: "Crafting stories with structure." },
        { id: "m3", title: "Breakdown", desc: "Dissect scripts for planning." },
        { id: "m4", title: "Budget", desc: "Crew budgeting made simple." },
        { id: "m5", title: "Schedule", desc: "Organize Scenes and Timelines." },
    ];

    return (
        <div className="p-8 min-h-[60vh]">

            <div className="bg-white rounded-2xl p-8 shadow-md min-h-[60vh] pt-20">
                <div className="flex items-center justify-between gap-6">
                    <div className="flex-1">
                        <div className="flex  gap-4  flex-col items-start">
                            <div className="bg-indigo-50 rounded-full p-3">
                                <Image src="/m1.svg" alt="m1" width={28} height={28} />
                            </div>
                            <b className="text-blue-500">Movies</b>
                            <div>
                                <h3 className="text-xl font-semibold">Create a project</h3>
                                <p className="text-sm text-gray-600">All your work remains organised within the project.</p>
                            </div>
                        </div>



                        <button
                            onClick={() => setModalOpen(true)}
                            className="mt-6 bg-blue-500 text-white px-4 py-0.5 rounded-xl flex items-center gap-2 hover:bg-blue-400 cursor-pointer trainsition-all duration-200"
                        >
                            <span className="font-semibold">New Project</span>
                            <div className="m-1 bg-[#458df9c5] rounded-xl w-10 h-10 flex items-center justify-center text-lg font-bold">
                                <span className="-mt-0.5 text-white ">
                                    <IoAdd></IoAdd>
                                </span>
                            </div>

                        </button>
                    </div>

                    <div className="h-[70%]">
                        <Image src="/mbg.svg" alt="illustration" width={400} height={400} />
                    </div>
                </div>

                <div className="mt-18 grid grid-cols-5 gap-6">
                    {features.map((it) => (
                        <div key={it.id} className="flex flex-col items-center text-center p-4">
                            <div className="bg-indigo-50 rounded-full p-4 mb-3">
                                <Image src={`/${it.id}.svg`} alt={it.title} width={48} height={48} />
                            </div>
                            <h4 className="font-semibold">{it.title}</h4>
                            <p className="text-sm text-gray-500">{it.desc}</p>
                        </div>
                    ))}
                </div>
                {modalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center">
                        <div className="absolute inset-0 bg-black/40" onClick={() => setModalOpen(false)} />

                        <div className="relative bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl">
                            <h2 className="text-lg font-semibold flex items-center gap-3">
                                <span className="inline-block w-1 h-6 bg-blue-500 rounded" />
                                Name your project
                            </h2>

                            <label className="block text-sm text-gray-700 mt-4">Project name</label>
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
                <br />



            </div>
        </div>
    );
}
