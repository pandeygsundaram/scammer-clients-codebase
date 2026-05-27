"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import {
  ChevronDown,
  ChevronUp,
  Plus,
  Settings,
  Newspaper,
  BookOpen,
  Radio,
  Tv,
  Video,
  Search,
  Instagram,
  Package,
  Star,
  TrendingUp,
  Ticket,
} from "lucide-react";
import { useBudgetStore } from "@/store/useBudgetStore";
import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";
import type { BudgetView } from "./budgetTypes";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const FILTER_ITEMS: { label: string; view: BudgetView }[] = [
  { label: "Cast & Crew", view: "cast-crew" },
  { label: "Rental", view: "rental" },
  { label: "Marketing", view: "marketing" },
];

/**
 * Media sub-nav shown under the project Budget → Marketing filter.
 *
 * Grouped per the team's spec (Print / Broadcast / OTT / Paid / Public
 * Presence & SEO). Each leaf with a real route links to the existing
 * `/script/[movieId]/<suffix>` page; leaves with `suffix: null` are
 * placeholders (not wired yet) and render as disabled.
 */
type MediaLeaf = { icon: LucideIcon; label: string; suffix: string | null };
type MediaGroup = { heading: string; items: MediaLeaf[] };

const MARKETING_MEDIA: MediaGroup[] = [
  {
    heading: "Print Media",
    items: [
      { icon: Newspaper, label: "Newspaper", suffix: "print-media/newspaper" },
      { icon: BookOpen, label: "Magazines", suffix: "print-media/magazines" },
    ],
  },
  {
    heading: "Broadcast Media",
    items: [
      { icon: Radio, label: "Radio", suffix: "broadcast-media/radio-ad" },
      { icon: Tv, label: "TV", suffix: "broadcast-media/tv-ad" },
    ],
  },
  {
    heading: "OTT Streaming Advertisements",
    items: [
      // TODO: wire route once it exists.
      { icon: Video, label: "OTT Streaming Ads", suffix: null },
    ],
  },
  {
    heading: "Paid Advertisement",
    items: [
      // TODO: wire Search Ads / Streaming Ads / Misc Ads once routes exist.
      { icon: Search, label: "Search Ads", suffix: null },
      { icon: Instagram, label: "Social Media Ads", suffix: "social-media" },
      { icon: Video, label: "Streaming Ads", suffix: null },
      { icon: Package, label: "Misc Ads", suffix: null },
    ],
  },
  {
    heading: "Public Presence & SEO",
    items: [
      // TODO: wire routes once they exist.
      { icon: Star, label: "Public Reputation", suffix: null },
      { icon: TrendingUp, label: "SEO", suffix: null },
      { icon: Ticket, label: "Ticketing Platforms", suffix: null },
    ],
  },
];

