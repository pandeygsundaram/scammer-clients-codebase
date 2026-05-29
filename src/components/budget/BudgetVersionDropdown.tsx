"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, Plus, Check, X } from "lucide-react";

export interface BudgetListOption {
  id: string;
  name: string;
}

interface BudgetVersionDropdownProps {
  lists: BudgetListOption[];
  activeListId: string | null;
  onSelect: (id: string) => void;
  /**
   * Called when the user submits the inline "Create New Blank Budget"
   * form. Resolve to `true` on success so the dropdown can close.
   * Omit to hide the bottom CTA entirely.
   */
  onCreate?: (name: string) => Promise<boolean> | boolean;
  nameClassName?: string;
}

export default function BudgetVersionDropdown({
  lists,
  activeListId,
  onSelect,
  onCreate,
  nameClassName = "text-xl font-bold text-gray-900",
}: BudgetVersionDropdownProps) {
  const [open, setOpen] = useState(false);
  // `creating` mode: top of the dropdown shows an inline name input
  // with Save / Cancel. Other budget rows render below as plain rows.
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Click-outside closes the popup. Resets the create form as a
  // side-effect of closing so the next open starts clean.
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    if (!open) {
      setCreating(false);
      setNewName("");
    }
  }, [open]);

  const active = lists.find((l) => l.id === activeListId);

  function startCreate() {
    // Suggest a sensible default name the user can immediately Save or
    // type over, mirroring the "New Draft Budget N" pattern in the design.
    setNewName(`New Draft Budget ${lists.length + 1}`);
    setCreating(true);
  }

  function cancelCreate() {
    setCreating(false);
    setNewName("");
  }

  async function handleCreate() {
    const trimmed = newName.trim();
    if (!trimmed || !onCreate || submitting) return;
    setSubmitting(true);
    try {
      const ok = await onCreate(trimmed);
      if (ok) {
        setCreating(false);
        setNewName("");
        setOpen(false);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative" ref={ref}>
      {/* Trigger: the active budget's name + chevron. Click toggles. */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 cursor-pointer group"
      >
        <h2 className={nameClassName}>{active?.name ?? "Select Budget"}</h2>
        <ChevronDown
          className={`w-5 h-5 text-gray-500 group-hover:text-gray-700 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 p-2">
          {/* Inline create-new form. Appears at the top in creating mode
              and replaces the highlight on the active row. */}
          {creating && (
            <div className="px-3 py-3 mb-1 bg-blue-50/50 rounded-xl border border-blue-100">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleCreate();
                  if (e.key === "Escape") cancelCreate();
                }}
                placeholder="Budget name"
                autoFocus
                className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm font-semibold text-gray-900 placeholder:text-gray-300 focus:border-blue-500 focus:outline-none focus:ring-0 transition"
              />
              <div className="flex gap-2 mt-2">
                <button
                  onClick={handleCreate}
                  disabled={!newName.trim() || submitting}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-md transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <Check className="w-3.5 h-3.5" />
                  {submitting ? "Saving..." : "Save"}
                </button>
                <button
                  onClick={cancelCreate}
                  disabled={submitting}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 text-xs font-semibold rounded-md transition cursor-pointer disabled:opacity-60"
                >
                  <X className="w-3.5 h-3.5" />
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* List rows. Empty state shows only when there are no lists
              AND we're not in the inline-create form (otherwise the form
              IS the meaningful content). */}
          {lists.length === 0 && !creating ? (
            <p className="text-sm text-gray-400 text-center py-4">
              No budget lists found
            </p>
          ) : (
            <div className="flex flex-col">
              {lists.map((l) => {
                // The active dot / highlight is suppressed while the
                // inline create form is open, since the user's focus
                // belongs to the new-budget input at the top.
                const isActive = !creating && l.id === activeListId;
                return (
                  <button
                    key={l.id}
                    onClick={() => {
                      onSelect(l.id);
                      setOpen(false);
                    }}
                    className={`flex items-center justify-between w-full px-3 py-2.5 rounded-xl transition cursor-pointer text-left ${
                      isActive ? "bg-gray-50" : "hover:bg-gray-50"
                    }`}
                  >
                    <span className="font-semibold text-gray-900 text-sm truncate">
                      {l.name}
                    </span>
                    {isActive && (
                      <span className="w-2 h-2 rounded-full bg-gray-900 shrink-0 ml-2" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Create New Blank Budget — bottom CTA. Hidden while the
              inline form is active to avoid two ways to do the same thing. */}
          {onCreate && !creating && (
            <div className="border-t border-gray-100 mt-2 pt-2">
              <button
                onClick={startCreate}
                className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl hover:bg-blue-50 transition cursor-pointer text-blue-600"
              >
                <Plus className="w-4 h-4 flex-shrink-0" />
                <span className="text-sm font-semibold">
                  Create New Blank Budget
                </span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
