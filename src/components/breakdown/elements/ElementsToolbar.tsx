'use client';

import React from 'react';
import { ChevronRight, MoreHorizontal, Trash2, Plus, GitMerge, X, Search, LayoutGrid, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface ElementsToolbarProps {
  /** Name of the category in view, or "All Elements". */
  categoryName: string;
  /** Rows currently listed (after category + search filtering). */
  visibleCount: number;
  totalElements: number;
  selectedCount: number;
  hasCategorySelected: boolean;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onAddElement: () => void;
  onAddCategory: () => void;
  onMergeElements: () => void;
  onClearSelection: () => void;
  onOpenDeleteConfirm: () => void;
  /** Crew / Rental view: swaps "New Element" for the parent + child pair. */
  groupedActions?: {
    parentLabel: string;
    childLabel: string;
    onAddParent: () => void;
    onAddChild: () => void;
    canAddChild: boolean;
  } | null;
}

/**
 * Secondary top nav for the Elements page. Spans the full width above both the
 * category sidebar and the table, so the sidebar sits underneath it.
 */
export function ElementsToolbar({
  categoryName,
  visibleCount,
  totalElements,
  selectedCount,
  hasCategorySelected,
  searchQuery,
  onSearchChange,
  onAddElement,
  onAddCategory,
  onMergeElements,
  onClearSelection,
  onOpenDeleteConfirm,
  groupedActions = null,
}: ElementsToolbarProps) {
  return (
    // Pinned directly under the app topbar (h-14) so it stays visible while the
    // element list scrolls. Height is fixed at h-12 because the sidebar and the
    // table head offset themselves against it.
    <div className="sticky top-14 z-40 w-full shrink-0 h-12 bg-white border-b border-gray-200 px-4 flex items-center gap-3">
      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 text-sm">
        <span className="text-gray-500 font-medium">Elements</span>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        <span className="font-semibold text-gray-900">{categoryName}</span>
      </div>

      {selectedCount > 0 ? (
        /* Selection bar */
        <>
          <span className="text-sm text-gray-500 ml-1">
            {selectedCount} of {totalElements} elements selected
          </span>
          <div className="flex-1" />
          <button
            onClick={onMergeElements}
            disabled={selectedCount < 2}
            className="flex items-center gap-1.5 px-3 h-8 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <GitMerge className="w-3.5 h-3.5" />
            Merge Elements
          </button>
          <button
            onClick={onOpenDeleteConfirm}
            className="flex items-center gap-1.5 px-3 h-8 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete
          </button>
          <button
            onClick={onClearSelection}
            className="w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </>
      ) : (
        /* Normal bar */
        <>
          <span className="text-gray-400 font-normal text-sm">
            {visibleCount} Element{visibleCount !== 1 ? 's' : ''}
          </span>

          {/* Search */}
          <div className="relative ml-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-9 h-8 text-sm w-52 rounded-full"
            />
          </div>

          <div className="flex-1" />

          {/* Action buttons */}
          <div className="flex items-center gap-1.5">
            {groupedActions ? (
              <>
                <button
                  onClick={groupedActions.onAddParent}
                  className="flex items-center gap-1.5 px-3 h-8 text-sm font-medium text-gray-700 bg-white border border-gray-200 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  Add {groupedActions.parentLabel}
                </button>
                <button
                  onClick={groupedActions.onAddChild}
                  disabled={!groupedActions.canAddChild}
                  title={groupedActions.canAddChild ? undefined : `Add a ${groupedActions.parentLabel.toLowerCase()} first`}
                  className="flex items-center gap-1.5 px-3 h-8 text-sm font-medium text-white bg-blue-500 hover:bg-blue-600 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Add {groupedActions.childLabel}
                </button>
              </>
            ) : hasCategorySelected ? (
              <button
                onClick={onAddElement}
                className="flex items-center gap-1.5 px-3 h-8 text-sm font-medium text-white bg-blue-500 hover:bg-blue-600 rounded-lg transition-colors"
              >
                New Element <Plus className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={onAddCategory}
                className="flex items-center gap-1.5 px-3 h-8 text-sm font-medium text-white bg-blue-500 hover:bg-blue-600 rounded-lg transition-colors"
              >
                Add Category <Plus className="w-3.5 h-3.5" />
              </button>
            )}
            <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-500 hover:text-gray-700">
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
