'use client';

import React from 'react';
import Image from 'next/image';

type TaggedScene = {
  tagId: string;
  breakdownId: string;
  sceneNumber: number;
  sceneLabel: string | null;
};

type ElementRow = {
  index: number;
  displayIndex?: number;
  id: string;
  name: string;
  categoryId: string;
  categoryName: string | null;
  color: string;
  taggedScenes: TaggedScene[];
  notes?: string;
};

type CategoryItem = {
  id: string;
  name: string;
  default_color: string | null;
};

interface ElementsDataTableProps {
  elements: ElementRow[];
  groupedElements: Map<string, ElementRow[]> | null;
  selectedCategory: string | null;
  categories: CategoryItem[];
  selectedRows: Set<string>;
  onSelectRow: (id: string) => void;
  onSelectAll: () => void;
  expandedScenes: Record<string, boolean>;
  onToggleScenes: (id: string) => void;
  onOpenNotes: (id: string, name: string, notes: string) => void;
  onOpenDeleteConfirm: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
}

export function ElementsDataTable({
  elements,
  groupedElements,
  selectedCategory,
  categories,
  selectedRows,
  onSelectRow,
  onSelectAll,
  expandedScenes,
  onToggleScenes,
  onOpenNotes,
  onOpenDeleteConfirm,
  searchQuery,
  onSearchChange,
  sidebarCollapsed,
  onToggleSidebar,
}: ElementsDataTableProps) {
  const categoryName = selectedCategory
    ? categories.find((c) => c.id === selectedCategory)?.name || 'All Elements'
    : 'All Elements';

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-4">
        <button
          onClick={onToggleSidebar}
          className="relative right-2 p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <Image src="/script/toggle.svg" alt="Toggle sidebar" width={20} height={20} />
        </button>

        <div className="flex items-center gap-8 text-sm text-gray-600">
          <span className="text-blue-600 font-medium">
            {categoryName}&nbsp;({elements.length})
          </span>
        </div>

        <div className="flex-1 max-w-md">
          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="flex-1" />

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenDeleteConfirm}
            disabled={selectedRows.size === 0}
            className={`p-2 rounded-lg transition-colors ${
              selectedRows.size === 0
                ? 'text-gray-300 cursor-not-allowed'
                : 'text-gray-400 hover:text-red-600 hover:bg-red-50'
            }`}
            title={selectedRows.size === 0 ? 'Select rows to delete' : `Delete ${selectedRows.size} selected row(s)`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto bg-gray-50">
        <table className="w-full bg-white min-w-[560px]">
          <thead className="bg-gray-50 border-b border-gray-200 sticky top-0">
            <tr className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              <th className="px-6 py-3 w-12">
                <input
                  type="checkbox"
                  checked={selectedRows.size > 0 && selectedRows.size === elements.length}
                  onChange={onSelectAll}
                  className="rounded border-gray-300 cursor-pointer"
                />
              </th>
              <th className="px-4 py-3 w-16">ID</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3 w-20 text-center">Notes</th>
              <th className="px-4 py-3 w-40 text-center">Scenes</th>
              <th className="px-4 py-3 w-12"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {/* Grouped view */}
            {groupedElements &&
              Array.from(groupedElements.entries()).map(([catName, catElements]) => (
                <React.Fragment key={catName}>
                  <tr className="bg-blue-50 hover:bg-blue-50">
                    <td colSpan={8} className="px-6 py-3">
                      <div className="flex items-center gap-2">
                        <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                        </svg>
                        <span className="font-semibold text-blue-900">{catName}</span>
                        <span className="text-sm text-blue-600 ml-2">({catElements.length})</span>
                      </div>
                    </td>
                  </tr>
                  {catElements.map((el) => (
                    <ElementRow
                      key={el.id}
                      el={el}
                      selected={selectedRows.has(el.id)}
                      onSelect={() => onSelectRow(el.id)}
                      expandedScenes={expandedScenes}
                      onToggleScenes={onToggleScenes}
                      onOpenNotes={onOpenNotes}
                    />
                  ))}
                </React.Fragment>
              ))}

            {/* Category-filtered view */}
            {selectedCategory &&
              elements.map((el) => (
                <ElementRow
                  key={el.id}
                  el={el}
                  selected={selectedRows.has(el.id)}
                  onSelect={() => onSelectRow(el.id)}
                  expandedScenes={expandedScenes}
                  onToggleScenes={onToggleScenes}
                  onOpenNotes={onOpenNotes}
                />
              ))}

            {elements.length === 0 && (
              <tr>
                <td colSpan={8} className="px-6 py-12 text-center text-gray-500">
                  {searchQuery
                    ? 'No elements match your search.'
                    : 'No elements found. Create elements in the Tag view.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Row sub-component ────────────────────────────────────────────────────────

interface ElementRowProps {
  el: ElementRow;
  selected: boolean;
  onSelect: () => void;
  expandedScenes: Record<string, boolean>;
  onToggleScenes: (id: string) => void;
  onOpenNotes: (id: string, name: string, notes: string) => void;
}

function ElementRow({ el, selected, onSelect, expandedScenes, onToggleScenes, onOpenNotes }: ElementRowProps) {
  const scenesExpanded = expandedScenes[el.id];

  return (
    <React.Fragment>
      <tr className="hover:bg-gray-50">
        <td className="px-6 py-4">
          <input
            type="checkbox"
            checked={selected}
            onChange={onSelect}
            className="rounded border-gray-300 cursor-pointer"
          />
        </td>
        <td className="px-4 py-4 text-sm text-gray-600">{el.displayIndex}</td>
        <td className="px-4 py-4">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: el.color }} />
            <span className="font-medium text-gray-900">{el.name}</span>
          </div>
        </td>
        <td className="px-4 py-4 text-center">
          <button
            onClick={() => onOpenNotes(el.id, el.name, el.notes || '')}
            className={`p-1 rounded hover:bg-gray-100 ${
              el.notes ? 'text-blue-600 hover:text-blue-800' : 'text-gray-400 hover:text-gray-600'
            }`}
            title="Edit notes"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </button>
        </td>
        <td className="px-4 py-4 text-center">
          <button
            onClick={() => onToggleScenes(el.id)}
            className={`inline-flex items-center gap-1 text-sm ${
              scenesExpanded ? 'text-blue-600' : 'text-gray-600 hover:text-blue-600'
            }`}
          >
            <span>{scenesExpanded ? 'Hide Scenes' : 'Show Scenes'}</span>
            <svg
              className={`w-4 h-4 transition-transform ${scenesExpanded ? 'rotate-90' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </td>
        <td />
      </tr>

      {scenesExpanded && el.taggedScenes.length > 0 && (
        <tr className="bg-gray-50">
          <td colSpan={8} className="px-6 py-4">
            <div className="pl-8">
              <div className="text-xs font-semibold text-gray-500 uppercase mb-2">
                Tagged Scenes ({el.taggedScenes.length})
              </div>
              <div className="flex flex-wrap gap-2">
                {el.taggedScenes.map((scene) => (
                  <a
                    key={scene.breakdownId}
                    target="_blank"
                    rel="noopener noreferrer"
                    href={`/breakdown/${scene.breakdownId}/tag`}
                    className="text-sm text-gray-700 hover:text-blue-600 bg-white border border-gray-200 rounded px-2 py-1"
                  >
                    {scene.sceneNumber} • {scene.sceneLabel || 'Scene'}
                  </a>
                ))}
              </div>
            </div>
          </td>
        </tr>
      )}

      {scenesExpanded && el.taggedScenes.length === 0 && (
        <tr className="bg-gray-50">
          <td colSpan={8} className="px-6 py-4">
            <div className="pl-8 text-sm text-gray-500 italic">No scenes tagged with this element yet.</div>
          </td>
        </tr>
      )}
    </React.Fragment>
  );
}
