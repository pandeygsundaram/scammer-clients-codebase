'use client';

import Image from "next/image";
import Link from "next/link";

interface Project {
  id: string;
  title: string;
  image: string;
}

interface RecentProjectsListProps {
  projects?: Project[]; // Make it optional
}

export default function RecentProjectsList({ projects = [] }: RecentProjectsListProps) {
  // Safety check: if no projects, show fallback
  if (!projects || projects.length === 0) {
    return (
      <div className="bg-white p-5 rounded-xl shadow-sm mb-6">
        <h3 className="text-base font-semibold mb-4">Recent Projects</h3>
        <p className="text-gray-500 text-sm">No recent projects found.</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-5 rounded-xl shadow-sm mb-6">
      <h3 className="text-base font-semibold mb-4">Recent Projects</h3>
      <div className="flex items-start gap-4">
        {projects.map((p) => (
          <Link
            key={p.id}
            href={`/script/${p.id}`}
            title={p.title}
            aria-label={`Open project ${p.title}`}
            className="w-28 flex flex-col items-center px-2 py-2 rounded-lg overflow-hidden bg-white shadow-sm group hover:shadow-lg transition-transform duration-150 ease-out hover:-translate-y-1"
          >
            <div className="w-24 h-24 rounded-lg overflow-hidden relative bg-gray-100">
              <Image 
                src={p.image} 
                alt={p.title} 
                fill 
                className="object-cover"
                sizes="96px"
              />
            </div>
            <div className="mt-3 text-sm text-center text-gray-800 font-medium truncate w-full px-1">
              {p.title}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}