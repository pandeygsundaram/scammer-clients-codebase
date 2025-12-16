"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export default function RecentProjects() {
  const [projects, setProjects] = useState<{ id: string; title: string; image: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProjects() {
      try {
        const response = await fetch('/api/movies'); // You'll need to create this API route
        const movies = await response.json();

        if (Array.isArray(movies) && movies.length > 0) {
          const recentProjects = movies.slice(0, 3).map((m: any) => ({
            id: m.id,
            title: m.projectName,
            image: m.image,
          }));
          setProjects(recentProjects);
        }
      } catch (e) {
        console.error('Failed to fetch recent projects:', e);
      } finally {
        setLoading(false);
      }
    }

    fetchProjects();
  }, []);

  if (loading) {
    return (
      <div className="bg-white p-5 rounded-xl shadow-sm mb-6">
        <h3 className="text-base font-semibold mb-4">Recent Projects</h3>
        <div className="flex items-start gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="w-28 animate-pulse">
              <div className="w-24 h-24 bg-gray-200 rounded-lg" />
              <div className="mt-3 h-4 bg-gray-200 rounded w-20 mx-auto" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (projects.length === 0) {
    return null;
  }

  return (
    <div className="bg-white p-5 rounded-xl shadow-sm mb-6">
      <h3 className="text-base font-semibold mb-4">Recent Projects</h3>
      <div className="flex items-start gap-4">
        {projects.map((p) => (
          <a
            key={p.id}
            href={`/script/${p.id}`}
            title={p.title}
            aria-label={`Open project ${p.title}`}
            className="w-28 flex flex-col items-center px-2 py-2 rounded-lg overflow-hidden bg-white shadow-sm group hover:shadow-lg transition-transform duration-150 ease-out hover:-translate-y-1"
          >
            <div className="w-24 h-24 rounded-lg overflow-hidden relative bg-gray-100">
              <Image src={p.image} alt={p.title} fill className="object-cover" />
            </div>
            <div className="mt-3 text-sm text-center text-gray-800 font-medium truncate w-full px-1">
              {p.title}
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}