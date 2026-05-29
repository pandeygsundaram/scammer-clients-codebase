"use client";

import { useState } from "react";
import { useBudgetStore } from "@/store/useBudgetStore";
import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";
import type { BudgetList } from "./budgetTypes";
import {
  MoreVertical,
  Lock,
  LockOpen,
  List,
  CalendarDays,
  Plus,
} from "lucide-react";
import { BudgetListActionsMenu } from "./BudgetListActionsMenu";
import { BudgetListNameDialog } from "./BudgetListNameDialog";
import { BudgetListDeleteDialog } from "./BudgetListDeleteDialog";

/**
 * Status → corner-ribbon styling. Labels and colours track the reference
 * cards: PLANNING uses amber with dark text; FINISHED (completed) uses
 * green with dark text. Each entry also drives the lock-state icon below.
 */
const STATUS_BADGE: Record<
  BudgetList["status"],
  {
    label: string;
    color: string;
    foldColor: string;
    textColor: string;
    locked: boolean;
  }
> = {
  planning: {
    label: "Planning",
    color: "bg-[#FACC15]",
    foldColor: "bg-[#CA8A04]", // amber-700, darker shade for the ribbon fold
    textColor: "text-gray-900",
    locked: true,
  },
  "in-progress": {
    label: "In Progress",
    color: "bg-blue-600",
    foldColor: "bg-blue-900",
    textColor: "text-white",
    locked: false,
  },
  completed: {
    label: "Finished",
    color: "bg-[#34D399]",
    foldColor: "bg-emerald-700",
    textColor: "text-gray-900",
    locked: false,
  },
};

