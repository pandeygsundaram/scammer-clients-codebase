'use client';

import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useQueryClient } from '@tanstack/react-query';
import {
  useCreateElementCategory,
  useGetOrCreateElement,
  useCreateBreakdownTag,
  useDeleteElement,
  useUpdateElement,
  breakdownKeys,
} from '@/hooks/breakdown/useBreakdownScene';
import { deleteBreakdownTag } from '@/lib/breakdown/breakdown';
import type { ElementItem, TagItem, BreakdownTag } from '@/types/breakdown';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChevronDown, ChevronsLeft, ChevronsRight, MoreVertical, Plus, Pencil, MinusCircle, Trash2, User, Check } from 'lucide-react';
import { CATEGORY_ICON_MAP, ElementCategoryModal } from '@/components/breakdown/elements/modals/ElementCategoryModal';
import { TEXT_COLORS } from '@/lib/textEditorColors';

type TaggerSidebarProps = {
  screenplayId: string;
  breakdownId: string;
  elements: ElementItem[];
  elementTags: Record<string, TagItem[]>;
  breakdownTags: BreakdownTag[];
  expandedElements: Record<string, boolean>;
  collapsed: boolean;
  onExpandToggle: (elementId: string) => void;
  onToggleSidebar: () => void;
  onTagClick: (tag: TagItem, element: ElementItem) => void;
  onElementClick?: (element: ElementItem) => void;
};

