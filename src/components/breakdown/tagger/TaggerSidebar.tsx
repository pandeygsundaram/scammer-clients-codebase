'use client';

import React, { useState } from 'react';
import {
  useCreateElementCategory,
  useGetOrCreateElement,
  useCreateBreakdownTag,
  useDeleteBreakdownTag,
  useDeleteElement,
} from '@/hooks/breakdown/useBreakdownScene';
import type { ElementItem, TagItem, BreakdownTag } from '@/types/breakdown';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChevronDown, ChevronRight, MoreVertical, Plus, PanelLeftOpen } from 'lucide-react';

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
  const [newTagName, setNewTagName] = useState('');
  const [deleteDialog, setDeleteDialog] = useState<{
    visible: boolean;
    tagId: string | null;
    tagName: string;
  }>({ visible: false, tagId: null, tagName: '' });
  const [deleting, setDeleting] = useState(false);

  const createCategoryMutation = useCreateElementCategory(screenplayId);
  const getOrCreateElementMutation = useGetOrCreateElement(screenplayId);
  const createBreakdownTagMutation = useCreateBreakdownTag(breakdownId, screenplayId);
  const deleteBreakdownTagMutation = useDeleteBreakdownTag(breakdownId, screenplayId);
  const deleteElementMutation = useDeleteElement(screenplayId);

  const handleAddElement = async () => {
    if (!newElementName.trim()) return;
    try {
      await createCategoryMutation.mutateAsync({ name: newElementName, color: newElementColor });
      setNewElementName('');
      setNewElementColor('#cccccc');
      setAddElementOpen(false);
    } catch (error) {
      console.error('Failed to create element:', error);
    }
  };

  const handleAddTag = async (elementId: string, autoTag: boolean) => {
    if (!newTagName.trim()) return;
    const element = elements.find(el => el.id === elementId);
    const color = element?.default_color || '#cccccc';
    const tagName = newTagName;

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = await getOrCreateElementMutation.mutateAsync({ categoryId: elementId, name: tagName, color }) as any;
      setNewTagName('');
      setAddTagOpen(null);

      if (autoTag) {
        onTagAll(tagName, elementId, result.id);
      } else {
        createBreakdownTagMutation.mutate({ elementId, tagId: result.id });
      }
    } catch (error) {
      console.error('Failed to create tag:', error);
      alert(`Error creating tag: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteDialog.tagId) return;
    const tagId = deleteDialog.tagId;
    setDeleting(true);
    setDeleteDialog({ visible: false, tagId: null, tagName: '' });

    try {
      const tagsToDelete = breakdownTags.filter(t => t.tagId === tagId);
      await Promise.all(tagsToDelete.map(t => deleteBreakdownTagMutation.mutateAsync(t.id)));
      await deleteElementMutation.mutateAsync(tagId);
    } catch (error) {
      console.error('Failed to delete item:', error);
      alert('Failed to delete item. Please try again.');
    } finally {
      setDeleting(false);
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
        <div className="px-4 py-3 border-b flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">
            Scene Elements ({breakdownTags.length})
          </h2>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setAddElementOpen(true)}
              className="h-8 w-8"
            >
              <Plus className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleSidebar}
              className="h-8 w-8"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2">
          {elements.map(element => {
            const tags = elementTags[element.id] || [];
            const categoryCount = breakdownTags.filter(bt => bt.elementId === element.id).length;
            const expanded = expandedElements[element.id] ?? true;

            return (
              <div key={element.id} className="rounded-md border border-slate-200 overflow-hidden">
                {/* Section Header */}
                <button
                  onClick={() => onExpandToggle(element.id)}
                  className="w-full px-3 py-2 flex items-center hover:bg-slate-50 transition"
                >
                  <span
                    className="w-1.5 h-6 rounded-full mr-3 shrink-0"
                    style={{ backgroundColor: element.default_color || '#94a3b8' }}
                  />
                  <span className="flex-1 text-left text-sm font-medium text-slate-800">
                    {element.name} ({categoryCount})
                  </span>
                  {expanded ? (
                    <ChevronDown className="w-4 h-4 text-slate-500" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-slate-500" />
                  )}
                </button>

                {/* Expanded Section */}
                {expanded && (
                  <div className="border-t bg-slate-50 px-3 py-2">
                    <div className="space-y-1">
                      {tags.length > 0 ? (
                        tags.map(tag => {
                          const count = breakdownTags.filter(bt => bt.tagId === tag.id).length;
                          const active = count > 0;

                          return (
                            <div
                              key={tag.id}
                              className="h-8 px-2 rounded-md flex items-center justify-between hover:bg-white group"
                            >
                              <Button
                                variant="ghost"
                                onClick={() => onTagClick(tag, element)}
                                className="flex-1 justify-start h-8 px-0 hover:bg-transparent"
                              >
                                <span
                                  className={`text-sm truncate ${
                                    active ? 'text-slate-900 font-medium' : 'text-slate-400'
                                  }`}
                                >
                                  {tag.name}
                                </span>
                              </Button>

                              <div className="flex items-center gap-2">
                                {count > 0 && (
                                  <span className="text-[11px] px-1.5 py-0.5 rounded bg-blue-100 text-blue-700">
                                    x{count}
                                  </span>
                                )}
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() =>
                                    setDeleteDialog({ visible: true, tagId: tag.id, tagName: tag.name })
                                  }
                                  className="h-7 w-7 opacity-0 group-hover:opacity-100"
                                >
                                  <MoreVertical className="w-4 h-4 text-slate-400" />
                                </Button>
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        <div className="text-xs text-slate-400 px-2 py-2 italic">No tags yet</div>
                      )}
                    </div>

                    {/* Add Tag */}
                    {addTagOpen === element.id ? (
                      <div className="space-y-2 mt-2">
                        <Input
                          placeholder="Tag name"
                          value={newTagName}
                          onChange={e => setNewTagName(e.target.value)}
                          className="h-9 text-sm"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <Button
                            size="sm"
                            variant="brand"
                            onClick={() => handleAddTag(element.id, true)}
                            disabled={getOrCreateElementMutation.isPending}
                          >
                            Tag All
                          </Button>
                          <Button
                            size="sm"
                            variant="brand"
                            onClick={() => handleAddTag(element.id, false)}
                            disabled={getOrCreateElementMutation.isPending}
                          >
                            Add
                          </Button>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full"
                          onClick={() => {
                            setAddTagOpen(null);
                            setNewTagName('');
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setAddTagOpen(element.id)}
                        className="mt-2 px-0 text-blue-600 hover:text-blue-700"
                      >
                        <Plus className="w-3.5 h-3.5 mr-1" />
                        Add Tag
                      </Button>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {/* Footer */}
          <Button
            variant="outline"
            className="w-full border-dashed"
            onClick={() => setAddElementOpen(true)}
          >
            + Add More Elements
          </Button>
        </div>
      </aside>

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
            <input
              type="color"
              value={newElementColor}
              onChange={e => setNewElementColor(e.target.value)}
              className="w-full h-10 mb-4"
            />
            <div className="grid grid-cols-2 gap-2">
              <Button
                onClick={handleAddElement}
                disabled={createCategoryMutation.isPending}
              >
                {createCategoryMutation.isPending ? 'Adding...' : 'Add'}
              </Button>
              <Button variant="outline" onClick={() => setAddElementOpen(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteDialog.visible && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-[420px] shadow-xl">
            <h3 className="text-lg font-semibold mb-2">Delete Item</h3>
            <p className="text-sm text-slate-600 mb-4">
              Are you sure you want to delete &quot;{deleteDialog.tagName}&quot;? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setDeleteDialog({ visible: false, tagId: null, tagName: '' })}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                disabled={deleting || deleteElementMutation.isPending || deleteBreakdownTagMutation.isPending}
                onClick={handleDeleteConfirm}
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
