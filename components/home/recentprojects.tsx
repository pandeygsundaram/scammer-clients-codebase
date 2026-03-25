"use client";

import Image from "next/image";
import { useState, useEffect } from "react";
import { getMovies } from "@/lib/movies/getMovies";
import {
  clearSelectedMovie,
  selectMovie,
} from "@/components/auditions/redux/auditionSlice";
import { useRouter } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/shared/store/hooks";
import { api } from "@/shared/lib/api/client";

interface RecentProject {
  id: string;
  title: string;
  production_house: any;
  display_picture: any;
  created_at: any;
  productionHouseName: any;
  active_movie_plans: any;
}

interface ProjectSetupResponse {
  id: string;
  is_completed: boolean;
  [key: string]: unknown; // backend may send more
}

export default function RecentProjects() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { selectedMovie } = useAppSelector((state) => state.audition);
  const [projects, setProjects] = useState<RecentProject[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const movies = await getMovies();
        console.log("MOVIES IS: ", movies);
        if (Array.isArray(movies) && movies.length > 0) {
          const mapped =
            movies.map((m) => ({
              id: String(m.id),
              title: m.projectName ?? "Untitled",
              production_house: m.productionHouseId ?? undefined,
              display_picture: m.image ?? undefined,
              created_at: m.created ?? undefined,
              productionHouseName: m.productionHouseName ?? undefined,
              active_movie_plans: m.active_movie_plans,
            })) || [];
          setProjects(mapped);
        }
      } catch (e) {
        console.error("Failed to fetch recent projects:", e);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  // const handleProjectClick = (project: RecentProject): void => {
  //   dispatch(clearSelectedMovie());
  //   const fetchData = async () => {
  //     try {
  //       const data = (await api.get(
  //         `/audition-projects/project-setup-details/${project.id}/`,
  //       )) as ProjectSetupResponse;

  //       if (!data || typeof data.is_completed !== "boolean") {
  //         throw new Error("Invalid project setup response");
  //       }

  //       if (data.is_completed === false) {
  //         dispatch(selectMovie(project));
  //         router.push(`/script/${project.id}`);
  //       } else {
  //         dispatch(selectMovie(data));
  //         router.push(`/script/${project.id}`);
  //       }
  //     } catch (error) {
  //       console.error("Failed to fetch project setup details:", error);
  //     }
  //   };

  //   fetchData();
  // };

  const handleProjectClick = (project: any): void => {
    console.log("PROJECT IS: ", project);
    dispatch(clearSelectedMovie());
    const fetchData = async () => {
      try {
        const data: any = await api.get(
          `/audition-projects/project-setup-details/${project.id}/`,
        );

        if (!data || typeof data.is_completed !== "boolean") {
          throw new Error("Invalid project setup response");
        }

        if (data.is_completed === false) {
          dispatch(selectMovie(project));
          router.push(`/script/${project.id}`);
        } else {
          dispatch(selectMovie(data));
          router.push(`/script/${project.id}`);
        }
      } catch (error) {
        console.error("Failed to fetch project setup details:", error);
      }
    };

    if (!project.active_movie_plans) {
      router.push(`/movies/producer-subscribe?movie_id=${project.id}`);
    } else {
      fetchData();
    }
  };

  if (loading || projects.length === 0) {
    return null;
  }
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
                src={p.display_picture}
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