export const TaggerSidebar = ({
  onToggleSidebar,
  screenplayId,
  breakdownId,
  elements,
  elementTags,
  breakdownTags,
  expandedElements,
  collapsed,
  onExpandToggle,
  onTagClick,
  onElementClick,
}: TaggerSidebarProps) => {
  const [addElementOpen, setAddElementOpen] = useState(false);
  const [addTagOpen, setAddTagOpen] = useState<string | null>(null);
  const [newElementName, setNewElementName] = useState('');
  const [newElementColor, setNewElementColor] = useState('#cccccc');
  const [newElementIcon, setNewElementIcon] = useState<string | null>(null);
  const [newTagName, setNewTagName] = useState('');
  const [newTagQty, setNewTagQty] = useState('1');
  const [tagAllMentions, setTagAllMentions] = useState(false);
  const [openMenuTag, setOpenMenuTag] = useState<{ id: string; name: string } | null>(null);
  const openMenuTagId = openMenuTag?.id ?? null;
  const [menuPos, setMenuPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const [removeSceneDialog, setRemoveSceneDialog] = useState<{ tagId: string; tagName: string } | null>(null);
  const [removeAllDialog, setRemoveAllDialog] = useState<{ tagId: string; tagName: string } | null>(null);
  const [editTagDialog, setEditTagDialog] = useState<{ tagId: string; tagName: string } | null>(null);
  const [editTagNameValue, setEditTagNameValue] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [toast, setToast] = useState<{ visible: boolean; message: string; type: 'success' | 'error' }>({ visible: false, message: '', type: 'error' });

  // Rows that genuinely belong to this scene. A row counts when it is anchored
  // to text in this scene, or when it was attached deliberately from the
  // sidebar (no context text - e.g. a prop that is never named in the
  // dialogue). What this drops are rows left behind by a "tag all mentions"
  // pass that matched nothing here: they claim a piece of text (context_text)
  // but have no position, so nothing is highlighted and the element is not
  // actually in the scene.
  const sceneTags = useMemo(
    () => breakdownTags.filter(
      t => (t.anchorStart !== null && t.anchorEnd !== null) || !t.contextText
    ),
    [breakdownTags]
  );

  // Counts are per distinct element, not per occurrence: PRIYA tagged three
  // times is one element in this scene. The per-row "(xN)" still shows the
  // occurrences.
  const distinctCount = (rows: BreakdownTag[]) => new Set(rows.map(t => t.tagId)).size;

  // Categories with nothing tagged here are hidden by default, but stay one
  // click away - they are the only route to "Add <category>" for a prop or
  // vehicle that is not named in the script.
  const usedElements = elements.filter(el => sceneTags.some(bt => bt.elementId === el.id));
  const emptyCount = elements.length - usedElements.length;
  const visibleElements = showAllCategories ? elements : usedElements;

  const showToast = (message: string, type: 'success' | 'error' = 'error') => {
    setToast({ visible: true, message, type });
    setTimeout(() => setToast({ visible: false, message: '', type: 'error' }), 3000);
  };

  const queryClient = useQueryClient();
  const createCategoryMutation = useCreateElementCategory(screenplayId);
  const getOrCreateElementMutation = useGetOrCreateElement(screenplayId);
  const createBreakdownTagMutation = useCreateBreakdownTag(breakdownId, screenplayId);
  const deleteElementMutation = useDeleteElement(screenplayId);
  const updateElementMutation = useUpdateElement(screenplayId);

  const handleAddElement = async () => {
    if (!newElementName.trim()) return;
    try {
      await createCategoryMutation.mutateAsync({ name: newElementName, color: newElementColor, icon: newElementIcon });
      setNewElementName('');
      setNewElementColor('#cccccc');
      setNewElementIcon(null);
      setAddElementOpen(false);
    } catch {
      showToast('Failed to create element. Please try again.');
    }
  };

  const handleAddTag = async (elementId: string, autoTag: boolean) => {
    if (!newTagName.trim()) return;
    const element = elements.find(el => el.id === elementId);
    const color = element?.default_color || '#cccccc';
    const tagName = newTagName;

    try {
      const result = await getOrCreateElementMutation.mutateAsync({ categoryId: elementId, name: tagName, color });
      setNewTagName('');
      setNewTagQty('1');
      setAddTagOpen(null);

      if (autoTag) {
        createBreakdownTagMutation.mutate({ elementId, tagId: result.id, text: tagName, applyToScene: true });
      } else {
        createBreakdownTagMutation.mutate({ elementId, tagId: result.id });
      }
    } catch {
      showToast('Failed to create tag. Please try again.');
    }
  };

  const handleRemoveFromScene = async () => {
    if (!removeSceneDialog) return;
    const tagId = removeSceneDialog.tagId;
    setDeleting(true);
    setRemoveSceneDialog(null);
    try {
      const tagsToDelete = breakdownTags.filter(t => t.tagId === tagId);
      // Call server action directly per tag (not the shared mutation) to avoid React Query cancelling parallel calls
      const results = await Promise.allSettled(tagsToDelete.map(t => deleteBreakdownTag(t.id)));
      await queryClient.invalidateQueries({ queryKey: breakdownKeys.breakdownTags(breakdownId, screenplayId) });
      const failed = results.filter(r => r.status === 'rejected');
      if (failed.length === tagsToDelete.length) {
        showToast('Failed to remove from scene. Please try again.');
      }
    } catch (err) {
      console.error('[RemoveFromScene] catch error:', err);
      showToast('Failed to remove from scene. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  const handleRemoveAllMentions = async () => {
    if (!removeAllDialog) return;
    const tagId = removeAllDialog.tagId;
    setDeleting(true);
    setRemoveAllDialog(null);
    try {
      await deleteElementMutation.mutateAsync(tagId);
    } catch (err) {
      console.error('[RemoveFromScript] catch error:', err);
      showToast('Failed to remove element. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  const handleEditElement = async () => {
    if (!editTagDialog || !editTagNameValue.trim()) return;
    try {
      await updateElementMutation.mutateAsync({ elementId: editTagDialog.tagId, name: editTagNameValue.trim() });
      setEditTagDialog(null);
      setEditTagNameValue('');
    } catch {
      showToast('Failed to update element. Please try again.');
    }
  };

  if (collapsed) {
    // Collapsed: a thin left rail stays in place with an expand arrow, so the
    // scene elements are always one click away (never fully gone) — matches Docs.
    return (
      <div className="flex h-full w-10 shrink-0 flex-col items-center border-r border-gray-200 bg-white pt-3">
        <button
          type="button"
          aria-label="Show scene elements"
          onClick={onToggleSidebar}
          className="rounded-md p-1.5 text-gray-500 transition-colors hover:bg-gray-100"
        >
          <ChevronsRight size={18} />
        </button>
      </div>
    );
  }

  return (
    <>
      <aside className="w-[280px] border-r bg-white h-full flex flex-col">
        {/* Header */}
        <div className="px-3 py-3 flex items-center justify-between border-b " style={{ backgroundColor: '#F2F4F6', borderBottomColor: '#C6C6CD' }}>
          <h2 className="text-sm font-black text-slate-800 uppercase tracking-wide">
            Scene Elements ({distinctCount(sceneTags)})
          </h2>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" onClick={() => setAddElementOpen(true)} className="h-7 w-7">
              <Plus className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" aria-label="Collapse scene elements" onClick={onToggleSidebar} className="h-7 w-7">
              <ChevronsLeft className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto py-2 space-y-1">
          {visibleElements.map(element => {
            // Only what is actually tagged in this scene belongs in the scene
            // list. `elementTags` holds the whole project library for the
            // category, which is reachable through "Add <category>" below.
            const tags = (elementTags[element.id] || []).filter(
              tag => sceneTags.some(bt => bt.tagId === tag.id)
            );
            const categoryCount = distinctCount(sceneTags.filter(bt => bt.elementId === element.id));
            const expanded = expandedElements[element.id] ?? false;
            const color = element.default_color || '#94a3b8';
            const IconComp = element.icon ? CATEGORY_ICON_MAP[element.icon] : null;

            return (
              <div key={element.id} className="mx-2">
                {/* Category Header Row */}
                <button
                  onClick={() => onExpandToggle(element.id)}
                  className="w-full flex items-center gap-1.5 px-2 py-2 hover:bg-slate-50 transition rounded-md outline-none"
                >
                  {/* Colored left bar */}
                  <span className="w-[3px] h-4 rounded-full shrink-0" style={{ backgroundColor: color }} />
                  {/* Icon (dummy person if none) */}
                  {IconComp
                    ? <IconComp size={13} className="shrink-0" style={{ color }} />
                    : <User size={13} className="shrink-0" style={{ color }} />
                  }
                  <span className="flex-1 text-left text-[16px] font-semibold text-slate-800 truncate">
                    {element.name}
                  </span>
                  <span className="text-[11px] font-bold text-slate-700 bg-slate-100 rounded-full px-1.5 py-0.5 shrink-0">{categoryCount}</span>
                  <ChevronDown
                    size={13}
                    className={`text-slate-400 shrink-0 transition-transform ${expanded ? '' : '-rotate-90'}`}
                  />
                </button>

                {/* Expanded Section */}
                {expanded && (
                  <div className="pb-1 px-1">
                    <div className="space-y-0.5">
                      {tags.length > 0 ? tags.map(tag => {
                        const count = sceneTags.filter(bt => bt.tagId === tag.id).length;
                        return (
                          <div key={tag.id} className="flex items-center gap-1.5 pl-5 pr-1 py-1 rounded hover:bg-slate-50 group">
                            <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
                            <button
                              onClick={() => onTagClick(tag, element)}
                              className="flex-1 text-left text-[14px] truncate text-slate-900 font-medium"
                            >
                              {tag.name}
                            </button>
                            {count > 0 && (
                              <span className="text-[10px] text-slate-400 shrink-0">(x{count})</span>
                            )}
                            <div className="relative shrink-0">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                                  setMenuPos({ top: rect.top, left: rect.right + 4 });
                                  setOpenMenuTag(openMenuTagId === tag.id ? null : { id: tag.id, name: tag.name });
                                }}
                                className="p-0.5 rounded hover:bg-slate-200"
                              >
                                <MoreVertical className="w-3 h-3 text-slate-400" />
                              </button>
                            </div>
                          </div>
                        );
                      }) : (
                        <p className="text-xs text-slate-400 px-1 py-1 italic">Nothing tagged in this scene yet</p>
                      )}
                    </div>

                    {/* Add Tag */}
                    {addTagOpen === element.id ? (
                      <div className="mt-2 px-1">
                        {/* Underline input + QTY */}
                        <div className="flex items-end gap-2 mb-3">
                          <input
                            type="text"
                            placeholder={`Add ${element.name}...`}
                            value={newTagName}
                            onChange={e => setNewTagName(e.target.value)}
                            onKeyDown={e => { if (e.key === 'Enter') handleAddTag(element.id, tagAllMentions); }}
                            autoFocus
                            className="flex-1 border-0 border-b-2 border-blue-500 outline-none text-sm pb-1 bg-transparent placeholder:text-slate-400"
                          />
                          <div className="flex flex-col items-center shrink-0">
                            <span className="text-[10px] font-semibold text-slate-400 mb-0.5">QTY</span>
                            <input
                              type="number"
                              min="1"
                              value={newTagQty}
                              onChange={e => setNewTagQty(e.target.value)}
                              className="w-10 border-0 border-b-2 border-blue-500 outline-none text-sm pb-1 bg-transparent text-center"
                            />
                          </div>
                        </div>
                        <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none mb-3">
                          <input
                            type="checkbox"
                            checked={tagAllMentions}
                            onChange={e => setTagAllMentions(e.target.checked)}
                            className="rounded border-slate-300"
                          />
                          Tag all mentions scene
                        </label>
                        <div className="flex gap-2 justify-end">
                          <button
                            type="button"
                            onClick={() => { setAddTagOpen(null); setNewTagName(''); setNewTagQty('1'); setTagAllMentions(false); }}
                            className="px-4 py-1.5 text-sm font-medium text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAddTag(element.id, tagAllMentions)}
                            disabled={getOrCreateElementMutation.isPending}
                            className="px-4 py-1.5 text-sm font-semibold text-white bg-blue-500 rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => setAddTagOpen(element.id)}
                        className="mt-1 flex items-center gap-1 text-[14px] font-semibold text-blue-600 hover:text-blue-700 pl-5"
                      >
                        <Plus className="w-3 h-3" />
                        Add {element.name}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {emptyCount > 0 && (
            <div className="px-3 pt-1">
              <button
                onClick={() => setShowAllCategories(v => !v)}
                className="w-full py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
              >
                {showAllCategories
                  ? 'Hide empty categories'
                  : `Show ${emptyCount} empty categor${emptyCount === 1 ? 'y' : 'ies'}`}
              </button>
            </div>
          )}

          {/* Footer */}
          <div className="px-3 pb-3 pt-2">
            <button
              onClick={() => setAddElementOpen(true)}
              className="w-full py-2 text-sm font-semibold text-slate-600 hover:text-slate-900 flex items-center justify-center gap-1.5 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add More Category
            </button>
          </div>
        </div>
      </aside>

      {/* Tag context menu — rendered via portal to escape overflow:hidden */}
      {openMenuTagId && typeof document !== 'undefined' && createPortal(
        <>
          <div className="fixed inset-0 z-[199]" onClick={() => setOpenMenuTag(null)} />
          <div
            className="fixed z-[200] bg-white border border-slate-200 rounded-xl shadow-xl py-1 w-52"
            style={{ top: menuPos.top, left: menuPos.left }}
          >
            <button
              className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-3 rounded-t-xl"
              onClick={() => {
                setEditTagDialog({ tagId: openMenuTag!.id, tagName: openMenuTag!.name });
                setEditTagNameValue(openMenuTag!.name);
                setOpenMenuTag(null);
              }}
            >
              <Pencil className="w-4 h-4 text-slate-400 shrink-0" /> Edit Element
            </button>
            <button
              className="w-full text-left px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 flex items-center gap-3"
              onClick={() => { setOpenMenuTag(null); setRemoveSceneDialog({ tagId: openMenuTag!.id, tagName: openMenuTag!.name }); }}
            >
              <MinusCircle className="w-4 h-4 shrink-0" /> Remove from Scene
            </button>
            <button
              className="w-full text-left px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 flex items-center gap-3 rounded-b-xl"
              onClick={() => { setOpenMenuTag(null); setRemoveAllDialog({ tagId: openMenuTag!.id, tagName: openMenuTag!.name }); }}
            >
              <div className="w-4 h-4 bg-red-500 rounded flex items-center justify-center shrink-0">
                <Trash2 className="w-2.5 h-2.5 text-white" />
              </div>
              Remove from Script
            </button>
          </div>
        </>,
        document.body
      )}

      {/* Add Element Modal */}
      {addElementOpen && (
        <ElementCategoryModal
          mode="add"
          target="category"
          inputValue={newElementName}
          onInputChange={setNewElementName}
          categoryColor={newElementColor}
          onColorChange={setNewElementColor}
          categoryIcon={newElementIcon}
          onIconChange={setNewElementIcon}
          onSubmit={handleAddElement}
          onClose={() => setAddElementOpen(false)}
        />
      )}

      {/* Remove From Scene Dialog */}
      {removeSceneDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl w-[420px] shadow-xl overflow-hidden">
            <div className="p-6">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-12 h-12 rounded-lg bg-red-100 flex items-center justify-center shrink-0">
                  <MinusCircle className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">Remove from Scene?</h3>
                  <p className="text-sm text-slate-600 mt-1">
                    Are you sure you want to remove <strong>&quot;{removeSceneDialog.tagName}&quot;</strong> from this scene?
                  </p>
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-sm text-slate-600 flex gap-2">
                <span className="mt-0.5 shrink-0">ℹ️</span>
                <span>This action will untag all mentions in <em>this specific scene</em> only. The asset will remain in your project library.</span>
              </div>
            </div>
            <div className="border-t px-6 py-4 flex justify-end gap-3">
              <Button variant="outline" onClick={() => setRemoveSceneDialog(null)}>Cancel</Button>
              <Button
                variant="destructive"
                disabled={deleting}
                onClick={handleRemoveFromScene}
              >
                <MinusCircle className="w-4 h-4 mr-1.5" />
                {deleting ? 'Removing...' : 'Remove'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Element Dialog */}
      {editTagDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl w-[380px] shadow-xl overflow-hidden">
            <div className="p-6">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center shrink-0">
                  <Pencil className="w-6 h-6 text-blue-600" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-slate-900">Edit Element</h3>
                  <p className="text-sm text-slate-600 mt-1">Rename &quot;{editTagDialog.tagName}&quot;</p>
                </div>
              </div>
              <input
                type="text"
                value={editTagNameValue}
                onChange={e => setEditTagNameValue(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') handleEditElement(); if (e.key === 'Escape') setEditTagDialog(null); }}
                autoFocus
                className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-300"
                placeholder="Element name"
              />
            </div>
            <div className="border-t px-6 py-4 flex justify-end gap-3">
              <Button variant="outline" onClick={() => setEditTagDialog(null)}>Cancel</Button>
              <Button
                variant="brand"
                disabled={updateElementMutation.isPending || !editTagNameValue.trim()}
                onClick={handleEditElement}
              >
                {updateElementMutation.isPending ? 'Saving...' : 'Save'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast.visible && (
        <div className="fixed bottom-6 right-6 z-[300] animate-in slide-in-from-bottom-4">
          <div className={`rounded-lg px-5 py-3 shadow-lg border flex items-center gap-3 ${toast.type === 'error' ? 'bg-red-50 border-red-200 text-red-800' : 'bg-green-50 border-green-200 text-green-800'}`}>
            <span className="text-base">{toast.type === 'error' ? '✕' : '✓'}</span>
            <span className="text-sm font-medium">{toast.message}</span>
          </div>
        </div>
      )}

      {/* Remove All Mentions Dialog */}
      {removeAllDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl w-[420px] shadow-xl overflow-hidden">
            <div className="p-6">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-12 h-12 rounded-lg bg-red-100 flex items-center justify-center shrink-0">
                  <Trash2 className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">Remove from Script?</h3>
                  <p className="text-sm text-slate-600 mt-1">
                    This will permanently remove <strong>&quot;{removeAllDialog.tagName}&quot;</strong> and all its tags from every scene in the entire script. This action cannot be undone.
                  </p>
                </div>
              </div>
              <div className="border border-slate-200 rounded-lg p-3">
                <p className="text-[10px] font-semibold tracking-widest text-slate-400 uppercase mb-2">Affected Elements</p>
                <div className="flex flex-wrap gap-2">
                  <span className="text-xs bg-slate-100 text-slate-600 rounded px-2 py-1">
                    {breakdownTags.filter(t => t.tagId === removeAllDialog.tagId).length} Scene Occurrences
                  </span>
                </div>
              </div>
            </div>
            <div className="border-t px-6 py-4 flex justify-end gap-3">
              <Button variant="outline" onClick={() => setRemoveAllDialog(null)}>Cancel</Button>
              <Button
                variant="destructive"
                disabled={deleting}
                onClick={handleRemoveAllMentions}
              >
                {deleting ? 'Removing...' : 'Remove Everywhere'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
