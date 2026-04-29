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

type TaggerSidebarProps = {
  screenplayId: string;
  breakdownId: string;
  elements: ElementItem[];
  elementTags: Record<string, TagItem[]>;
  breakdownTags: BreakdownTag[];
  expandedElements: Record<string, boolean>;
  collapsed: boolean;
  onExpandToggle: (elementId: string) => void;
  onTagClick: (tag: TagItem, element: ElementItem) => void;
  onTagAll: (tagName: string, elementId: string, tagId: string) => void;
};

export const TaggerSidebar = ({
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
    setDeleteDialog({ visible: false, tagId: null, tagName: '' });

    try {
      const tagsToDelete = breakdownTags.filter(t => t.tagId === tagId);
      await Promise.all(tagsToDelete.map(t => deleteBreakdownTagMutation.mutateAsync(t.id)));
      await deleteElementMutation.mutateAsync(tagId);
    } catch (error) {
      console.error('Failed to delete item:', error);
      alert('Failed to delete item. Please try again.');
    }
  };

  return (
    <aside
      className={`bg-gray-50 border-r border-gray-200 overflow-y-auto transition-all duration-300 ${
        collapsed ? 'w-0' : 'w-60'
      }`}
    >
      <div className={`p-4 ${collapsed ? 'hidden' : ''}`}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Scene Elements</h2>
          <button
            onClick={() => setAddElementOpen(true)}
            className="cursor-pointer text-blue-600 hover:text-blue-700 text-2xl leading-none"
            title="Add Element"
          >
            +
          </button>
        </div>

        <div className="space-y-2">
          {elements.map(element => {
            const sceneTags = elementTags[element.id] || [];
            return (
              <div key={element.id} className="border border-gray-200 rounded-lg bg-white">
                <button
                  onClick={() => onExpandToggle(element.id)}
                  className="w-full flex items-center justify-between p-3 hover:bg-gray-50"
                  style={{ borderLeft: `4px solid ${element.default_color}` }}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{element.name}</span>
                    <span className="text-xs text-gray-500">({sceneTags.length})</span>
                  </div>
                  <span className="text-gray-400">{expandedElements[element.id] ? '▼' : '▶'}</span>
                </button>

                {expandedElements[element.id] && (
                  <div className="p-2 border-t border-gray-200">
                    <div className="space-y-1">
                      {sceneTags.length > 0 ? (
                        sceneTags.map(tag => {
                          const occurrenceCount = breakdownTags.filter(bt => bt.tagId === tag.id).length;
                          return (
                            <div
                              key={tag.id}
                              className="flex items-center justify-between px-2 py-1 rounded hover:bg-gray-100 group"
                            >
                              <button
                                onClick={() => onTagClick(tag, element)}
                                className={`flex-1 text-left text-sm ${occurrenceCount > 0 ? '' : 'opacity-60'}`}
                                title="Click to tag all occurrences in scene"
                              >
                                <div className="flex items-center justify-between">
                                  <span>{tag.name}</span>
                                  {occurrenceCount > 0 && (
                                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                                      x{occurrenceCount}
                                    </span>
                                  )}
                                </div>
                              </button>
                              <button
                                onClick={() =>
                                  setDeleteDialog({ visible: true, tagId: tag.id, tagName: tag.name })
                                }
                                className="ml-2 p-1 text-gray-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                                title="Delete tag"
                              >
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                  <path
                                    fillRule="evenodd"
                                    d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                              </button>
                            </div>
                          );
                        })
                      ) : (
                        <div className="text-xs text-gray-500 italic px-2 py-2">
                          No tags yet. Add one below.
                        </div>
                      )}
                    </div>

                    {addTagOpen === element.id && (
                      <div className="mt-2 p-2 bg-white border rounded">
                        <input
                          type="text"
                          placeholder="Tag name (e.g., coffee, table, gun)"
                          value={newTagName}
                          onChange={e => setNewTagName(e.target.value)}
                          className="w-full px-2 py-1 border rounded text-sm mb-2"
                        />
                        <div className="text-xs text-gray-500 mb-2">
                          Uses element color:{' '}
                          <span style={{ color: element.default_color || '#cccccc' }}>●</span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleAddTag(element.id, true)}
                            disabled={getOrCreateElementMutation.isPending}
                            className="flex-1 px-3 py-1 bg-blue-600 text-white rounded text-sm disabled:bg-blue-300"
                            title="Create tag and auto-tag all occurrences"
                          >
                            Tag All
                          </button>
                          <button
                            onClick={() => handleAddTag(element.id, false)}
                            disabled={getOrCreateElementMutation.isPending}
                            className="flex-1 px-3 py-1 bg-blue-600 text-white rounded text-sm disabled:bg-blue-300"
                            title="Create tag only"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    )}

                    <button
                      onClick={() => {
                        if (addTagOpen === element.id) {
                          setAddTagOpen(null);
                          setNewTagName('');
                        } else {
                          setAddTagOpen(element.id);
                        }
                      }}
                      className={`w-full text-left px-2 py-1 text-sm rounded mt-2 ${
                        addTagOpen === element.id
                          ? 'text-gray-600 hover:bg-gray-100'
                          : 'text-blue-600 hover:bg-gray-100'
                      }`}
                    >
                      {addTagOpen === element.id ? 'Cancel' : '+ Add Tag'}
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Add Element Modal */}
        {addElementOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-96">
              <h3 className="text-lg font-semibold mb-4">Add Element</h3>
              <input
                type="text"
                placeholder="Element name (e.g., Props, Cast, Extras)"
                value={newElementName}
                onChange={e => setNewElementName(e.target.value)}
                className="w-full px-3 py-2 border rounded mb-3"
              />
              <label className="block text-sm mb-2">Color:</label>
              <input
                type="color"
                value={newElementColor}
                onChange={e => setNewElementColor(e.target.value)}
                className="w-full mb-4"
              />
              <div className="flex gap-3">
                <button
                  onClick={handleAddElement}
                  disabled={createCategoryMutation.isPending}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-blue-300"
                >
                  {createCategoryMutation.isPending ? 'Adding...' : 'Add'}
                </button>
                <button
                  onClick={() => setAddElementOpen(false)}
                  className="flex-1 px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Dialog */}
        {deleteDialog.visible && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md shadow-xl">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Delete Item</h3>
              <p className="text-sm text-gray-600 mb-4">
                Are you sure you want to delete &quot;{deleteDialog.tagName}&quot;? This action cannot be undone.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setDeleteDialog({ visible: false, tagId: null, tagName: '' })}
                  className="px-4 py-2 bg-gray-100 text-gray-800 rounded hover:bg-gray-200 font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteConfirm}
                  disabled={deleteElementMutation.isPending || deleteBreakdownTagMutation.isPending}
                  className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 font-medium disabled:bg-red-400 disabled:cursor-not-allowed"
                >
                  {deleteElementMutation.isPending ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
