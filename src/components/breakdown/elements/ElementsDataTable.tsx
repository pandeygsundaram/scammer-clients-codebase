'use client';

import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { User, ChevronRight, MoreHorizontal, Trash2, MessageSquare, Plus, GitMerge, X, Pencil, Check, Search, Lock, FileText, File, Tag, ImageIcon, Link } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { CUSTOM_ID_CATEGORIES } from '@/lib/breakdown/constants';
import { CATEGORY_ICON_MAP } from '@/components/breakdown/elements/modals/ElementCategoryModal';
import { SceneScriptModal } from '@/components/breakdown/elements/modals/SceneScriptModal';

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const full = clean.length === 3
    ? clean.split('').map(c => c + c).join('')
    : clean;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

type TaggedScene = {
  tagId: string;
  breakdownId: string;
  sceneNumber: number;
  sceneLabel: string | null;
};

type LinkedUser = {
  id: string;
  screen_name: string | null;
  image: string | null;
  sub_department: string | null;
};

type ScriptNode = {
  id: string;
  type: string;
  children: { text: string }[];
  sceneLabel?: string;
};

type ScriptScene = {
  breakdownId: string;
  heading: string;
  nodes?: ScriptNode[];
  characters?: string[];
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
  script?: ScriptScene[];
  notes?: string;
  element_number?: string | null;
  element_unique?: string | null;
  linked?: LinkedUser | null;
};

