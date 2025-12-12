'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { getSceneContent, getSceneNote, saveSceneNote, getElementCategories, getElementsByCategory, createElementCategory, getOrCreateElement, getBreakdownTags, createBreakdownTag, deleteBreakdownTag } from '@/lib/breakdown/breakdown';

type BlockType = 'scene' | 'action' | 'character' | 'parenthetical' | 'dialogue' | 'transition' | 'general';

type CustomElement = {
  type: BlockType;
  id: string;
  sceneIndex?: number;
  sceneLabel?: string;
  children: { text: string }[];
};

// element_category = Elements (e.g., Props, Cast, Extras)
type ElementItem = {
  id: string;
  name: string;
  description?: string | null;
  default_color: string | null;
};

// element = Tags under elements (e.g., coffee, table, gun)
type TagItem = {
  id: string;
  category_id: string;  // Links to ElementItem
  name: string;
  icon?: string | null;
  default_color?: string | null;
  default_qty?: number | null;
};

type BreakdownTag = {
  id: string;
  elementId: string;
  tagId: string | null;
  anchorStart: number | null;
  anchorEnd: number | null;
  contextText: string | null;
  occurrenceIndex: number | null;
  notes: string | null;
  elementName: string | null;
  elementColor: string | null;
};

// Calculate string similarity using Levenshtein distance
const calculateSimilarity = (str1: string, str2: string): number => {
  const s1 = str1.toLowerCase();
  const s2 = str2.toLowerCase();
  
  if (s1 === s2) return 1;
  if (s1.includes(s2) || s2.includes(s1)) return 0.9;
  
  const len1 = s1.length;
  const len2 = s2.length;
  const matrix: number[][] = Array(len2 + 1).fill(null).map(() => Array(len1 + 1).fill(0));
  
  for (let i = 0; i <= len1; i++) matrix[0][i] = i;
  for (let j = 0; j <= len2; j++) matrix[j][0] = j;
  
  for (let j = 1; j <= len2; j++) {
    for (let i = 1; i <= len1; i++) {
      const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
      matrix[j][i] = Math.min(
        matrix[j][i - 1] + 1,
        matrix[j - 1][i] + 1,
        matrix[j - 1][i - 1] + cost
      );
    }
  }
  
  const distance = matrix[len2][len1];
  const maxLen = Math.max(len1, len2);
  return 1 - (distance / maxLen);
};

const SCRIPT_FONT = '"Courier Prime", Courier, monospace';

