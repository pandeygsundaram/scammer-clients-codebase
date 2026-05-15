"use client";

import { useBudgetStore } from "@/store/useBudgetStore";
import type { BudgetList } from "./budgetTypes";
import { Pencil, Trash2, Share2, Download, CheckSquare } from "lucide-react";
import { Button } from "@/components/ui/button";

const STATUS_BADGE: Record<BudgetList["status"], { label: string; color: string }> = {
  planning: { label: "Planning", color: "bg-[#E41D1D]" },
  "in-progress": { label: "In progress", color: "bg-blue-600" },
  completed: { label: "Completed", color: "bg-green-500" },
};

const AVATAR_COLORS = [
  "bg-purple-400",
  "bg-blue-400",
  "bg-green-400",
  "bg-orange-400",
  "bg-pink-400",
];

function formatDate(dateStr: string) {
  try {
    const d = new Date(dateStr);
    const now = new Date();
    const isToday =
      d.getDate() === now.getDate() &&
      d.getMonth() === now.getMonth() &&
      d.getFullYear() === now.getFullYear();
    const time = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    return isToday ? `Today ${time}` : d.toLocaleDateString([], { day: "2-digit", month: "short", year: "numeric" });
  } catch {
    return dateStr;
  }
}

interface BudgetCardProps {
  list: BudgetList;
  onClick: () => void;
}

function BudgetCard({ list, onClick }: BudgetCardProps) {
  const badge = STATUS_BADGE[list.status];
  const photos = list.memberPhotos ?? [];
  const totalMembers = list.collaboratorCount ?? 0;
  const displayPhotos = photos.slice(0, 3);
  const overflow = totalMembers > 3 ? totalMembers - 3 : photos.length > 3 ? photos.length - 3 : 0;

  return (
    <div
      onClick={onClick}
      className="relative cursor-pointer"
    >
      {/* Corner status ribbon — z-0, sits behind the card body */}
      <div className="absolute top-0 left-0 right-0 flex z-0 ">
        <div className="flex-1" />
        <span
          className={`text-white text-[11px] font-semibold px-5 py-2  ${badge.color} `}
          style={{ clipPath: "polygon(20px 0, 100% 0, 100% 100%, 0 100%)" }}
        >
            <span className="-translate-y-1.5 inline-block">
              {badge.label}
            </span>
        </span>
      </div>

      {/* Card body — z-10 so it sits in front, rounded corners fully visible */}
      <div className="relative z-10 bg-white rounded-2xl shadow-md p-4 pt-6 mt-5">
        {/* Avatar + name + amount */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-14 h-14 rounded-full border-[3px] border-blue-500 overflow-hidden shrink-0">
            {list.imageUrl ? (
              <img src={list.imageUrl} alt={list.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                <span className="text-xl font-bold text-gray-500">{list.name.charAt(0)}</span>
              </div>
            )}
          </div>
          <span className="font-bold text-base text-gray-900 flex-1 leading-tight">{list.name}</span>
          <span className="bg-blue-600 text-white text-sm font-bold px-4 py-2 rounded-full whitespace-nowrap shrink-0">
            {list.totalBudget ?? "15 Crore"}
          </span>
        </div>

        {/* Meta */}
        <p className="text-sm text-gray-500 mb-1">{list.agency || "—"}</p>
        <p className="text-sm text-gray-400 mb-1">{formatDate(list.createdAt)}</p>
        <p className="text-sm text-gray-400 mb-4">{list.designation || "—"}</p>

        {/* Divider */}
        <div className="border-t border-gray-100 mb-4" />

        {/* Cast/crew avatars */}
        <div className="flex items-center gap-1">
          <div className="flex -space-x-3">
            {displayPhotos.length > 0
              ? displayPhotos.map((photo, i) => (
                  <div key={i} className="w-9 h-9 rounded-full border-2 border-white overflow-hidden">
                    <img src={photo} alt="" className="w-full h-full object-cover" />
                  </div>
                ))
              : Array.from({ length: Math.min(3, totalMembers || 3) }).map((_, i) => (
                  <div
                    key={i}
                    className={`w-9 h-9 rounded-full border-2 border-white ${AVATAR_COLORS[i % AVATAR_COLORS.length]} flex items-center justify-center`}
                  >
                    <span className="text-[10px] text-white font-bold">U</span>
                  </div>
                ))}
          </div>
          {overflow > 0 && (
            <div className="w-9 h-9 rounded-full border-2 border-blue-500 flex items-center justify-center ml-1">
              <span className="text-xs text-blue-600 font-bold">{overflow}+</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function BudgetHomeCards({ searchQuery = "" }: { searchQuery?: string }) {
  const { lists, setActiveList, setView } = useBudgetStore();
  const filtered = searchQuery.trim()
    ? lists.filter((l) => l.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : lists;

  return (
    <div className="flex flex-col flex-1 bg-[#F5F6FA] min-h-0">
      {/* Top action bar */}
      {/* <div className="p-4" > */}

      
      {/* <div className="flex items-center  justify-end gap-2 px-6 py-3 bg-white border-b border-gray-100">
        {[
          { icon: <Pencil className="w-4 h-4" />, title: "Edit" },
          { icon: <Download className="w-4 h-4" />, title: "Download" },
          { icon: <Trash2 className="w-4 h-4" />, title: "Delete" },
          { icon: <CheckSquare className="w-4 h-4" />, title: "Approve" },
          { icon: <Share2 className="w-4 h-4" />, title: "Share" },
        ].map(({ icon, title }) => (
          <Button key={title} variant="outline" size="icon" title={title}>
            {icon}
          </Button>
        ))}
        <Button className="bg-blue-500 hover:bg-blue-600 ml-2">
          <Share2 className="w-4 h-4" />
          Share
        </Button>
      </div> */}
      {/* </div> */}
        <div className="p-10">

        

      {/* Cards grid */}
      <div className="flex-1 bg-white p-10 rounded-xl  overflow-y-auto px-16 py-10">
        {filtered.length === 0 ? (
          <div className="flex items-center justify-center h-64 text-gray-400 text-sm">
            {searchQuery.trim() ? `No results for "${searchQuery}"` : "No budget lists yet."}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-30 max-w-7xl mx-auto w-full">
            {filtered.map((list) => (
              <BudgetCard
                key={list.id}
                list={list}
                onClick={() => {
                  setActiveList(list.id);
                  setView("line-items");
                }}
              />
            ))}
          </div>
        )}
      </div>

        </div>

    </div>
  );
}
