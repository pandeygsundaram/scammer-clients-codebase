"use client";
import { createMovieProject } from "@/lib/movies/createMovie";
import Image from "next/image";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { IoAdd } from "react-icons/io5";

export default function ProjectsIntro() {
    const router = useRouter();

    useEffect(() => {
        try {
            localStorage.getItem("projects_intro_started");
        } catch (_e) {
            // ignore
        }
    }, []);

    const [modalOpen, setModalOpen] = useState(false);
    const [projectName, setProjectName] = useState("");

    const createProject = async (_e?: React.FormEvent) => {
        if (_e && typeof _e.preventDefault === "function") _e.preventDefault();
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

                        <div className="relative bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl">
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
                                    onClick={(e) => createProject(e)}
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
