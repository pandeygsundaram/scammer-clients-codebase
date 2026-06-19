"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import {
  Plus,
  MoreHorizontal,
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
  ChevronDown,
} from "lucide-react";
import { useBudgetStore } from "@/store/useBudgetStore";
import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";
import type { BudgetView } from "./budgetTypes";
import { BudgetListActionsMenu } from "./BudgetListActionsMenu";
import { BudgetListNameDialog } from "./BudgetListNameDialog";
import { BudgetListDeleteDialog } from "./BudgetListDeleteDialog";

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
 * `/budget/marketing/<suffix>` page; leaves with `suffix: null` are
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
  const {
    lists,
    activeListId,
    currentView,
    setActiveList,
    setView,
    addList,
    updateList,
    deleteList,
  } = useBudgetStore();
  const movieId = useSelectedMovieId();
  const pathname = usePathname();
  const router = useRouter();
  const [marketingOpen, setMarketingOpen] = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  // Tracks which list is being renamed; null means the edit dialog is
  // closed. Shared between every list row's 3-dots Edit Name action.
  const [editingListId, setEditingListId] = useState<string | null>(null);
  // Same pattern for the destructive delete confirmation.
  const [deletingListId, setDeletingListId] = useState<string | null>(null);

  async function handleCreate(name: string) {
    const id = await addList(name, movieId);
    setActiveList(id);
    setView("line-items");
    return !!id;
  }

  const editingList = editingListId
    ? lists.find((l) => l.id === editingListId)
    : undefined;
  const deletingList = deletingListId
    ? lists.find((l) => l.id === deletingListId)
    : undefined;

  if (collapsed) {
    return (
      <aside
        className="w-[52px] flex-shrink-0 bg-white border-r border-gray-100 flex flex-col items-center pt-4 gap-4 sticky top-14 h-[calc(100vh-3.5rem)] self-start"
        style={{ overscrollBehavior: "contain" }}
      >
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
    <aside
      className="w-[200px] flex-shrink-0 bg-white border-r border-gray-100 flex flex-col sticky top-14 h-[calc(100vh-3.5rem)] self-start"
      style={{ overscrollBehavior: "contain" }}
    >
      {/* Budget Planning button - resets to the dashboard cards view (the
          "all budgets" overview), not the line-items detail of whichever
          list happens to be active. */}
      <div className="p-3 border-b border-gray-100 flex items-center justify-between">
        <button
          onClick={() => {
            setView("home");
            if (pathname !== "/budget/dashboard") {
              router.push("/budget/dashboard");
            }
          }}
          className="flex-1 bg-blue-500 hover:bg-blue-600 text-white text-xs font-semibold py-2 px-3 rounded-lg transition cursor-pointer text-left"
        >
          Budget Planning
        </button>
        <button
          onClick={() => setCollapsed(true)}
          className="ml-2 p-1 rounded hover:bg-gray-100 transition cursor-pointer shrink-0"
        >
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      </div>

      {/* Budget Lists - section header with inline "+ Add" button.
          The section is always expanded; per the latest design we no
          longer collapse the list. */}
      <div className="p-3 border-b border-gray-100">
        <div className="flex items-center justify-between mb-2 px-1">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
            Budget Lists ({lists.length})
          </span>
          <button
            onClick={() => setCreateOpen(true)}
            className="flex items-center gap-0.5 text-[11px] font-semibold text-blue-500 hover:text-blue-600 transition cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            Add
          </button>
        </div>

        {/* Rows are capped at five visible (≈ 5 × 36px row + 4 × 6px gap
            = 204px). Anything above that scrolls inside this container,
            leaving the Filter By section below at its natural size. */}
        <div
          className="flex flex-col gap-1.5 max-h-[220px] overflow-y-auto pr-1"
          style={{ overscrollBehavior: "contain" }}
        >
          {lists.map((list) => {
            // A list row is highlighted only when the user is actively
            // viewing that list — on the dashboard route, and the current
            // view is one of the list-scoped views (line-items / day-wise
            // / compare). On filter panels (cast-crew, marketing, rental)
            // the active list stays in the store but no row should show
            // as selected.
            const isListView =
              currentView === "line-items" ||
              currentView === "day-wise" ||
              currentView === "compare";
            const isOnDashboardRoute = pathname === "/budget/dashboard";
            const rowActive =
              activeListId === list.id && isOnDashboardRoute && isListView;
            // Opening a list always switches to the dashboard's line-items
            // view, even if the user is currently on a marketing media page.
            // Without the navigation, the store change has no visible effect
            // outside the dashboard route.
            const openList = () => {
              setActiveList(list.id);
              setView("line-items");
              if (pathname !== "/budget/dashboard") {
                router.push("/budget/dashboard");
              }
            };

            return (
              <div
                key={list.id}
                role="button"
                tabIndex={0}
                onClick={openList}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openList();
                  }
                }}
                className={`flex items-center justify-between w-full rounded-lg text-sm font-medium transition cursor-pointer ${
                  rowActive
                    ? "bg-blue-50 text-blue-600"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                <span className="flex-1 min-w-0 truncate pl-3 py-2">
                  {list.name}
                </span>
                <BudgetListActionsMenu
                  listId={list.id}
                  onEditName={(id) => setEditingListId(id)}
                  onDelete={(id) => setDeletingListId(id)}
                  trigger={
                    <button
                      type="button"
                      aria-label="List actions"
                      onClick={(e) => e.stopPropagation()}
                      className="px-2 py-2 text-gray-400 hover:text-gray-700 transition cursor-pointer"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                  }
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Production Articles */}
      <div
        className="p-3 flex-1 overflow-y-auto"
        style={{ overscrollBehavior: "contain" }}
      >
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
          Production Articles
        </p>
        {FILTER_ITEMS.map(({ label, view }) => {
          // Only Marketing tracks an `open` state (it expands to a sub-nav).
          // Cast & Crew / Rental are simple view-switches with no children,
          // so their chevron disclosure was removed per the design.
          const isMarketing = view === "marketing";
          const isOpen = isMarketing ? marketingOpen : false;
          // Marketing itself has no page — clicking it only toggles the
          // sub-nav, never navigates. Its "active" highlight is therefore
          // tied to actually being on one of its sub-routes; merely
          // expanding the section does not count as "active", because
          // no marketing content is on screen yet.
          const isOnMarketingRoute = pathname.startsWith("/budget/marketing/");
          const isOnDashboard = pathname === "/budget/dashboard";
          // For Production Articles / Rental: `currentView` is a store
          // value that only drives the dashboard's main panel. So we must
          // only honor it as the highlight when the user is actually on
          // the dashboard route — otherwise a stale `currentView` left
          // over from a previous panel selection keeps showing as active
          // while the user is browsing marketing sub-pages.
          const isActive = isMarketing
            ? isOnMarketingRoute
            : isOnDashboard && currentView === view;

          return (
            <div key={view} className="mb-1.5">
              <button
                onClick={() => {
                  if (isMarketing) {
                    // Toggle only — clicking Marketing must never load a
                    // page; only the sub-items navigate.
                    setMarketingOpen((v) => !v);
                    return;
                  }
                  // Production Articles / Rental drive the dashboard's
                  // main panel via `currentView`. Setting the view alone
                  // does nothing visible from a marketing sub-route, so
                  // we also push back to the dashboard when needed
                  // (mirrors `openList` for the Budget List rows).
                  setView(view);
                  if (!isOnDashboard) {
                    router.push("/budget/dashboard");
                  }
                }}
                className={`flex items-center justify-between w-full px-3 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
                  isActive
                    ? "bg-blue-50 text-blue-600"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                <span>{label}</span>
                {isMarketing && (
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                )}
              </button>

              {/* Media sub-nav, grouped per the design. Only when Marketing
                  is open AND a movie is selected (links are project-scoped). */}
              {view === "marketing" && isOpen && movieId && (
                <div className="mt-1 ml-2 pl-2 border-l border-gray-200 flex flex-col">
                  {MARKETING_MEDIA.map((group) => (
                    <div key={group.heading} className="mt-2 first:mt-1">
                      <p className="px-2.5 pb-1 text-[12px] font-semibold text-gray-400 uppercase tracking-wide">
                        {group.heading}
                      </p>
                      <div className="flex flex-col gap-0.5">
                        {group.items.map(({ icon: Icon, label: childLabel, suffix }) => {
                          const href = suffix ? `/budget/marketing/${suffix}` : "#";
                          const active = !!suffix && pathname === href;
                          const disabled = !suffix;
                          return (
                            <Link
                              key={childLabel}
                              href={href}
                              aria-disabled={disabled || undefined}
                              onClick={disabled ? (e) => e.preventDefault() : undefined}
                              className={`flex items-center gap-2 px-2.5 py-1.5 rounded-md text-[14px] transition ${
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

      {/* Create + Edit list dialogs — both share the same component
          (identical UI per the design); mode differs. */}
      <BudgetListNameDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        mode="create"
        onSubmit={handleCreate}
      />
      <BudgetListNameDialog
        open={!!editingList}
        onOpenChange={(open) => !open && setEditingListId(null)}
        mode="edit"
        initialName={editingList?.name ?? ""}
        onSubmit={(name) =>
          editingList ? updateList(editingList.id, name) : false
        }
      />

      {/* Delete confirmation — destructive, so the user has to confirm
          before the row disappears. */}
      <BudgetListDeleteDialog
        open={!!deletingList}
        onOpenChange={(open) => !open && setDeletingListId(null)}
        listName={deletingList?.name ?? ""}
        onConfirm={() =>
          deletingList ? deleteList(deletingList.id) : false
        }
      />
    </aside>
  );
}