export default function BudgetSidebar() {
  const { lists, activeListId, currentView, setActiveList, setView, addList } =
    useBudgetStore();
  const movieId = useSelectedMovieId();
  const pathname = usePathname();
  const [listsOpen, setListsOpen] = useState(true);
  const [castOpen, setCastOpen] = useState(true);
  const [rentalOpen, setRentalOpen] = useState(true);
  const [marketingOpen, setMarketingOpen] = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");

  async function handleCreate() {
    if (!newName.trim()) return;
    const id = await addList(newName.trim(), movieId);
    setActiveList(id);
    setView("line-items");
    setNewName("");
    setCreateOpen(false);
  }

  if (collapsed) {
    return (
      <aside className="w-[52px] flex-shrink-0 bg-white border-r border-gray-100 flex flex-col items-center pt-4 gap-4">
        <button
          onClick={() => setCollapsed(false)}
          className="p-2 rounded-lg hover:bg-gray-100 transition cursor-pointer"
        >
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </aside>
    );
  }

  return (
    <aside className="w-[200px] flex-shrink-0 bg-white border-r border-gray-100 flex flex-col">
      {/* All Department button */}
      <div className="p-3 border-b border-gray-100 flex items-center justify-between">
        <button
          onClick={() => setView("line-items")}
          className="flex-1 bg-blue-500 hover:bg-blue-600 text-white text-xs font-semibold py-2 px-3 rounded-lg transition cursor-pointer text-left"
        >
          All Department (50)
        </button>
        <button
          onClick={() => setCollapsed(true)}
          className="ml-2 p-1 rounded hover:bg-gray-100 transition cursor-pointer flex-shrink-0"
        >
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      </div>

      {/* Budget Lists */}
      <div className="p-3 border-b border-gray-100">
        <button
          onClick={() => setListsOpen((v) => !v)}
          className="flex items-center justify-between w-full mb-2 cursor-pointer"
        >
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
            Budget Lists
          </span>
          {listsOpen ? (
            <ChevronUp className="w-3 h-3 text-gray-400" />
          ) : (
            <ChevronDown className="w-3 h-3 text-gray-400" />
          )}
        </button>

        {listsOpen && (
          <div className="flex flex-col gap-1.5">
            {lists.map((list) => (
              <button
                key={list.id}
                onClick={() => {
                  setActiveList(list.id);
                  setView("line-items");
                }}
                className={`flex items-center justify-between w-full px-3 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
                  activeListId === list.id && currentView !== "home"
                    ? "bg-blue-50 text-blue-600"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                <span className="truncate">{list.name}</span>
                <ChevronDown className="w-3 h-3 flex-shrink-0 ml-1" />
              </button>
            ))}

            <button
              onClick={() => setCreateOpen(true)}
              className="flex items-center gap-1.5 text-xs text-blue-500 hover:text-blue-600 font-medium mt-1 cursor-pointer px-1"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Budget List
            </button>
          </div>
        )}
      </div>

      {/* Filter by */}
      <div className="p-3 flex-1 overflow-y-auto">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
          Filter by
        </p>
        {FILTER_ITEMS.map(({ label, view }) => {
          const isOpen =
            view === "cast-crew"
              ? castOpen
              : view === "rental"
              ? rentalOpen
              : marketingOpen;
          const toggle =
            view === "cast-crew"
              ? setCastOpen
              : view === "rental"
              ? setRentalOpen
              : setMarketingOpen;

          return (
            <div key={view} className="mb-1.5">
              <button
                onClick={() => {
                  toggle((v) => !v);
                  setView(view);
                }}
                className={`flex items-center justify-between w-full px-3 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
                  currentView === view
                    ? "bg-blue-50 text-blue-600"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                <span>{label}</span>
                {isOpen ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>

              {/* Media sub-nav, grouped per the design. Only when Marketing
                  is open AND a movie is selected (links are project-scoped). */}
              {view === "marketing" && isOpen && movieId && (
                <div className="mt-1 ml-2 pl-2 border-l border-gray-200 flex flex-col">
                  {MARKETING_MEDIA.map((group) => (
                    <div key={group.heading} className="mt-2 first:mt-1">
                      <p className="px-2.5 pb-1 text-[10px] font-semibold text-gray-400 uppercase tracking-wide">
                        {group.heading}
                      </p>
                      <div className="flex flex-col gap-0.5">
                        {group.items.map(({ icon: Icon, label: childLabel, suffix }) => {
                          const href = suffix ? `/script/${movieId}/${suffix}` : "#";
                          const active = !!suffix && pathname === href;
                          const disabled = !suffix;
                          return (
                            <Link
                              key={childLabel}
                              href={href}
                              aria-disabled={disabled || undefined}
                              onClick={disabled ? (e) => e.preventDefault() : undefined}
                              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs transition ${
                                active
                                  ? "bg-blue-50 text-blue-600 font-medium"
                                  : disabled
                                  ? "text-gray-400 cursor-not-allowed"
                                  : "text-gray-600 hover:bg-gray-100"
                              }`}
                            >
                              <Icon className="w-3.5 h-3.5 shrink-0" />
                              <span className="truncate">{childLabel}</span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Settings */}
      <div className="p-3 border-t border-gray-100">
        <button className="flex items-center gap-2 text-gray-400 hover:text-gray-600 transition cursor-pointer">
          <Settings className="w-4 h-4" />
          <span className="text-xs">Settings</span>
        </button>
      </div>

      {/* Create list dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-md p-8 rounded-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-1 h-6 bg-blue-500 rounded-full" />
            <DialogTitle className="text-lg font-semibold text-gray-900">
              Name your budget list
            </DialogTitle>
          </div>
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">List name</label>
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              placeholder="Give a nice name to your list"
            />
          </div>
          <Button onClick={handleCreate} className="w-full bg-blue-500 hover:bg-blue-600 h-11">
            Create Budget List
          </Button>
        </DialogContent>
      </Dialog>
    </aside>
  );
}
