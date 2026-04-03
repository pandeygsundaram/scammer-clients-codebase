"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getMovies } from "@/lib/movies/getMovies";
import { useAuditionStore } from "@/features/audition/store/useAuditionStore";
import apiClient from "@/lib/api-client";

interface RecentProject {
  id: string;
  title: string;
  image: string;
}

interface ProjectSetupResponse {
  id: string;
  is_completed: boolean;
  [key: string]: unknown;
}

export default function RecentProjects() {
  const router = useRouter();
  const { selectMovie, clearSelectedMovie } = useAuditionStore();

  const { data: projects = [], isLoading } = useQuery({
    queryKey: ["recent-projects"],
    queryFn: async () => {
      const movies = await getMovies();
      if (Array.isArray(movies) && movies.length > 0) {
        return movies.slice(0, 3).map((m) => ({
          id: m.id,
          title: m.projectName,
          image: m.image,
        }));
      }
      return [];
    },
  });

  const handleProjectClick = async (project: RecentProject) => {
    clearSelectedMovie();
    try {
      const { data } = await apiClient.get<ProjectSetupResponse>(
        `/api/audition-projects/project-setup-details/${project.id}/`
      );

      if (!data || typeof data.is_completed !== "boolean") {
        throw new Error("Invalid project setup response");
      }

      if (data.is_completed === false) {
        selectMovie(project as any);
      } else {
        selectMovie(data as any);
      }
      router.push(`/script/${project.id}`);
    } catch (error) {
      console.error("Failed to fetch project setup details:", error);
    }
  };

  if (isLoading || projects.length === 0) return null;

  return (
    <div className="bg-white p-5 rounded-xl shadow-sm mb-6">
      <h3 className="text-base font-semibold mb-4">Recent Projects</h3>
      <div className="flex items-start gap-4">
        {projects.map((p) => (
          <button
            key={p.id}
            onClick={() => handleProjectClick(p)}
            title={p.title}
            aria-label={`Open project ${p.title}`}
            className="w-28 flex flex-col items-center px-2 py-2 rounded-lg overflow-hidden bg-white shadow-sm group hover:shadow-lg transition-transform duration-150 ease-out hover:-translate-y-1 border-0 cursor-pointer"
          >
            <div className="w-24 h-24 rounded-lg overflow-hidden relative bg-gray-100">
              <Image
                src={p.image}
                alt={p.title}
                fill
                className="object-cover"
              />
            </div>
            <div className="mt-3 text-sm text-center text-gray-800 font-medium truncate w-full px-1">
              {p.title}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

