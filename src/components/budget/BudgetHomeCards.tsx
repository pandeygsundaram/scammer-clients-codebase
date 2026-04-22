"use client";

import { useBudgetStore } from "@/store/useBudgetStore";
import type { BudgetList } from "./budgetTypes";
import { Pencil, Trash2, Share2, Download, CheckSquare, BarChart2 } from "lucide-react";

const STATUS_BADGE: Record<BudgetList["status"], { label: string; color: string }> = {
  planning: { label: "Planning", color: "bg-red-500" },
  "in-progress": { label: "In progress", color: "bg-blue-500" },
  completed: { label: "Completed", color: "bg-green-500" },
};

const AVATAR_COLORS = [
  "bg-purple-400",
  "bg-blue-400",
  "bg-green-400",
  "bg-orange-400",
  "bg-pink-400",
];

export default function BudgetHomeCards() {
  const { lists, setActiveList, setView } = useBudgetStore();

  return (
    <div className="flex flex-col flex-1 bg-[#F5F6FA] min-h-0">
      {/* Top action bar */}
      <div className="flex items-center justify-end gap-2 px-6 py-3 bg-white border-b border-gray-100">
        {[
          { icon: <Pencil className="w-4 h-4" />, title: "Edit" },
          { icon: <Download className="w-4 h-4" />, title: "Download" },
          { icon: <Trash2 className="w-4 h-4" />, title: "Delete" },
          { icon: <CheckSquare className="w-4 h-4" />, title: "Approve" },
          { icon: <Share2 className="w-4 h-4" />, title: "Share" },
        ].map(({ icon, title }) => (
          <button
            key={title}
            title={title}
            className="p-2 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition cursor-pointer"
          >
            {icon}
          </button>
        ))}
        <button className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold px-4 py-2 rounded-lg transition cursor-pointer ml-2">
          <Share2 className="w-4 h-4" />
          Share
        </button>
      </div>

      {/* Cards grid */}
      <div className="flex-1 overflow-y-auto p-6">
        {lists.length === 0 ? (
          <div className="flex items-center justify-center h-64 text-gray-400 text-sm">
            No budget lists yet. Create one from the sidebar.
          </div>
        ) : (
          <div className="grid grid-cols-2 xl:grid-cols-3 gap-5">
            {lists.map((list) => {
              const badge = STATUS_BADGE[list.status];
              return (
                <div
                  key={list.id}
                  onClick={() => {
                    setActiveList(list.id);
                    setView("line-items");
                  }}
                  className="bg-white rounded-2xl border border-gray-100 p-5 cursor-pointer hover:shadow-md transition group"
                >
                  {/* Status badge */}
                  <div className="flex justify-end mb-3">
                    <span className={`text-[10px] font-bold text-white px-2.5 py-0.5 rounded-full ${badge.color}`}>
                      {badge.label}
                    </span>
                  </div>

                  {/* Avatar + name + amount */}
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-xl bg-gray-200 flex items-center justify-center flex-shrink-0">
                      <span className="text-lg font-bold text-gray-500">{list.name.charAt(0)}</span>
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-gray-900">{list.name}</p>
                      <span className="text-xs bg-blue-100 text-blue-600 font-semibold px-2 py-0.5 rounded-full">
                        15 Crore
                      </span>
                    </div>
                  </div>

                  {/* Meta */}
                  <p className="text-xs text-gray-500 mb-0.5">{list.agency}</p>
                  <p className="text-xs text-gray-400 mb-0.5">Today {list.createdAt.split(",")[1] ?? "07:19 AM"}</p>
                  <p className="text-xs text-gray-400 mb-4">{list.designation}</p>

                  {/* Collaborator avatars */}
                  <div className="flex items-center gap-1">
                    <div className="flex -space-x-2">
                      {Array.from({ length: Math.min(4, list.collaboratorCount ?? 4) }).map((_, i) => (
                        <div
                          key={i}
                          className={`w-6 h-6 rounded-full border-2 border-white ${AVATAR_COLORS[i % AVATAR_COLORS.length]} flex items-center justify-center`}
                        >
                          <span className="text-[8px] text-white font-bold">U</span>
                        </div>
                      ))}
                    </div>
                    {(list.collaboratorCount ?? 0) > 4 && (
                      <span className="text-[10px] text-gray-500 font-medium ml-1">
                        {list.collaboratorCount! - 4}+
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