type CategoryItem = {
  id: string;
  name: string;
  default_color: string | null;
  icon?: string | null;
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
  onOpenMediaAssets: (id: string, name: string) => void;
  onOpenDeleteConfirm: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  onAddElement: () => void;
  onAddCategory: () => void;
  onMergeElements: () => void;
  onClearSelection: () => void;
  totalElements: number;
  onInlineEditSave: (id: string, newName: string) => void;
  onMoveElement: (elementId: string) => void;
  onRemoveFromScript: (elementId: string) => void;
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
  onOpenMediaAssets,
  onOpenDeleteConfirm,
  searchQuery,
  onSearchChange,
  sidebarCollapsed,
  onToggleSidebar,
  onAddElement,
  onAddCategory,
  onMergeElements,
  onClearSelection,
  totalElements,
  onInlineEditSave,
  onMoveElement,
  onRemoveFromScript,
}: ElementsDataTableProps) {
  const categoryName = selectedCategory
    ? categories.find((c) => c.id === selectedCategory)?.name || 'All Elements'
    : 'All Elements';

  const showIdColumn = selectedCategory !== null && CUSTOM_ID_CATEGORIES.includes(categoryName as typeof CUSTOM_ID_CATEGORIES[number]);

  // Build a map from element id → cast member for O(1) lookup

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-2.5 flex items-center gap-3">
        {/* Dark icon + breadcrumb */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={onToggleSidebar}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="w-8 h-8 rounded-lg bg-gray-900 flex items-center justify-center shrink-0 hover:bg-gray-700 transition-colors"
          >
            <Image src="/script/toggle.svg" alt="Toggle sidebar" width={15} height={15} className="brightness-0 invert" />
          </button>

          {/* Breadcrumb */}
          <div className="flex items-center gap-1.5 text-sm">
            <span className="text-gray-500 font-medium">Elements</span>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            <span className="font-semibold text-gray-900">{categoryName}</span>
          </div>
        </div>

        {selectedRows.size > 0 ? (
          /* Selection bar */
          <>
            <span className="text-sm text-gray-500 ml-1">
              {selectedRows.size} of {totalElements} elements selected
            </span>
            <div className="flex-1" />
            <button
              onClick={onMergeElements}
              disabled={selectedRows.size < 2}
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
            <span className="text-gray-400 font-normal text-sm ml-0">
              {elements.length} Element{elements.length !== 1 ? 's' : ''}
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
              {selectedCategory ? (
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

      {/* Table */}
      <div className="flex-1 overflow-auto bg-gray-50">
        <table className="w-full bg-white min-w-[760px]">
          <thead className="bg-gray-50 border-b border-gray-200 sticky top-0">
            <tr className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              <th className="px-6 py-3 w-12">
                <Checkbox
                  checked={selectedRows.size > 0 && selectedRows.size === elements.length}
                  onCheckedChange={onSelectAll}
                />
              </th>
              {showIdColumn && <th className="px-4 py-3 w-16">ID</th>}
              <th className="px-4 py-3 max-w-[220px]">Name</th>
              <th className="px-4 py-3 w-56">Linked To</th>
              <th className="px-4 py-3 w-16 text-center">Notes</th>
              <th className="px-4 py-3 w-16 text-center">Script</th>
              <th className="px-4 py-3 w-16 text-center">Tags</th>
              <th className="px-4 py-3 w-36 text-center">Scenes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {/* Grouped view */}
            {groupedElements &&
              Array.from(groupedElements.entries()).map(([catName, catElements]) => {
                const catColor = catElements[0]?.color || '#3b82f6';
                const safeCatColor = catColor.startsWith('#') ? catColor : '#3b82f6';
                return (
                <React.Fragment key={catName}>
                  <tr style={{ backgroundColor: hexToRgba(safeCatColor, 0.07) }}>
                    <td colSpan={8} className="px-6 py-2.5">
                      <div className="flex items-center gap-2">
                        <Lock className="w-4 h-4 shrink-0" style={{ color: safeCatColor }} />
                        <span className="text-sm font-semibold" style={{ color: safeCatColor }}>{catName}</span>
                        <span className="text-sm font-medium ml-1" style={{ color: safeCatColor }}>({catElements.length})</span>
                      </div>
                    </td>
                  </tr>
                  {catElements.map((el) => (
                    <ElementRowItem
                      key={el.id}
                      el={el}
                      linkedCast={el.linked ?? undefined}
                      categories={categories}
                      selected={selectedRows.has(el.id)}
                      onSelect={() => onSelectRow(el.id)}
                      expandedScenes={expandedScenes}
                      onToggleScenes={onToggleScenes}
                      onOpenNotes={onOpenNotes}
                      onOpenMediaAssets={onOpenMediaAssets}
                      showIdColumn={showIdColumn}
                      onInlineEditSave={onInlineEditSave}
                      onMoveElement={onMoveElement}
                      onRemoveFromScript={onRemoveFromScript}
                    />
                  ))}
                </React.Fragment>
              );})}

            {/* Category-filtered view */}
            {selectedCategory &&
              elements.map((el) => (
                <ElementRowItem
                  key={el.id}
                  el={el}
                  linkedCast={el.linked ?? undefined}
                  categories={categories}
                  selected={selectedRows.has(el.id)}
                  onSelect={() => onSelectRow(el.id)}
                  expandedScenes={expandedScenes}
                  onToggleScenes={onToggleScenes}
                  onOpenNotes={onOpenNotes}
                  onOpenMediaAssets={onOpenMediaAssets}
                  showIdColumn={showIdColumn}
                  onInlineEditSave={onInlineEditSave}
                  onMoveElement={onMoveElement}
                  onRemoveFromScript={onRemoveFromScript}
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

interface ElementRowItemProps {
  el: ElementRow;
  linkedCast: LinkedUser | null | undefined;
  categories: CategoryItem[];
  selected: boolean;
  onSelect: () => void;
  expandedScenes: Record<string, boolean>;
  onToggleScenes: (id: string) => void;
  onOpenNotes: (id: string, name: string, notes: string) => void;
  onOpenMediaAssets: (id: string, name: string) => void;
  showIdColumn: boolean;
  onInlineEditSave: (id: string, newName: string) => void;
  onMoveElement: (elementId: string) => void;
  onRemoveFromScript: (elementId: string) => void;
}

function ElementRowItem({
  el, linkedCast, categories, selected, onSelect, expandedScenes, onToggleScenes,
  onOpenNotes, onOpenMediaAssets, showIdColumn,
  onInlineEditSave, onMoveElement, onRemoveFromScript,
}: ElementRowItemProps) {
  const category = categories.find(c => c.id === el.categoryId);
  const color = el.color || category?.default_color || '#94a3b8';
  const IconComp = category?.icon ? CATEGORY_ICON_MAP[category.icon] : null;
  const scenesExpanded = expandedScenes[el.id];
  const sceneCount = el.taggedScenes.length;

  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(el.name);
  const [tagsExpanded, setTagsExpanded] = useState(false);
  const [scriptModalOpen, setScriptModalOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const startEdit = () => {
    setEditValue(el.name);
    setEditing(true);
    setMenuOpen(false);
  };

  const saveEdit = () => {
    const trimmed = editValue.trim();
    if (trimmed && trimmed !== el.name) onInlineEditSave(el.id, trimmed);
    setEditing(false);
  };

  const cancelEdit = () => {
    setEditValue(el.name);
    setEditing(false);
  };

  const colSpan = showIdColumn ? 9 : 8;

  return (
    <React.Fragment>
      <tr
        className={`hover:bg-gray-50 transition-opacity`}
      >
        <td className="px-6 py-3">
          <Checkbox checked={selected} onCheckedChange={onSelect} />
        </td>
        {showIdColumn && (
          <td className="px-4 py-3 text-sm text-gray-600">{el.element_unique || '—'}</td>
        )}

        {/* Name — inline editable */}
        <td className="px-4 py-3 max-w-[220px]">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: hexToRgba(color.startsWith('#') ? color : '#94a3b8', 0.15) }}
            >
              {IconComp ? <IconComp size={15} style={{ color }} /> : <User size={15} style={{ color }} />}
            </div>
            {editing ? (
              <div className="flex items-center gap-2 flex-1">
                <input
                  ref={inputRef}
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') saveEdit();
                    if (e.key === 'Escape') cancelEdit();
                  }}
                  className="flex-1 border-b border-blue-400 bg-transparent text-sm font-medium text-gray-900 outline-none py-0.5 px-0.5"
                />
                <button onClick={saveEdit} className="text-blue-500 hover:text-blue-700">
                  <Check className="w-4 h-4" strokeWidth={2.5} />
                </button>
                <button onClick={cancelEdit} className="text-gray-400 hover:text-gray-600">
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <span className="font-medium text-gray-900 truncate">{el.name}</span>
            )}
          </div>
        </td>

        {/* Linked To */}
        <td className="px-4 py-3">
          {CUSTOM_ID_CATEGORIES.includes((el.categoryName ?? '') as typeof CUSTOM_ID_CATEGORIES[number]) ? (
            linkedCast ? (
              <div className="flex items-center gap-2">
                <button className="flex items-center gap-2 hover:opacity-80 transition-opacity text-left" onClick={() => onOpenMediaAssets(el.id, el.name)}>
                  {linkedCast.image ? (
                    <Image src={linkedCast.image} alt={linkedCast.screen_name ?? ''} width={32} height={32} className="rounded-full object-cover flex-shrink-0" unoptimized />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-medium text-gray-600 flex-shrink-0">
                      {(linkedCast.screen_name ?? '?').charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-gray-900 truncate">{linkedCast.screen_name}</div>
                    {linkedCast.sub_department && <div className="text-xs text-gray-500 truncate">{linkedCast.sub_department}</div>}
                  </div>
                </button>
                {editing && (
                  <button
                    onClick={(e) => { e.stopPropagation(); onOpenMediaAssets(el.id, el.name); }}
                    className="p-1 rounded-full bg-blue-50 hover:bg-blue-100 text-blue-500 transition-colors shrink-0"
                    title="Change linked person"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ) : (
              <button onClick={() => onOpenMediaAssets(el.id, el.name)} className="flex items-center gap-1 text-sm text-gray-400 hover:text-blue-500 transition-colors">
                <Link className="w-3.5 h-3.5" />
                {editing ? <span className="text-blue-500 font-medium">Add Link</span> : 'Add Link'}
              </button>
            )
          ) : (
            <button onClick={() => onOpenMediaAssets(el.id, el.name)} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-blue-500 transition-colors">
              <ImageIcon className="w-4 h-4" />
              Media Storage
            </button>
          )}
        </td>

        {/* Notes */}
        <td className="px-4 py-3 text-center">
          <Button variant="ghost" size="icon" onClick={() => onOpenNotes(el.id, el.name, el.notes || '')} title="Edit notes"
            className={el.notes ? 'text-blue-600 hover:text-blue-800' : 'text-gray-400 hover:text-gray-600'}>
            <FileText className="w-5 h-5" />
          </Button>
        </td>

        {/* Script */}
        <td className="px-4 py-3 text-center">
          {el.script && el.script.length > 0 ? (
            <button
              onClick={() => setScriptModalOpen(true)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium transition-colors bg-gray-100 text-gray-600 hover:bg-gray-200"
              title="View script scenes"
            >
              <File className="w-3.5 h-3.5" />
              {[...new Set(el.script.map(s => s.breakdownId))].length}
            </button>
          ) : (
            <span className="text-gray-300"><File className="w-5 h-5 inline" /></span>
          )}
        </td>

        {/* Tags */}
        <td className="px-4 py-3 text-center">
          {el.taggedScenes.length > 0 ? (
            <button
              onClick={() => setTagsExpanded(v => !v)}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium transition-colors ${tagsExpanded ? 'bg-gray-200 text-gray-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
              title="View tags"
            >
              <Tag className="w-3.5 h-3.5" />
              {el.taggedScenes.length}
            </button>
          ) : (
            <span className="text-gray-300"><Tag className="w-5 h-5 inline" /></span>
          )}
        </td>

        {/* Scenes + 3-dot menu */}
        <td className="px-4 py-3">
          <div className="flex items-center justify-end gap-2">
            <span className="text-sm font-medium text-gray-700">
              {sceneCount > 0 ? sceneCount : '—'}
            </span>

            {/* 3-dot menu */}
            <div className="relative" ref={menuRef}>
              <button
                onClick={(e) => { e.stopPropagation(); setMenuOpen(v => !v); }}
                className="w-7 h-7 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
              {menuOpen && (
                <div className="absolute right-0 top-8 z-50 bg-white border border-gray-200 rounded-xl shadow-xl py-1 w-48">
                  <button
                    onClick={startEdit}
                    className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3"
                  >
                    <Pencil className="w-4 h-4 text-gray-400 shrink-0" />
                    Edit Element
                  </button>
                  <button
                    onClick={() => { setMenuOpen(false); onMoveElement(el.id); }}
                    className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3"
                  >
                    <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                    Move elements
                  </button>
                  <button
                    onClick={() => { setMenuOpen(false); onRemoveFromScript(el.id); }}
                    className="w-full text-left px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 flex items-center gap-3"
                  >
                    <Trash2 className="w-4 h-4 shrink-0" />
                    Remove from Script
                  </button>
                </div>
              )}
            </div>
          </div>
        </td>
      </tr>

      {tagsExpanded && el.taggedScenes.length > 0 && (
        <tr className="bg-gray-50">
          <td colSpan={colSpan} className="px-6 py-3">
            <div className="pl-8">
              <div className="text-xs font-semibold text-gray-500 uppercase mb-2">Tagged Scenes ({el.taggedScenes.length})</div>
              <div className="flex flex-wrap gap-2">
                {el.taggedScenes.map((scene) => (
                  <a key={scene.tagId} target="_blank" rel="noopener noreferrer"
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
{tagsExpanded && el.taggedScenes.length === 0 && (
        <tr className="bg-gray-50">
          <td colSpan={colSpan} className="px-6 py-4">
            <div className="pl-8 text-sm text-gray-500 italic">No scenes tagged with this element yet.</div>
          </td>
        </tr>
      )}
      {scriptModalOpen && el.script && el.script.length > 0 && (
        <SceneScriptModal
          elementName={el.name}
          script={el.script.map(s => ({
            breakdown_id: s.breakdownId,
            heading: s.heading,
            nodes: s.nodes ?? [],
            characters: s.characters,
          }))}
          onClose={() => setScriptModalOpen(false)}
        />
      )}
    </React.Fragment>
  );
}
