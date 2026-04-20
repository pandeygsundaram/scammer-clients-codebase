"use client";

import { Card } from "@/components/ui/card";
import { Clock } from "lucide-react";
import React, { useState } from "react";
import { ProjectMembersList } from "./ProjectMembersList";

interface Project {
  id: number;
  title: string;
  type: string;
  role: string;
  status: string;
  progress: number;
  director: string;
  production: string;
  startDate: string;
  image: string;
}

interface ProjectCardProps {
  project: Project;
  memberNames: string[];
  memberRoles: string[];
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  memberNames,
  memberRoles,
}) => {
  const [showMembers, setShowMembers] = useState(false);

  const members = Array.from({ length: 18 }).map((_, i) => ({
    name: memberNames[i % memberNames.length],
    role: memberRoles[(i + project.id) % memberRoles.length],
    avatar: `https://i.pravatar.cc/150?u=${project.id}-full-${i}`,
  }));

  return (
    <Card className="relative border gap-0 border-zinc-200 rounded-md shadow-sm hover:shadow-md transition-all bg-white group cursor-pointer overflow-hidden">
      {/* Image Section */}
      <div className="relative p-1.5 aspect-[1.6] w-full overflow-hidden rounded-t-md">
        <img
          src={project.image}
          alt={project.title}
          className="w-full h-full object-cover transform rounded-sm transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/10 to-transparent opacity-0 transition-opacity" />
      </div>

      {/* Content Section */}
      <div className="p-3 pb-2">
        <div className="space-y-1 mb-3">
          <h3
            className="text-[17px] font-bold text-zinc-900 leading-tight line-clamp-1"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            {project.title}
          </h3>
          <p
            className="text-[13px] text-zinc-500 font-medium line-clamp-1"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            {project.production}
          </p>
          <div
            className="text-[12px] text-zinc-400 font-medium flex items-center gap-1.5"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            <Clock className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <span>Today 07:19 AM</span>
          </div>
          <p
            className="text-[13px] text-zinc-500 font-medium line-clamp-2"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            {project.role}
          </p>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-dashed border-zinc-500">
          <div
            className="flex -space-x-2"
            onClick={(e) => {
              e.stopPropagation();
              setShowMembers(true);
            }}
          >
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="group relative z-0 hover:z-10 w-8 h-8 rounded-full border-2 border-white bg-zinc-200 overflow-hidden shadow-sm
                   transition-all duration-300 ease-out
                   hover:-translate-y-0.5 hover:scale-105 hover:shadow-md"
              >
                <img
                  src={`https://i.pravatar.cc/150?u=${project.id}-${i}`}
                  alt="Member"
                  className="w-full h-full object-cover"
                />
              </div>
            ))}

            <div
              className="group relative z-0 hover:z-10 w-8 h-8 rounded-full border-2 border-white
                 bg-linear-to-r from-blue-500/10 to-indigo-500/10
                 flex items-center justify-center text-[10px] font-bold text-blue-600
                 shadow-sm backdrop-blur-sm
                 transition-all duration-300 ease-out
                 hover:-translate-y-0.5 hover:scale-105 hover:shadow-md"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              15+
            </div>
          </div>

          <div className="text-[11px] font-semibold text-zinc-500 bg-zinc-50/50 px-2 py-0.5 rounded-full">
            2d ago
          </div>
        </div>
      </div>

      {showMembers && (
        <ProjectMembersList
          projectId={project.id}
          members={members}
          onClose={() => setShowMembers(false)}
        />
      )}
    </Card>
  );
};
