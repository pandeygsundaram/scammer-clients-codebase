'use client';

import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { User, ChevronRight, MoreHorizontal, Trash2, X, Pencil, Check, Lock, FileText, File, Tag, ImageIcon, Link, UserMinus, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
  parentId?: string | null;
  parentName?: string | null;
  isParent?: boolean;
  color: string;
  taggedScenes: TaggedScene[];
  script?: ScriptScene[];
  notes?: string;
  element_number?: string | null;
  element_unique?: string | null;
  image?: string | null;
  linked?: LinkedUser | null;
  default_qty?: number | null;
  sub_category?: string | null;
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
  searchQuery: string;
  onInlineEditSave: (id: string, newName: string) => void;
  onMoveElement: (elementId: string) => void;
  onRemoveFromScript: (elementId: string) => void;
  /** Drop a dragged element (or the whole selection) into another category. */
  onMoveElementsToCategory: (elementIds: string[], categoryId: string) => void;
  /** Crew / Rental view: parent rows rendered as group headers. */
  departmentGroups?: Array<{
    id: string;
    name: string;
    elementUnique: string | null;
    color: string;
    rows: ElementRow[];
  }> | null;
  /** Drop a dragged element into another department / agency. */
  onMoveElementsToParent?: (elementIds: string[], parentId: string) => void;
  /** "+ Add crew" on a department header. */
  onAddToGroup?: (parentId: string) => void;
  groupChildLabel?: string;
  /** Noun for the per-group counter pill, e.g. "3 Members" / "3 Items". */
  groupCountSingular?: string;
  groupCountPlural?: string;
  /** Show the parent's generated code (DPT##) in the group header. Hidden for
   *  rental, whose equipment-category parents carry a misleading AGY## code. */
  showGroupCode?: boolean;
  /** Rename a Department / Equipment Category row. */
  onEditGroup?: (parentId: string, currentName: string) => void;
  /** Delete a Department / Equipment Category row. */
  onDeleteGroup?: (parentId: string, currentName: string) => void;
  /** Rental shows a Quantity column; crew does not. */
  showQuantityColumn?: boolean;
  /** A free-text sub-category badge column (unused now - see GroupConfig). */
  showSubCategoryColumn?: boolean;
  /** Ids being re-parented/re-categorised via drag - shown with a row loader. */
  movingIds?: Set<string>;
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
  searchQuery,
  onInlineEditSave,
  onMoveElement,
  onRemoveFromScript,
  onMoveElementsToCategory,
  departmentGroups = null,
  onMoveElementsToParent,
  onAddToGroup,
  groupChildLabel = 'Crew',
  groupCountSingular = 'Member',
  groupCountPlural = 'Members',
  showGroupCode = true,
  onEditGroup,
  onDeleteGroup,
  showQuantityColumn = false,
  showSubCategoryColumn = false,
  movingIds,
}: ElementsDataTableProps) {
  const categoryName = selectedCategory
    ? categories.find((c) => c.id === selectedCategory)?.name || 'All Elements'
    : 'All Elements';

  const showIdColumn = selectedCategory !== null && CUSTOM_ID_CATEGORIES.includes(categoryName as typeof CUSTOM_ID_CATEGORIES[number]);

  // -- Drag and drop ---------------------------------------------------------
  // Two flavours: between categories in the "All Elements" view, and between
  // departments in the Crew / Rental view. Same mechanics, different drop
  // target, so `dropMode` decides which move call fires.
  const dropMode: 'category' | 'parent' = departmentGroups ? 'parent' : 'category';
  const dragEnabled = groupedElements !== null || departmentGroups !== null;
  const dragIdsRef = useRef<string[]>([]);
  const [dragOverCategoryId, setDragOverCategoryId] = useState<string | null>(null);

  const startRowDrag = (el: ElementRow) => (e: React.DragEvent) => {
    // Dragging a selected row carries the whole selection with it.
    const ids = selectedRows.has(el.id) ? Array.from(selectedRows) : [el.id];
    dragIdsRef.current = ids;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', ids.join(','));
  };

  const allowDrop = (categoryId: string) => (e: React.DragEvent) => {
    if (!dragIdsRef.current.length) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverCategoryId !== categoryId) setDragOverCategoryId(categoryId);
  };

  const dropOnCategory = (targetId: string) => (e: React.DragEvent) => {
    e.preventDefault();
    setDragOverCategoryId(null);
    const ids = dragIdsRef.current.length
      ? dragIdsRef.current
      : (e.dataTransfer.getData('text/plain') || '').split(',').filter(Boolean);
    dragIdsRef.current = [];
    // Anything already in the target group is a no-op.
    const moving = ids.filter(id => {
      const row = elements.find(x => x.id === id);
      return dropMode === 'parent' ? row?.parentId !== targetId : row?.categoryId !== targetId;
    });
    if (!moving.length) return;
    if (dropMode === 'parent') onMoveElementsToParent?.(moving, targetId);
    else onMoveElementsToCategory(moving, targetId);
  };

  const dropTargetProps = (categoryId: string) => dragEnabled ? {
    onDragOver: allowDrop(categoryId),
    onDragLeave: () => setDragOverCategoryId(prev => (prev === categoryId ? null : prev)),
    onDrop: dropOnCategory(categoryId),
  } : {};

  // Build a map from element id → cast member for O(1) lookup

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Table */}
      <div className="flex-1 overflow-x-auto bg-gray-50">
        <table className="w-full bg-white min-w-[760px]">
          {/* Not sticky: the wrapper above is a scroll container (overflow-x
              forces overflow-y to auto), so a sticky offset here is measured
              from that box, not the window - it parked the header 104px down
              inside the table, on top of the first rows. */}
          <thead className="bg-gray-50 border-b border-gray-200">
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
              {showSubCategoryColumn && <th className="px-4 py-3 w-32">Category</th>}
              {showQuantityColumn && <th className="px-4 py-3 w-20 text-center">Quantity</th>}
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
                const catId = catElements[0]?.categoryId ?? '';
                const isDropTarget = dragOverCategoryId === catId;
                return (
                <React.Fragment key={catName}>
                  <tr
                    style={{ backgroundColor: hexToRgba(safeCatColor, isDropTarget ? 0.22 : 0.07) }}
                    {...dropTargetProps(catId)}
                  >
                    <td colSpan={8} className="px-6 py-2.5">
                      <div className="flex items-center gap-2">
                        <Lock className="w-4 h-4 shrink-0" style={{ color: safeCatColor }} />
                        <span className="text-sm font-semibold" style={{ color: safeCatColor }}>{catName}</span>
                        <span className="text-sm font-medium ml-1" style={{ color: safeCatColor }}>({catElements.length})</span>
                        {isDropTarget && (
                          <span className="text-xs font-medium ml-2" style={{ color: safeCatColor }}>
                            Drop to move here
                          </span>
                        )}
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
                      showQuantityColumn={showQuantityColumn}
                          showSubCategoryColumn={showSubCategoryColumn}
                      draggable={dragEnabled}
                      onRowDragStart={startRowDrag(el)}
                      dropTargetProps={dropTargetProps(catId)}
                      isDropTarget={isDropTarget}
                      isMoving={movingIds?.has(el.id) ?? false}
                      showParentMeta
                    />
                  ))}
                </React.Fragment>
              );})}

            {/* Department / Agency view - parents are the group headers */}
            {departmentGroups &&
              departmentGroups.map((group) => {
                const safeColor = group.color?.startsWith('#') ? group.color : '#3b82f6';
                const isDropTarget = dragOverCategoryId === group.id;
                return (
                  <React.Fragment key={group.id}>
                    <tr
                      className="group/grouphead"
                      style={{ backgroundColor: hexToRgba(safeColor, isDropTarget ? 0.22 : 0.07) }}
                      {...dropTargetProps(group.id)}
                    >
                      <td colSpan={(showIdColumn ? 9 : 8) + (showSubCategoryColumn ? 1 : 0) + (showQuantityColumn ? 1 : 0)} className="px-6 py-2.5">
                        <div className="flex items-center gap-2">
                          <ChevronRight className="w-3.5 h-3.5 rotate-90 shrink-0" style={{ color: safeColor }} />
                          <span className="text-sm font-semibold uppercase tracking-wide" style={{ color: safeColor }}>
                            {group.name}
                          </span>
                          <span className="text-[11px] font-semibold rounded-full px-2 py-0.5" style={{ color: safeColor, backgroundColor: hexToRgba(safeColor, 0.14) }}>
                            {group.rows.length} {group.rows.length === 1 ? groupCountSingular : groupCountPlural}
                          </span>
                          {isDropTarget && (
                            <span className="text-xs font-medium ml-1" style={{ color: safeColor }}>
                              Drop to move here
                            </span>
                          )}
                          {showGroupCode && group.elementUnique && (
                            <span className="text-[11px] font-mono text-gray-500 bg-white border border-gray-200 rounded px-1.5 py-0.5">
                              {group.elementUnique}
                            </span>
                          )}
                          <div className="flex-1" />
                          {/* Edit / delete stay hidden until the row is hovered */}
                          <div className="flex items-center gap-1 opacity-0 group-hover/grouphead:opacity-100 transition-opacity">
                            {onEditGroup && (
                              <button
                                onClick={() => onEditGroup(group.id, group.name)}
                                title={`Edit ${group.name}`}
                                className="p-1.5 rounded text-gray-500 hover:bg-white hover:text-gray-800 transition-colors"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {onDeleteGroup && (
                              <button
                                onClick={() => onDeleteGroup(group.id, group.name)}
                                title={`Delete ${group.name}`}
                                className="p-1.5 rounded text-red-500 hover:bg-red-50 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                          {onAddToGroup && (
                            <button
                              onClick={() => onAddToGroup(group.id)}
                              className="text-[11px] font-bold uppercase tracking-wider text-gray-500 hover:text-gray-800 transition-colors ml-1"
                            >
                              + Add {groupChildLabel}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                    {group.rows.length === 0 ? (
                      <tr {...dropTargetProps(group.id)}>
                        <td colSpan={(showIdColumn ? 9 : 8) + (showSubCategoryColumn ? 1 : 0) + (showQuantityColumn ? 1 : 0)} className="px-6 py-4 text-sm text-gray-400 italic">
                          No {groupChildLabel.toLowerCase()} in this {group.name.toLowerCase()} yet.
                        </td>
                      </tr>
                    ) : (
                      group.rows.map((el) => (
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
                          showQuantityColumn={showQuantityColumn}
                          showSubCategoryColumn={showSubCategoryColumn}
                          draggable={dragEnabled}
                          onRowDragStart={startRowDrag(el)}
                          dropTargetProps={dropTargetProps(group.id)}
                          isDropTarget={isDropTarget}
                          isMoving={movingIds?.has(el.id) ?? false}
                        />
                      ))
                    )}
                  </React.Fragment>
                );
              })}

            {/* Category-filtered view */}
            {selectedCategory && !departmentGroups &&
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
                  showQuantityColumn={showQuantityColumn}
                          showSubCategoryColumn={showSubCategoryColumn}
                  isMoving={movingIds?.has(el.id) ?? false}
                />
              ))}

            {departmentGroups && departmentGroups.length === 0 && (
              <tr>
                <td colSpan={8} className="px-6 py-12 text-center text-gray-500">
                  No departments yet. Use <span className="font-medium">Add Department</span> to create one.
                </td>
              </tr>
            )}

            {!departmentGroups && elements.length === 0 && (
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
  draggable?: boolean;
  onRowDragStart?: (e: React.DragEvent) => void;
  dropTargetProps?: React.HTMLAttributes<HTMLTableRowElement>;
  isDropTarget?: boolean;
  showQuantityColumn?: boolean;
  showSubCategoryColumn?: boolean;
  isMoving?: boolean;
  /** In "All Elements" (grouped by category) there is no department/equipment-
   *  category header, so crew/rental children show their parent + quantity
   *  inline under the name. */
  showParentMeta?: boolean;
}

function ElementRowItem({
  el, linkedCast, categories, selected, onSelect, expandedScenes, onToggleScenes,
  onOpenNotes, onOpenMediaAssets, showIdColumn,
  onInlineEditSave, onMoveElement, onRemoveFromScript,
  draggable = false, onRowDragStart, dropTargetProps, isDropTarget = false,
  showQuantityColumn = false, showSubCategoryColumn = false, isMoving = false,
  showParentMeta = false,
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

  // Crew members belong to a department, not to the script, so the menu reads
  // "Edit Crew Member / Remove from Project" and drops the category move -
  // moving one is a drag into another department.
  // Cast / Crew / Rental rows stand for a person or a vendor, so they show a
  // photo when there is one. `el.image` is the element's own picture; the
  // linked person's photo is the next best thing.
  const isPersonCategory = CUSTOM_ID_CATEGORIES.includes((el.categoryName ?? '') as typeof CUSTOM_ID_CATEGORIES[number]);
  const avatarImage = isPersonCategory ? (el.image || linkedCast?.image || null) : null;

  const isRentalItem = (el.categoryName ?? category?.name ?? '').toLowerCase() === 'rental';
  const isCrewChild = !!el.parentId && (category?.name ?? '').toLowerCase().includes('crew');
  const menuLabels = isCrewChild
    ? { edit: 'Edit Crew Member', remove: 'Remove from Project', hideMove: true }
    : { edit: 'Edit Element', remove: 'Remove from Script', hideMove: false };

  // While a drag-move is in flight the backend reorders and renumbers; the row
  // is replaced by a non-interactive loader so the user knows why it hasn't
  // jumped to its new group yet.
  if (isMoving) {
    const movingCols =
      (showIdColumn ? 9 : 8) + (showSubCategoryColumn ? 1 : 0) + (showQuantityColumn ? 1 : 0);
    return (
      <tr className="bg-[#007FFF]/5" aria-busy="true">
        <td colSpan={movingCols} className="px-6 py-3.5">
          <div className="flex items-center gap-2.5 text-sm font-medium text-[#007FFF]">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span className="truncate">Moving &ldquo;{el.name}&rdquo;&hellip;</span>
          </div>
        </td>
      </tr>
    );
  }

  return (
    <React.Fragment>
      <tr
        // Editing puts a text input in the row, so dragging is suspended while
        // it is open - otherwise the browser drags instead of selecting text.
        draggable={draggable && !editing}
        onDragStart={onRowDragStart}
        {...dropTargetProps}
        className={`transition-opacity ${isDropTarget ? 'bg-blue-50/60' : 'hover:bg-gray-50'} ${draggable && !editing ? 'cursor-grab active:cursor-grabbing' : ''}`}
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
            {/* People and vendors get a photo, falling back to their initial.
                Object categories (props, vehicles ...) keep the category icon,
                which carries more meaning than a letter. */}
            {avatarImage ? (
              <Image
                src={avatarImage}
                alt={el.name}
                width={32}
                height={32}
                className="w-8 h-8 rounded-full object-cover shrink-0"
                unoptimized
              />
            ) : (
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                style={{ backgroundColor: hexToRgba(color.startsWith('#') ? color : '#94a3b8', 0.15) }}
              >
                {isPersonCategory ? (
                  <span className="text-xs font-bold" style={{ color }}>
                    {(el.name ?? '?').trim().charAt(0).toUpperCase() || '?'}
                  </span>
                ) : IconComp ? (
                  <IconComp size={15} style={{ color }} />
                ) : (
                  <User size={15} style={{ color }} />
                )}
              </div>
            )}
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
              <div className="min-w-0">
                <span className="font-medium text-gray-900 truncate block">{el.name}</span>
                {showParentMeta && el.parentName && (
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="inline-flex items-center rounded px-1.5 py-0.5 text-[11px] font-medium text-gray-600 bg-gray-100 truncate max-w-[150px]">
                      {el.parentName}
                    </span>
                    {isRentalItem && el.default_qty != null && (
                      <span className="text-[11px] text-gray-400 shrink-0">&times;{el.default_qty}</span>
                    )}
                  </div>
                )}
              </div>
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
                    // w-8 h-8 must be set in CSS as well as the attributes:
                    // preflight applies `height: auto` to img, so a portrait
                    // source stretched the box into an oval.
                    <Image src={linkedCast.image} alt={linkedCast.screen_name ?? ''} width={32} height={32} className="w-8 h-8 rounded-full object-cover shrink-0" unoptimized />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600 shrink-0">
                      {(linkedCast.screen_name || el.name || '').trim().charAt(0).toUpperCase() || <User className="w-4 h-4 text-gray-400" />}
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

        {/* Category badge (rental equipment) */}
        {showSubCategoryColumn && (
          <td className="px-4 py-3">
            {el.sub_category ? (
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide"
                style={{ color: color, backgroundColor: hexToRgba(color.startsWith('#') ? color : '#94a3b8', 0.12) }}
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />
                {el.sub_category}
              </span>
            ) : (
              <span className="text-sm text-gray-300">—</span>
            )}
          </td>
        )}

        {/* Quantity (rental equipment) */}
        {showQuantityColumn && (
          <td className="px-4 py-3 text-center text-sm text-gray-700">{el.default_qty ?? 1}</td>
        )}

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
                    {menuLabels.edit}
                  </button>
                  {!menuLabels.hideMove && (
                    <button
                      onClick={() => { setMenuOpen(false); onMoveElement(el.id); }}
                      className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3"
                    >
                      <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                      Move elements
                    </button>
                  )}
                  <button
                    onClick={() => { setMenuOpen(false); onRemoveFromScript(el.id); }}
                    className="w-full text-left px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 flex items-center gap-3"
                  >
                    {menuLabels.hideMove
                      ? <UserMinus className="w-4 h-4 shrink-0" />
                      : <Trash2 className="w-4 h-4 shrink-0" />}
                    {menuLabels.remove}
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
