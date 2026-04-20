"use client";

import React from "react";

interface Member {
  name: string;
  role: string;
  avatar: string;
}

interface ProjectMembersListProps {
  projectId: number;
  members: Member[];
  onClose: () => void;
}

export const ProjectMembersList: React.FC<ProjectMembersListProps> = ({
  projectId,
  members,
  onClose,
}) => {
  return (
    <div
      className="absolute inset-0 z-30 bg-white/90 backdrop-blur-sm flex flex-col"
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3 border-b border-zinc-200"
        onClick={(e) => e.stopPropagation()}
      >
        <h4 className="text-sm font-bold text-zinc-900">Project Members</h4>
        <button
          className="text-zinc-500 hover:text-zinc-900"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
        >
          ✕
        </button>
      </div>

      {/* List */}
      <div
        className="flex-1 overflow-y-auto px-4 py-3 space-y-3"
        onClick={(e) => e.stopPropagation()}
      >
        {members.map((member, i) => (
          <div
            key={i}
            className="flex items-center gap-3 p-2 rounded-md hover:bg-zinc-100 transition"
          >
            <img
              src={member.avatar}
              alt={member.name}
              className="w-9 h-9 rounded-full object-cover"
            />

            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-zinc-900 truncate">
                {member.name}
              </p>
              <p className="text-xs text-zinc-500 truncate">{member.role}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