const BlockRenderer = ({ 
  element, 
  tagHighlights, 
  blockStartIndex, 
  onTextSelect 
}: { 
  element: CustomElement; 
  tagHighlights: BreakdownTag[]; 
  blockStartIndex: number;
  onTextSelect: (start: number, end: number, text: string, rect: DOMRect) => void;
}) => {
  const baseStyle = { fontFamily: SCRIPT_FONT };
  const blockRef = useRef<HTMLDivElement>(null);
  
  const handleMouseUp = () => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) return;
    
    const selectedText = selection.toString().trim();
    if (!selectedText) return;
    
    // Get selection position relative to the entire script
    const range = selection.getRangeAt(0);
    const blockText = element.children.map(c => c.text).join('\n');
    
    // Find the offset within this block
    const preSelectionRange = range.cloneRange();
    if (blockRef.current) {
      preSelectionRange.selectNodeContents(blockRef.current);
      preSelectionRange.setEnd(range.startContainer, range.startOffset);
      const startOffset = preSelectionRange.toString().length;
      
      const start = blockStartIndex + startOffset;
      const end = start + selectedText.length;
      
      // Get bounding rect for dropdown position
      const rect = range.getBoundingClientRect();
      onTextSelect(start, end, selectedText, rect);
    }
  };
  
  const renderTextWithHighlights = (text: string, blockStart: number) => {
    const blockEnd = blockStart + text.length;
    const sorted = tagHighlights
      .filter(h => {
        if (h.anchorStart === null || h.anchorEnd === null) return false;
        const hStart = h.anchorStart;
        const hEnd = h.anchorEnd;
        return hStart < blockEnd && hEnd > blockStart;
      })
      .sort((a, b) => (a.anchorStart || 0) - (b.anchorStart || 0));
    
    if (sorted.length === 0) return text;
    
    const parts: React.ReactElement[] = [];
    let lastIndex = 0;
    
    sorted.forEach((highlight, idx) => {
      const start = Math.max(0, (highlight.anchorStart || 0) - blockStart);
      const end = Math.min(text.length, (highlight.anchorEnd || 0) - blockStart);
      
      if (start >= text.length || end <= 0) return;
      
      if (start > lastIndex) {
        parts.push(<span key={`text-${idx}`}>{text.slice(lastIndex, start)}</span>);
      }
      
      const highlightColor = highlight.elementColor || '#4f46e5';
      
     
      parts.push(
        <span
          key={`mark-${idx}`}
          style={{
            color: highlightColor,
            fontWeight: 'bold',
            cursor: 'pointer',
          }}
          className="text-current"
          title={`${highlight.elementName || ''}`}
        >
          {text.slice(start, end)}
        </span>
      );
      
      lastIndex = end;
    });
    
    // Add remaining text
    if (lastIndex < text.length) {
      parts.push(<span key="text-end">{text.slice(lastIndex)}</span>);
    }
    
    return <>{parts}</>;
  };
  
  const text = element.children.map(c => c.text).join('\n');
  
  switch (element.type) {
    case 'scene': {
      const sceneLabel = element.sceneLabel || '';
      return (
        <div ref={blockRef} onMouseUp={handleMouseUp} className="relative flex items-start mt-8 mb-4 tracking-wider" style={{ minHeight: 32, ...baseStyle }}>
          <span className="absolute left-[-48px] top-0 text-black font-mono w-12 text-right select-none">
            {sceneLabel}
          </span>
          <div className="flex-1 uppercase font-bold text-black px-2" style={{ minHeight: 32 }}>
            {renderTextWithHighlights(text, blockStartIndex)}
          </div>
          <span className="absolute right-[-48px] top-0 text-black font-mono w-12 text-left select-none">
            {sceneLabel}
          </span>
        </div>
      );
    }
    case 'action':
      return (
        <div ref={blockRef} onMouseUp={handleMouseUp} className="mb-4 px-6 sm:px-16" style={{ ...baseStyle }}>
          {renderTextWithHighlights(text, blockStartIndex)}
        </div>
      );
    case 'character':
      return (
        <div ref={blockRef} onMouseUp={handleMouseUp} className="uppercase text-center mb-1 mt-4 font-medium tracking-wide w-full" style={{ ...baseStyle }}>
          {renderTextWithHighlights(text, blockStartIndex)}
        </div>
      );
    case 'parenthetical':
      return (
        <div ref={blockRef} onMouseUp={handleMouseUp} className="text-sm text-center mb-1 italic relative mx-auto max-w-md" style={{ ...baseStyle }}>
          <span className="select-none inline">(</span>
          <span style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', display: 'inline' }}>
            {renderTextWithHighlights(text, blockStartIndex)}
          </span>
          <span className="select-none inline">)</span>
        </div>
      );
    case 'dialogue':
      return (
        <div ref={blockRef} onMouseUp={handleMouseUp} className="text-left mb-4 px-6 sm:px-24" style={{ ...baseStyle }}>
          {renderTextWithHighlights(text, blockStartIndex)}
        </div>
      );
    case 'transition':
      return (
        <div ref={blockRef} onMouseUp={handleMouseUp} className="uppercase text-right mb-4 mt-4 font-medium tracking-wide px-6 sm:px-16" style={{ ...baseStyle }}>
          {renderTextWithHighlights(text, blockStartIndex)}
        </div>
      );
    case 'general':
    default:
      return (
        <div ref={blockRef} onMouseUp={handleMouseUp} className="mb-4 px-6 sm:px-16" style={{ ...baseStyle }}>
          {renderTextWithHighlights(text, blockStartIndex)}
        </div>
      );
  }
};

