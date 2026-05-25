'use client';

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  useCreateElementCategory,
  useGetOrCreateElement,
  useCreateBreakdownTag,
  useDeleteBreakdownTag,
  useDeleteElement,
  useUpdateElement,
} from '@/hooks/breakdown/useBreakdownScene';
import type { ElementItem, TagItem, BreakdownTag } from '@/types/breakdown';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChevronDown, ChevronRight, MoreVertical, Plus, PanelLeftOpen, Pencil, MinusCircle, Trash2, User, Check } from 'lucide-react';
import { CATEGORY_ICON_MAP } from '@/components/breakdown/elements/modals/ElementCategoryModal';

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
  onTagAll: (tagName: string, elementId: string, tagId: string) => void;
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
  onTagAll,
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
  const [toast, setToast] = useState<{ visible: boolean; message: string; type: 'success' | 'error' }>({ visible: false, message: '', type: 'error' });

  const showToast = (message: string, type: 'success' | 'error' = 'error') => {
    setToast({ visible: true, message, type });
    setTimeout(() => setToast({ visible: false, message: '', type: 'error' }), 3000);
  };

  const createCategoryMutation = useCreateElementCategory(screenplayId);
  const getOrCreateElementMutation = useGetOrCreateElement(screenplayId);
  const createBreakdownTagMutation = useCreateBreakdownTag(breakdownId, screenplayId);
  const deleteBreakdownTagMutation = useDeleteBreakdownTag(breakdownId, screenplayId);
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
        onTagAll(tagName, elementId, result.id);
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
      await Promise.all(tagsToDelete.map(t => deleteBreakdownTagMutation.mutateAsync(t.id)));
    } catch {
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
    } catch {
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
    return (
      <Button
        variant="outline"
        onClick={onToggleSidebar}
        className="absolute left-0 top-4 z-20 rounded-l-none shadow-sm h-10 px-3 bg-white"
      >
        <PanelLeftOpen className="w-4 h-4 mr-2" />
        Scene Elements
      </Button>
    );
  }

  return (
    <>
      <aside className="w-[280px] border-r bg-white h-full flex flex-col">
        {/* Header */}
        <div className="px-3 flex items-center justify-between border-b h-[33px]" style={{ backgroundColor: '#F2F4F6', borderBottomColor: '#C6C6CD' }}>
          <h2 className="text-xs font-black text-slate-900 uppercase tracking-wide">
            Scene Elements ({breakdownTags.length})
          </h2>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" onClick={() => setAddElementOpen(true)} className="h-7 w-7">
              <Plus className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={onToggleSidebar} className="h-7 w-7">
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto py-2 space-y-1">
          {elements.map(element => {
            const tags = elementTags[element.id] || [];
            const categoryCount = breakdownTags.filter(bt => bt.elementId === element.id).length;
            const expanded = expandedElements[element.id] ?? false;
            const color = element.default_color || '#94a3b8';
            const IconComp = element.icon ? CATEGORY_ICON_MAP[element.icon] : null;

            return (
              <div key={element.id} className={`mx-2 rounded-lg ${expanded ? 'border border-slate-200 bg-slate-50/50' : ''}`}>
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
                        const count = breakdownTags.filter(bt => bt.tagId === tag.id).length;
                        const active = count > 0;
                        return (
                          <div key={tag.id} className="flex items-center gap-1.5 pl-5 pr-1 py-1 rounded hover:bg-slate-50 group">
                            <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
                            <button
                              onClick={() => onTagClick(tag, element)}
                              className={`flex-1 text-left text-[14px] truncate ${active ? 'text-slate-900 font-medium' : 'text-slate-500'}`}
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
                        <p className="text-xs text-slate-400 px-1 py-1 italic">No tags yet</p>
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
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-96 shadow-xl">
            <h3 className="text-lg font-semibold mb-4">Add Element</h3>
            <Input
              placeholder="Element name (e.g., Props, Cast, Extras)"
              value={newElementName}
              onChange={e => setNewElementName(e.target.value)}
              className="mb-3"
            />
            <label className="text-sm block mb-2">Color</label>
            <div className="flex flex-wrap gap-2 mb-4">
              {['#ef4444','#f97316','#facc15','#84cc16','#22c55e','#14b8a6','#38bdf8','#3b82f6',
                '#7c3aed','#d946ef','#ec4899','#fb7185','#92400e','#065f46','#64748b','#111827'].map(color => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setNewElementColor(color)}
                  className="w-8 h-8 rounded-full flex items-center justify-center transition-transform hover:scale-110"
                  style={{ backgroundColor: color, outline: newElementColor === color ? `3px solid ${color}` : 'none', outlineOffset: '2px' }}
                >
                  {newElementColor === color && <Check className="w-4 h-4 text-white" strokeWidth={3} />}
                </button>
              ))}
            </div>
            <label className="text-sm block mb-2">Icon <span className="text-gray-400 font-normal">(optional)</span></label>
            <div className="grid grid-cols-10 gap-1 mb-4">
              {Object.entries(CATEGORY_ICON_MAP).map(([name, Icon]) => (
                <button
                  key={name}
                  type="button"
                  title={name}
                  onClick={() => setNewElementIcon(newElementIcon === name ? null : name)}
                  className={`p-1.5 rounded hover:bg-gray-100 transition-colors ${newElementIcon === name ? 'ring-2 ring-offset-1 ring-blue-500 bg-blue-50' : ''}`}
                >
                  <Icon size={16} style={{ color: newElementColor || '#4b5563' }} />
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={() => setAddElementOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="brand"
                onClick={handleAddElement}
                disabled={createCategoryMutation.isPending}
              >
                {createCategoryMutation.isPending ? 'Saving...' : 'Save Element'}
              </Button>
              
            </div>
          </div>
        </div>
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