function formatRelative(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return iso;
  const seconds = Math.floor((Date.now() - then) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
  return new Date(iso).toLocaleDateString([], {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/**
 * Format a numeric/string budget total as an Indian-locale grouped
 * number with no trailing decimals (so "10000.00" → "10,000"). Returns
 * "-" when the value is missing, NaN, or zero - the design uses the
 * dash as the empty-slot indicator for category subtotals that haven't
 * been allocated yet.
 */
function formatAmount(value?: string | number): string {
  if (value === undefined || value === null || value === "") return "-";
  const num = typeof value === "number" ? value : Number(value);
  if (Number.isNaN(num) || num === 0) return "-";
  return num.toLocaleString("en-IN", { maximumFractionDigits: 0 });
}

interface BudgetCardProps {
  list: BudgetList;
  onClick: () => void;
  onEditName: (listId: string) => void;
  onDelete: (listId: string) => void;
}

function BudgetCard({ list, onClick, onEditName, onDelete }: BudgetCardProps) {
  const badge = STATUS_BADGE[list.status];

  // All five aggregate fields come straight off `list` now - the store
  // captures them from the backend response when present. Lists that
  // haven't been edited yet (no items / no shooting days) gracefully
  // fall back to "-" / 0 in the UI.
  const castCrewAmount = list.castCrewAmount;
  const rentalAmount = list.rentalAmount;
  const marketingAmount = list.marketingAmount;
  const itemsCount = list.itemsCount ?? 0;
  const shootingDaysCount = list.shootingDaysCount ?? 0;
  // Explicit `locked` from data wins over the status-derived default.
  const isLocked = list.locked ?? badge.locked;

  // Bottom row toggles between "Last edited <relative>" (when the list
  // has an updatedAt or has any activity) and "Created <DD Mon YYYY>"
  // (for fresh / empty lists), mirroring the reference cards.
  const hasActivity =
    !!list.updatedAt || itemsCount > 0 || shootingDaysCount > 0;
  const createdDate = new Date(list.createdAt);
  const createdLabel = Number.isNaN(createdDate.getTime())
    ? list.createdAt
    : createdDate.toLocaleDateString([], {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
  const bottomLabel = hasActivity
    ? `Last edited ${formatRelative(list.updatedAt ?? list.createdAt)}`
    : `Created ${createdLabel}`;

  return (
    <div onClick={onClick} className="relative cursor-pointer max-w-[320px]">
      {/* Card body. `overflow-hidden` + `rounded-2xl` together clip the
          ribbon's top-right corner to match the card's curve — that's
          where the ribbon gets its rounded top-right "for free". */}
      <div className="relative bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden">
        {/* Corner status ribbon. Shape:
              - Top edge: straight (rounded top-right corner comes from
                the parent's overflow-hidden + rounded-2xl).
              - Right edge: full height.
              - Bottom edge: slanted from upper-LEFT to lower-RIGHT.
              - Left edge: short.
            clipPath polygon (clockwise from top-left): top-left at (0,0),
            top-right at (100%,0), bottom-right at (100%,100%), and
            bottom-left lifted to ~65% so the bottom edge slopes down-right. */}
        <div className="absolute top-0 right-0 z-20">
          <span
            className={`block ${badge.textColor} text-[11px] font-bold tracking-wider px-6 pt-1.5 pb-2 ${badge.color}`}
            style={{ clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 65%)" }}
          >
            <span className="uppercase">{badge.label}</span>
          </span>
        </div>

        <div className="pt-8 p-5">
        {/* Header: Allocated total + 3-dots menu */}
        <div className="flex items-start justify-between mb-5">
          <div>
            <div className="text-3xl font-bold text-gray-900 leading-none tracking-tight">
              ₹ {formatAmount(list.totalBudget)}
            </div>
            <div className="text-xs text-gray-500 mt-1.5">Allocated Total</div>
          </div>
          <BudgetListActionsMenu
            listId={list.id}
            onEditName={onEditName}
            onDelete={onDelete}
            trigger={
              <button
                type="button"
                aria-label="Card actions"
                onClick={(e) => e.stopPropagation()}
                className="p-1 -mt-1 -mr-1 text-gray-400 hover:text-gray-700 transition cursor-pointer"
              >
                <MoreVertical className="w-5 h-5" />
              </button>
            }
          />
        </div>

        {/* List name + lock state. Uses the explicit `list.locked` from
            the backend when present, else the status-derived default
            (Planning ⇒ locked, Finished ⇒ unlocked). */}
        <div className="flex items-center justify-between mb-2.5">
          <h3 className="text-lg font-bold text-gray-900 truncate pr-2">
            {list.name}
          </h3>
          {isLocked ? (
            <Lock className="w-4 h-4 text-red-500 shrink-0" />
          ) : (
            <LockOpen className="w-4 h-4 text-emerald-500 shrink-0" />
          )}
        </div>

        <div className="border-t border-gray-100 mb-3" />

        {/* Category breakdown */}
        <div className="flex flex-col gap-1.5 mb-3.5 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-700">Cast & Crew</span>
            <span className="font-semibold text-gray-900">
              ₹ {formatAmount(castCrewAmount)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-700">Rental</span>
            <span className="font-semibold text-gray-900">
              ₹ {formatAmount(rentalAmount)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-700">Marketing</span>
            <span className="font-semibold text-gray-900">
              ₹ {formatAmount(marketingAmount)}
            </span>
          </div>
        </div>

        {/* Items + Shooting Days summary */}
        <div className="flex items-center gap-5 mb-3 text-sm">
          <div className="flex items-center gap-1.5">
            <List className="w-4 h-4 text-blue-500" />
            <span>
              <strong className="text-gray-900 font-bold">{itemsCount}</strong>{" "}
              <span className="text-gray-500">Items</span>
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <CalendarDays className="w-4 h-4 text-blue-500" />
            <span>
              <strong className="text-gray-900 font-bold">
                {shootingDaysCount}
              </strong>{" "}
              <span className="text-gray-500">Shooting Days</span>
            </span>
          </div>
        </div>

        <div className="border-t border-gray-100 mb-2.5" />

        {/* Last edited (active list) OR Created (fresh list) */}
        <div className="flex items-center gap-1.5 text-xs text-gray-400">
          <CalendarDays className="w-3.5 h-3.5" />
          <span>{bottomLabel}</span>
        </div>
        </div>
      </div>
    </div>
  );
}

export default function BudgetHomeCards({
  searchQuery = "",
}: {
  searchQuery?: string;
}) {
  const { lists, setActiveList, setView, addList, updateList, deleteList } =
    useBudgetStore();
  const movieId = useSelectedMovieId();
  const [createOpen, setCreateOpen] = useState(false);
  // Tracks which list is being renamed; `null` means the edit dialog is
  // closed. We render a single shared dialog instance for both modes.
  const [editingListId, setEditingListId] = useState<string | null>(null);
  // Same pattern for the delete confirmation — single shared dialog,
  // driven by whichever list's kebab opened it.
  const [deletingListId, setDeletingListId] = useState<string | null>(null);

  const filtered = searchQuery.trim()
    ? lists.filter((l) =>
        l.name.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : lists;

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

  return (
      <div className="flex flex-col flex-1 bg-[#F5F6FA] min-h-0 overflow-y-auto">
          <div className="mx-auto w-full flex flex-col flex-1 min-h-full">
              {/* Page header */}
              <div className="flex items-center justify-between mb-8 bg-white px-6 py-4">
                  <h1 className="text-3xl font-bold text-gray-900">
                      Budget Overviews
                  </h1>
                  <div className="flex items-center gap-3">
                      <button
                          type="button"
                          onClick={() => setCreateOpen(true)}
                          className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg px-5 py-2 text-sm font-semibold transition cursor-pointer"
                      >
                          New Budget
                          <Plus className="w-4 h-4" />
                      </button>
                  </div>
              </div>
              {/* Body wrapper grows to fill the remaining viewport so the
                  white surface below reaches the bottom of the screen
                  even when there are only a few cards. */}
              <div className="px-6 pb-6 flex-1 flex flex-col">
              {/* Cards grid — wrapped in a white container that sits on
                  the gray dashboard background (matches the previous
                  list view). The cards themselves keep their own
                  shadow + rounded edges on top of this white surface. */}
              {filtered.length > 0 && (
                  <div className="bg-white rounded-2xl p-6 shadow-sm flex-1">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-6">
                          {filtered.map((list) => (
                              <BudgetCard
                                  key={list.id}
                                  list={list}
                                  onClick={() => {
                                      setActiveList(list.id);
                                      setView("line-items");
                                  }}
                                  onEditName={(id) => setEditingListId(id)}
                                  onDelete={(id) => setDeletingListId(id)}
                              />
                          ))}
                      </div>
                  </div>
              )}

              {/* Empty-state message when a search query returns nothing. */}
              {searchQuery.trim() && filtered.length === 0 ? (
                  <div className="bg-white rounded-2xl flex items-center justify-center text-gray-400 text-sm shadow-sm flex-1">
                      No results for &ldquo;{searchQuery}&rdquo;
                  </div>
              ) : null}
            </div>
          </div>

          {/* Create-list dialog — shared component, identical UX as the
              sidebar's "+ Add" button. */}
          <BudgetListNameDialog
              open={createOpen}
              onOpenChange={setCreateOpen}
              mode="create"
              onSubmit={handleCreate}
          />

          {/* Edit-list dialog — opens from each card's 3-dots Edit Name
              action. Uses the same shared component, just in edit mode. */}
          <BudgetListNameDialog
              open={!!editingList}
              onOpenChange={(open) => !open && setEditingListId(null)}
              mode="edit"
              initialName={editingList?.name ?? ""}
              onSubmit={(name) =>
                  editingList ? updateList(editingList.id, name) : false
              }
          />

          {/* Delete-list confirmation — opens from each card's 3-dots
              Delete action. */}
          <BudgetListDeleteDialog
              open={!!deletingList}
              onOpenChange={(open) => !open && setDeletingListId(null)}
              listName={deletingList?.name ?? ""}
              onConfirm={() =>
                  deletingList ? deleteList(deletingList.id) : false
              }
          />
      </div>
  );
}