export const TaggerEditor = ({ breakdownId, onMountToggle }: { breakdownId: string; onMountToggle?: (toggleFn: () => void) => void }) => {
  const [sceneContent, setSceneContent] = useState<{ heading: string; nodes: CustomElement[]; characters: string[] } | null>(null);
  const [sceneNote, setSceneNote] = useState<string>('');
  const [elements, setElements] = useState<ElementItem[]>([]);
  const [expandedElements, setExpandedElements] = useState<Record<string, boolean>>({});
  const [elementTags, setElementTags] = useState<Record<string, TagItem[]>>({});
  const [breakdownTags, setBreakdownTags] = useState<BreakdownTag[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  
  const handleToggleSidebar = useCallback(() => {
    setSidebarCollapsed(prev => !prev);
  }, []);
  
  // Expose toggle function to parent component
  useEffect(() => {
    if (onMountToggle) {
      onMountToggle(handleToggleSidebar);
    }
  }, [onMountToggle, handleToggleSidebar]);
  
  // Modal states
  const [addElementOpen, setAddElementOpen] = useState(false);
  const [addTagOpen, setAddTagOpen] = useState<string | null>(null);
  
  // Ref for the scrollable container
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  
  // Text selection dropdown state - stores position relative to scroll container
  const [selectionDropdown, setSelectionDropdown] = useState<{
    visible: boolean;
    start: number;
    end: number;
    text: string;
    top: number;
    left: number;
  }>({ visible: false, start: 0, end: 0, text: '', top: 0, left: 0 });
  
  // Form states
  const [newElementName, setNewElementName] = useState('');
  const [newElementColor, setNewElementColor] = useState('#cccccc');
  const [newTagName, setNewTagName] = useState('');
  
  // Auto-tag characters found in the scene
  const autoTagCharacters = async (
    content: { heading: string; nodes: CustomElement[]; characters: string[] },
    elementItems: ElementItem[],
    existingTags: BreakdownTag[]
  ) => {
    // Find the "Cast" element category
    const castElement = elementItems.find(e => e.name.toLowerCase() === 'cast');
    if (!castElement) return;
    
    // Get all tags under Cast
    const castTags = await getElementsByCategory(castElement.id);
    
    // Get full scene text for searching
    const fullText = content.nodes.map(n => n.children.map(c => c.text).join('\n')).join('\n');
    
    // For each character in the scene, check if they have a corresponding tag
    for (const character of content.characters) {
      // Find matching tag (case-insensitive)
      const matchingTag = castTags.find((tag: { name: string; }) => 
        tag.name.toLowerCase() === character.toLowerCase()
      );
      
      if (matchingTag) {
        // Check if this character is already tagged in this scene
        const alreadyTagged = existingTags.some(t => t.tagId === matchingTag.id);
        
        if (!alreadyTagged) {
          // Auto-tag all occurrences of this character
          await tagAllOccurrences(character, castElement.id, matchingTag.id);
        }
      }
    }
  };
  
  // Load scene content and categories
  useEffect(() => {
    loadData();
  }, [breakdownId]);
  
  const loadData = async () => {
    setLoading(true);
    try {
      const [content, note, elementItems, tags] = await Promise.all([
        getSceneContent(breakdownId),
        getSceneNote(breakdownId),
        getElementCategories(), // Returns elements (was categories)
        getBreakdownTags(breakdownId),
      ]);
      
      setSceneContent(content);
      setSceneNote(note || '');
      setElements(elementItems);
      setBreakdownTags(tags as BreakdownTag[]);
      
      // Load all tags for each element (show all, not just used in scene)
      const tagsMap: Record<string, TagItem[]> = {};
      
      for (const element of elementItems) {
        const allTags = await getElementsByCategory(element.id);
        tagsMap[element.id] = allTags;
      }
      setElementTags(tagsMap);
      
      // Auto-tag characters if Cast element exists
      await autoTagCharacters(content, elementItems, tags);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleSaveNote = async () => {
    setSaving(true);
    try {
      await saveSceneNote(breakdownId, sceneNote);
    } catch (error) {
      console.error('Failed to save note:', error);
    } finally {
      setSaving(false);
    }
  };
  
  const handleAddElement = async () => {
    if (!newElementName.trim()) return;
    
    try {
      await createElementCategory(newElementName, '', newElementColor); // Creates element
      setNewElementName('');
      setNewElementColor('#cccccc');
      setAddElementOpen(false);
      await loadData();
    } catch (error) {
      console.error('Failed to create element:', error);
    }
  };
  
  const handleAddTag = async (elementId: string, autoTag: boolean = false) => {
    if (!newTagName.trim()) return;
    
    try {
      // Get element for color info
      const element = elements.find(el => el.id === elementId);
      const elementColor = element?.default_color || '#cccccc';
      
      // Get or create the tag with element's color (handles duplicates across scenes)
      const result = await getOrCreateElement(elementId, newTagName, undefined, elementColor);
      const tagName = newTagName; // Save before clearing
      setNewTagName('');
      setAddTagOpen(null);
      
      // If autoTag is true, search and tag all occurrences in THIS SCENE ONLY
      if (autoTag && sceneContent) {
        // Pass elementId and tagId to track which specific tag was used
        await tagAllOccurrences(tagName, elementId, result.id);
      }
      
      await loadData();
    } catch (error) {
      console.error('Failed to create tag:', error);
    }
  };
  
  // Create tag from dropdown and tag the selected text (or all occurrences)
  const handleCreateTagFromDropdown = async (elementId: string, tagAll: boolean = false) => {
    if (!selectionDropdown.visible || !selectionDropdown.text) return;
    
    try {
      // Get element for color info
      const element = elements.find(el => el.id === elementId);
      const elementColor = element?.default_color || '#cccccc';
      
      // Get or create the tag
      const result = await getOrCreateElement(elementId, selectionDropdown.text, undefined, elementColor);
      
      if (tagAll) {
        // Tag all occurrences
        await tagAllOccurrences(selectionDropdown.text, elementId, result.id);
      } else {
        // Tag just the selected text
        await createBreakdownTag(
          breakdownId,
          elementId,
          result.id,
          selectionDropdown.start,
          selectionDropdown.end,
          selectionDropdown.text
        );
      }
      
      closeSelectionDropdown();
      window.getSelection()?.removeAllRanges();
      await loadData();
    } catch (error) {
      console.error('Failed to create tag from dropdown:', error);
    }
  };
  
  const tagAllOccurrences = async (searchTerm: string, elementId: string, tagId: string) => {
    if (!sceneContent) return;
    
    // Only search within current scene content - don't search across entire screenplay
    const fullText = sceneContent.nodes.map(n => n.children.map(c => c.text).join('\n')).join('\n');
    const lowerText = fullText.toLowerCase();
    const lowerSearchTerm = searchTerm.toLowerCase();
    
    let startIndex = 0;
    const promises: Promise<{ id: string; success: boolean; duplicate: boolean }>[] = [];
    let occurrenceIndex = 1;
    
    while (true) {
      const index = lowerText.indexOf(lowerSearchTerm, startIndex);
      if (index === -1) break;
      
      promises.push(
        createBreakdownTag(
          breakdownId,
          elementId,
          tagId,
          index,
          index + searchTerm.length,
          searchTerm,
          occurrenceIndex
        )
      );
      
      occurrenceIndex++;
      startIndex = index + 1;
    }
    
    await Promise.all(promises);
  };
  
  const handleTagClick = async (tag: TagItem, element: ElementItem) => {
    // Tag all occurrences of this tag in the CURRENT SCENE only
    if (!sceneContent) return;
    
    // Pass element.id (element_category) and tag.id (specific tag)
    await tagAllOccurrences(tag.name, element.id, tag.id);
    await loadData();
  };
  
  const handleTextSelection = (start: number, end: number, text: string, rect: DOMRect) => {
    // Calculate position relative to the scroll container
    const container = scrollContainerRef.current;
    if (!container) return;
    
    const containerRect = container.getBoundingClientRect();
    const scrollTop = container.scrollTop;
    const scrollLeft = container.scrollLeft;
    
    // Position relative to container (accounting for scroll)
    const top = rect.bottom - containerRect.top + scrollTop + 8;
    const left = rect.left - containerRect.left + scrollLeft;
    
    setSelectionDropdown({ visible: true, start, end, text, top, left });
  };
  
  const handleTagSelection = async (element: ElementItem, tag: TagItem) => {
    if (!selectionDropdown.visible) return;
    
    try {
      const result = await createBreakdownTag(
        breakdownId,
        element.id,  // Use element_category ID
        tag.id,  // Use specific tag ID
        selectionDropdown.start,
        selectionDropdown.end,
        selectionDropdown.text
      );
      
      if (result && result.success) {
        setSelectionDropdown({ visible: false, start: 0, end: 0, text: '', top: 0, left: 0 });
        window.getSelection()?.removeAllRanges();
        // Reload data to show the newly tagged text
        await loadData();
      }
    } catch (error) {
      console.error('Failed to tag selection:', error);
    }
  };
  
  const closeSelectionDropdown = () => {
    setSelectionDropdown({ visible: false, start: 0, end: 0, text: '', top: 0, left: 0 });
  };
  
  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (selectionDropdown.visible) {
        // Check if the click is inside the dropdown
        const dropdownElement = document.getElementById('selection-dropdown');
        if (dropdownElement && dropdownElement.contains(e.target as Node)) {
          return; // Click is inside dropdown, don't close
        }
        closeSelectionDropdown();
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [selectionDropdown.visible]);
  
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-gray-500">Loading scene...</div>
      </div>
    );
  }
  
  return (
    <div className="flex h-full">
      {/* Left Sidebar - Element Categories */}
      <aside className={`bg-gray-50 border-r border-gray-200 overflow-y-auto transition-all duration-300 ${
        sidebarCollapsed ? 'w-0' : 'w-60'
      }`}>
        <div className={`p-4 ${sidebarCollapsed ? 'hidden' : ''}`}>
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
          
          {/* Elements */}
          <div className="space-y-2">
            {elements.map(element => {
              const sceneTags = elementTags[element.id] || [];
              
              return (
                <div key={element.id} className="border border-gray-200 rounded-lg bg-white">
                  {/* Element Header */}
                  <button
                    onClick={() => setExpandedElements(prev => ({ ...prev, [element.id]: !prev[element.id] }))}
                    className="w-full flex items-center justify-between p-3 hover:bg-gray-50"
                    style={{ borderLeft: `4px solid ${element.default_color}` }}
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{element.name}</span>
                      <span className="text-xs text-gray-500">
                        ({sceneTags.length})
                      </span>
                    </div>
                    <span className="text-gray-400">
                      {expandedElements[element.id] ? '▼' : '▶'}
                    </span>
                  </button>
                  
                  {/* Expanded Element Content - Tags */}
                  {expandedElements[element.id] && (
                    <div className="p-2 border-t border-gray-200">
                      {/* Tags under element */}
                      <div className="space-y-1">
                        {sceneTags.length > 0 ? (
                          sceneTags.map(tag => {
                            // Count occurrences of this specific tag in the scene by matching tag_id
                            const occurrenceCount = breakdownTags.filter(bt => bt.tagId === tag.id).length;
                            const isUsedInScene = occurrenceCount > 0;
                            return (
                              <button
                                key={tag.id}
                                onClick={() => handleTagClick(tag, element)}
                                className={`block w-full text-left px-2 py-1 text-sm rounded hover:bg-gray-100 ${
                                  isUsedInScene ? '' : 'opacity-60'
                                }`}
                                style={{
                                  borderLeft: `3px solid ${tag.default_color || element.default_color || '#cccccc'}`,
                                }}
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
                            );
                          })
                        ) : (
                          <div className="text-xs text-gray-500 italic px-2 py-2">
                            No tags yet. Add one below.
                          </div>
                        )}
                      </div>
                        
                    {/* Add Tag Form */}
                    {addTagOpen === element.id && (
                      <div className="mt-2 p-2 bg-white border rounded">
                        <input
                          type="text"
                          placeholder="Tag name (e.g., coffee, table, gun)"
                          value={newTagName}
                          onChange={(e) => setNewTagName(e.target.value)}
                          className="w-full px-2 py-1 border rounded text-sm mb-2"
                        />
                        <div className="text-xs text-gray-500 mb-2">
                          Uses element color: <span style={{ color: element.default_color || '#cccccc' }}>●</span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleAddTag(element.id, true)}
                            className="flex-1 px-3 py-1 bg-blue-600 text-white rounded text-sm"
                            title="Create tag and auto-tag all occurrences"
                          >
                            Tag All
                          </button>
                          <button
                            onClick={() => handleAddTag(element.id, false)}
                            className="flex-1 px-3 py-1 bg-blue-600 text-white rounded text-sm"
                            title="Create tag only (manual tagging)"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    )}
                    
                    {/* Add Tag / Cancel Button */}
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
                  onChange={(e) => setNewElementName(e.target.value)}
                  className="w-full px-3 py-2 border rounded mb-3"
                />
                <label className="block text-sm mb-2">Color:</label>
                <input
                  type="color"
                  value={newElementColor}
                  onChange={(e) => setNewElementColor(e.target.value)}
                  className="w-full mb-4"
                />
                <div className="flex gap-3">
                  <button
                    onClick={handleAddElement}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                  >
                    Add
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
        </div>
      </aside>
      
      {/* Sidebar Toggle Button - When Collapsed */}
      {sidebarCollapsed && (
        <button
          onClick={handleToggleSidebar}
          className="absolute left-0 top-4 z-10 bg-gray-50 border border-gray-300 rounded-r-lg px-3 py-2 hover:bg-gray-100 shadow-md flex items-center gap-2"
          title="Show sidebar"
        >
          <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          <span className="text-sm font-medium text-gray-700">Scene Elements</span>
        </button>
      )}
      
      {/* Main Content - Script with Highlights */}
      <div ref={scrollContainerRef} className="flex-1 flex flex-col overflow-y-auto relative">
        <div className="flex-1 py-12 px-8">
          <div className="max-w-[900px] mx-auto min-h-[1100px] px-16 py-20 bg-white rounded-lg shadow-sm border border-gray-200">
            {sceneContent && (() => {
              let cumulativeIndex = 0;
              return sceneContent.nodes.map((node) => {
                const nodeText = node.children.map(c => c.text).join('\n');
                const blockStart = cumulativeIndex;
                cumulativeIndex += nodeText.length + 1; // +1 for newline between blocks
                
                return (
                  <BlockRenderer 
                    key={node.id} 
                    element={node} 
                    tagHighlights={breakdownTags} 
                    blockStartIndex={blockStart}
                    onTextSelect={handleTextSelection}
                  />
                );
              });
            })()}
          </div>
        </div>
        
        {/* Text Selection Dropdown */}
        {selectionDropdown.visible && (
          <div
            id="selection-dropdown"
            className="absolute z-50 bg-white border border-gray-300 rounded-lg shadow-xl max-h-96 overflow-y-auto"
            style={{
              top: `${selectionDropdown.top}px`,
              left: `${selectionDropdown.left}px`,
              minWidth: '250px',
            }}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="p-2 border-b bg-gray-50 sticky top-0">
              <div className="text-xs font-medium text-gray-700">Tag as:</div>
              <div className="text-xs text-gray-500 italic truncate">&quot;{selectionDropdown.text}&quot;</div>
            </div>
            <div className="max-h-80 overflow-y-auto">
              {elements.map(element => {
                const tags = elementTags[element.id] || [];
                
                // Sort tags by similarity to selected text
                const sortedTags = [...tags].sort((a, b) => {
                  const similarityA = calculateSimilarity(a.name, selectionDropdown.text);
                  const similarityB = calculateSimilarity(b.name, selectionDropdown.text);
                  return similarityB - similarityA;
                });
                
                return (
                  <div key={element.id} className="border-b last:border-b-0">
                    <div 
                      className="px-3 py-2 bg-gray-50 text-xs font-semibold text-gray-700"
                      style={{ borderLeft: `3px solid ${element.default_color}` }}
                    >
                      {element.name}
                    </div>
                    <div className="space-y-0">
                      {sortedTags.map(tag => (
                        <button
                          key={tag.id}
                          onClick={() => handleTagSelection(element, tag)}
                          className="w-full text-left px-4 py-2 text-sm hover:bg-blue-50 flex items-center gap-2"
                          style={{
                            borderLeft: `3px solid ${tag.default_color || element.default_color || '#cccccc'}`,
                          }}
                        >
                          <span 
                            className="w-3 h-3 rounded-full flex-shrink-0"
                            style={{ backgroundColor: tag.default_color || element.default_color || '#cccccc' }}
                          />
                          <span>{tag.name}</span>
                        </button>
                      ))}
                      {/* Create & Tag All button */}
                      <button
                        onClick={() => handleCreateTagFromDropdown(element.id, true)}
                        className="w-full text-left px-4 py-2 text-sm hover:bg-blue-50 flex items-center gap-2 border-t text-blue-700 font-medium"
                        style={{
                          borderLeft: `3px solid ${element.default_color}`,
                        }}
                      >
                        <span className="text-lg">+</span>
                        <span>Create & Tag All</span>
                      </button>
                      {/* Create & Tag Once button */}
                      <button
                        onClick={() => handleCreateTagFromDropdown(element.id, false)}
                        className="w-full text-left px-4 py-2 text-sm hover:bg-green-50 flex items-center gap-2 text-green-700 font-medium"
                        style={{
                          borderLeft: `3px solid ${element.default_color}`,
                        }}
                      >
                        <span className="text-lg">+</span>
                        <span>Create & Tag Once</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        
        {/* Scene Notes Section */}
        <div className="border-t border-gray-200 bg-gray-50 p-4">
          <div className="max-w-[900px] mx-auto">
            <label className="block text-sm font-medium mb-2">Scene Notes</label>
            <textarea
              value={sceneNote}
              onChange={(e) => setSceneNote(e.target.value)}
              onBlur={handleSaveNote}
              placeholder="Add notes about this scene..."
              className="w-full  px-16 py-8 bg-white rounded-lg shadow-sm border border-gray-200 resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={3}
            />
            {saving && <p className="text-xs text-gray-500 mt-1">Saving...</p>}
          </div>
        </div>
      </div>
    </div>
  );
};
