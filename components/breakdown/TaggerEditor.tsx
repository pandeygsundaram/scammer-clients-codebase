'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { getSceneContent, getSceneNote, saveSceneNote, getElementCategories, createElementCategory, getOrCreateElement, getBreakdownTags, createBreakdownTag, deleteBreakdownTag, deleteElement } from '@/lib/breakdown/breakdown';
import { line } from 'drizzle-orm/pg-core';
import { ChevronsRight } from 'lucide-react';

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
  elements?: TagItem[]; // nested elements (tags) returned by getElementCategories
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
  const baseStyle = { fontFamily: SCRIPT_FONT, color: '#000', lineHeight: '1' };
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
      
      // Skip highlights that are completely covered by already rendered text
      if (end <= lastIndex) return;
      
      // Add plain text before this highlight (if any gap exists)
      if (start > lastIndex) {
        parts.push(<span key={`text-${idx}`}>{text.slice(lastIndex, start)}</span>);
      }
      
      const highlightColor = highlight.elementColor || '#4f46e5';
      
      // Adjust start to avoid re-rendering already rendered text (for overlapping highlights)
      const adjustedStart = Math.max(start, lastIndex);
      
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
          {text.slice(adjustedStart, end)}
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
        <div ref={blockRef} onMouseUp={handleMouseUp} className="mb-4 flex items-start" style={{ ...baseStyle }}>
          <span className="select-none mr-1 -ml-4 mt-0 flex-shrink-0 relative" style={{ pointerEvents: 'none' }}>
            <ChevronsRight size={16} color="#000000" />
          </span>
          <span className="flex-1 px-1">{renderTextWithHighlights(text, blockStartIndex)}</span>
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
        <div ref={blockRef} onMouseUp={handleMouseUp} className="text-left mb-4 px-8 sm:px-28" style={{ ...baseStyle }}>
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
        <div ref={blockRef} onMouseUp={handleMouseUp} className="mb-4 px-2" style={{ ...baseStyle }}>
          {renderTextWithHighlights(text, blockStartIndex)}
        </div>
      );
  }
};

export const TaggerEditor = ({ 
  screenplayId, 
  breakdownId, 
  initialSceneContent,
  initialSceneNote,
  initialElementCategories,
  initialBreakdownTags,
  onMountToggle 
}: { 
  screenplayId: string; 
  breakdownId: string; 
  initialSceneContent?: any;
  initialSceneNote?: string;
  initialElementCategories?: any[];
  initialBreakdownTags?: any[];
  onMountToggle?: (toggleFn: () => void) => void;
}) => {
  const [sceneContent, setSceneContent] = useState<{ heading: string; nodes: CustomElement[]; characters: string[] } | null>(initialSceneContent || null);
  const [sceneNote, setSceneNote] = useState<string>(initialSceneNote || '');
  const [elements, setElements] = useState<ElementItem[]>(initialElementCategories || []);
  const [expandedElements, setExpandedElements] = useState<Record<string, boolean>>({});
  const [elementTags, setElementTags] = useState<Record<string, TagItem[]>>({});
  const [breakdownTags, setBreakdownTags] = useState<BreakdownTag[]>(initialBreakdownTags || []);
  const [loading, setLoading] = useState(!initialSceneContent); // Only show loading if no initial data
  const [saving, setSaving] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [deleteElementDialog, setDeleteElementDialog] = useState<{ visible: boolean; elementId: string | null; elementName: string }>({ visible: false, elementId: null, elementName: '' });
  const [deleting, setDeleting] = useState(false);
  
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
  
  // Selection dropdown UI state - for the redesigned dropdown
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [tagAllMentions, setTagAllMentions] = useState(false);
  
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
    
    // Get all tags under Cast (from nested elements)
    const castTags = castElement.elements || [];
    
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
    console.log('TaggerEditor useEffect triggered:', {
      breakdownId,
      hasInitialSceneContent: !!initialSceneContent,
      initialBreakdownTagsCount: initialBreakdownTags?.length || 0,
      initialBreakdownTags: initialBreakdownTags
    });
    
    // If initial data is provided, populate state and skip loading
    if (initialSceneContent && initialElementCategories) {
      // Ensure nodes have unique IDs - deduplicate if needed
      let processedContent = initialSceneContent;
      if (processedContent && processedContent.nodes) {
        const seenIds = new Set<string>();
        const uniqueNodes = processedContent.nodes.filter((node: { id: string; }) => {
          if (seenIds.has(node.id)) {
            return false;
          }
          seenIds.add(node.id);
          return true;
        });
        processedContent = { ...processedContent, nodes: uniqueNodes };
        setSceneContent(processedContent);
      }
      
      // Set breakdown tags for this scene (important: must update on scene change!)
      console.log('Setting breakdownTags to:', initialBreakdownTags || []);
      setBreakdownTags(initialBreakdownTags || []);
      setSceneNote(initialSceneNote || '');
      
      const tagsMap: Record<string, TagItem[]> = {};
      const expandedState: Record<string, boolean> = {};
      
      for (const element of initialElementCategories) {
        const allTags = element.elements || [];
        tagsMap[element.id] = allTags;
        // Expand if element has tags (present)
        expandedState[element.id] = allTags.length > 0;
      }
      setElementTags(tagsMap);
      setElements(initialElementCategories);
      setExpandedElements(expandedState);
      
      // Auto-tag characters if Cast element exists (async)
      if (initialBreakdownTags && initialBreakdownTags.length > 0) {
        autoTagCharacters(processedContent, initialElementCategories, initialBreakdownTags);
      }
      return;
    }
    
    // Clear state when breakdownId changes to avoid stale data (scene switching)
    setSceneContent(null);
    setSceneNote('');
    setBreakdownTags([]);
    setElementTags({});
    loadData();
  }, [breakdownId, initialSceneContent, initialElementCategories, initialBreakdownTags]);
  
  const loadData = async () => {
    setLoading(true);
    try {
      const [content, note, elementItems, tags] = await Promise.all([
        getSceneContent(breakdownId),
        getSceneNote(breakdownId),
        getElementCategories(screenplayId),
        getBreakdownTags(breakdownId, screenplayId)
      ]);
      
      // Ensure nodes have unique IDs - deduplicate if needed
      if (content && content.nodes) {
        const seenIds = new Set<string>();
        const uniqueNodes = content.nodes.filter((node: { id: string; }) => {
          if (seenIds.has(node.id)) {
            // Skip duplicate - generate new ID
            return false;
          }
          seenIds.add(node.id);
          return true;
        });
        content.nodes = uniqueNodes;
      }
      
      setSceneContent(content);
      setSceneNote(note || '');
      setElements(elementItems);
      setBreakdownTags(tags as BreakdownTag[]);
      
      // Load all tags for each element available in this screenplay (sidebar items)
      const tagsMap: Record<string, TagItem[]> = {};
      const expandedState: Record<string, boolean> = {};
      
      for (const element of elementItems) {
        const allTags = element.elements || [];
        tagsMap[element.id] = allTags;
        // Expand if element has tags (present)
        expandedState[element.id] = allTags.length > 0;
      }
      setElementTags(tagsMap);
      setExpandedElements(expandedState);
      
      // Auto-tag characters if Cast element exists
      await autoTagCharacters(content, elementItems, tags);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Refresh only breakdown tags without full page reload
  const refreshBreakdownTagsOnly = async () => {
    try {
      const tags = await getBreakdownTags(breakdownId, screenplayId);
      setBreakdownTags(tags as BreakdownTag[]);
    } catch (error) {
      console.error('Failed to refresh breakdown tags:', error);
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
      await createElementCategory(newElementName, screenplayId, '', newElementColor); // Creates element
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
      const result = await getOrCreateElement(elementId, newTagName, screenplayId, undefined, elementColor);
      const tagName = newTagName; // Save before clearing
      setNewTagName('');
      setAddTagOpen(null);
      
      // Optimistically update UI with new tag
      const newTag: TagItem = {
        id: result.id,
        name: result.name,
        default_color: result.default_color || elementColor,
        category_id: elementId,
      };
      
      setElementTags(prev => ({
        ...prev,
        [elementId]: [...(prev[elementId] || []), newTag],
      }));
      
      // If autoTag is true, search and tag all occurrences in THIS SCENE ONLY (async, no wait)
      if (autoTag && sceneContent) {
        tagAllOccurrencesAsync(tagName, elementId, result.id);
      } else if (!autoTag) {
        // For "Add" button without autoTag, create one association so tag shows in sidebar (async, no wait)
        createBreakdownTag(
          breakdownId,
          elementId,
          screenplayId,
          result.id,
          undefined,
          undefined,
          undefined,
          undefined
        ).then(() => refreshBreakdownTagsOnly())
         .catch(error => {
          console.error('Failed to create breakdown tag:', error);
          // Remove optimistic tag on error
          setElementTags(prev => ({
            ...prev,
            [elementId]: prev[elementId]?.filter(t => t.id !== result.id) || [],
          }));
        });
      }
    } catch (error) {
      console.error('Failed to create tag:', error);
      alert(`Error creating tag: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };
  
  // Async version of tagAllOccurrences that doesn't block UI
  const tagAllOccurrencesAsync = async (searchTerm: string, elementId: string, tagId: string) => {
    if (!sceneContent) return;
    
    // Only search within current scene content
    const fullText = sceneContent.nodes.map(n => n.children.map(c => c.text).join('\n')).join('\n');
    
    // Use Unicode-aware word boundary matching (works with Kannada, Hindi, etc.)
    // Matches whole words by checking for whitespace/punctuation/start/end boundaries
    const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const escaped = escapeRegex(searchTerm);
    // (?<=^|[\s\p{P}]) = preceded by start, whitespace, or punctuation
    // (?=$|[\s\p{P}]) = followed by end, whitespace, or punctuation
    const re = new RegExp(`(?<=^|[\\s\\p{P}])${escaped}(?=$|[\\s\\p{P}])`, 'giu');
    const promises: Promise<{ id: string; success: boolean; duplicate: boolean }>[] = [];
    let occurrenceIndex = 1;
    let m: RegExpExecArray | null;
    
    // Helper to check if a position overlaps with any existing tag
    const overlapsExistingTag = (start: number, end: number): boolean => {
      return breakdownTags.some(tag => {
        if (tag.anchorStart === null || tag.anchorEnd === null) return false;
        // Check if ranges overlap
        return start < tag.anchorEnd && end > tag.anchorStart;
      });
    };
    
    while ((m = re.exec(fullText)) !== null) {
      const index = m.index;
      const endIndex = index + searchTerm.length;
      
      // Skip if this position overlaps with an existing tag
      if (overlapsExistingTag(index, endIndex)) continue;
      
      promises.push(
        createBreakdownTag(
          breakdownId,
          elementId,
          screenplayId,
          tagId,
          index,
          endIndex,
          searchTerm,
          occurrenceIndex
        )
      );
      occurrenceIndex++;
    }
    
    try {
      await Promise.all(promises);
      refreshBreakdownTagsOnly();
    } catch (error) {
      console.error('Failed to tag occurrences:', error);
    }
  };
  
  // Create tag from dropdown and tag the selected text (or all occurrences) - with optimistic updates
  const handleCreateTagFromDropdown = async (elementId: string, tagAll: boolean = false) => {
    if (!selectionDropdown.visible || !selectionDropdown.text) return;
    
    try {
      // Get element for color info
      const element = elements.find(el => el.id === elementId);
      const elementColor = element?.default_color || '#cccccc';
      
      // Get or create the tag
      const result = await getOrCreateElement(elementId, selectionDropdown.text, screenplayId, undefined, elementColor);
      
      // Optimistically add tag to sidebar if not already there
      setElementTags(prev => {
        const existing = prev[elementId] || [];
        const tagExists = existing.some(t => t.id === result.id);
        return {
          ...prev,
          [elementId]: tagExists ? existing : [...existing, {
            id: result.id,
            name: result.name,
            default_color: result.default_color || elementColor,
            category_id: elementId,
          }],
        };
      });
      
      closeSelectionDropdown();
      window.getSelection()?.removeAllRanges();
      
      if (tagAll) {
        // Tag all occurrences (async, no wait)
        tagAllOccurrencesAsync(selectionDropdown.text, elementId, result.id);
      } else {
        // Tag just the selected text (async, no wait)
        createBreakdownTag(
          breakdownId,
          elementId,
          screenplayId,
          result.id,
          selectionDropdown.start,
          selectionDropdown.end,
          selectionDropdown.text
        ).then(() => refreshBreakdownTagsOnly())
         .catch(error => console.error('Failed to tag selection:', error));
      }
    } catch (error) {
      console.error('Failed to create tag from dropdown:', error);
    }
  };
  
  const tagAllOccurrences = async (searchTerm: string, elementId: string, tagId: string) => {
    if (!sceneContent) return;

    // Only search within current scene content - don't search across entire screenplay
    const fullText = sceneContent.nodes.map(n => n.children.map(c => c.text).join('\n')).join('\n');

    // Use Unicode-aware word boundary matching (works with Kannada, Hindi, etc.)
    // Matches whole words by checking for whitespace/punctuation/start/end boundaries
    const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const escaped = escapeRegex(searchTerm);
    // (?<=^|[\s\p{P}]) = preceded by start, whitespace, or punctuation
    // (?=$|[\s\p{P}]) = followed by end, whitespace, or punctuation
    const re = new RegExp(`(?<=^|[\\s\\p{P}])${escaped}(?=$|[\\s\\p{P}])`, 'giu');
    const promises: Promise<{ id: string; success: boolean; duplicate: boolean }>[] = [];
    let occurrenceIndex = 1;
    let m: RegExpExecArray | null;
    
    // Helper to check if a position overlaps with any existing tag
    const overlapsExistingTag = (start: number, end: number): boolean => {
      return breakdownTags.some(tag => {
        if (tag.anchorStart === null || tag.anchorEnd === null) return false;
        // Check if ranges overlap
        return start < tag.anchorEnd && end > tag.anchorStart;
      });
    };
    
    while ((m = re.exec(fullText)) !== null) {
      const index = m.index;
      const endIndex = index + searchTerm.length;
      
      // Skip if this position overlaps with an existing tag
      if (overlapsExistingTag(index, endIndex)) continue;
      
      promises.push(
        createBreakdownTag(
          breakdownId,
          elementId,
          screenplayId,
          tagId,
          index,
          endIndex,
          searchTerm,
          occurrenceIndex
        )
      );
      occurrenceIndex++;
    }

    await Promise.all(promises);
  };
  
  const handleTagClick = async (tag: TagItem, element: ElementItem) => {
    // Tag all occurrences of this tag in the CURRENT SCENE only (async, no wait)
    if (!sceneContent) return;
    
    // Pass element.id (element_category) and tag.id (specific tag)
    tagAllOccurrencesAsync(tag.name, element.id, tag.id);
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
      // Optimistically close dropdown and clear selection
      setSelectionDropdown({ visible: false, start: 0, end: 0, text: '', top: 0, left: 0 });
      window.getSelection()?.removeAllRanges();
      
      // Create tag in background (no wait)
      createBreakdownTag(
        breakdownId,
        element.id,  // Use element_category ID
        screenplayId,
        tag.id,  // Use specific tag ID
        selectionDropdown.start,
        selectionDropdown.end,
        selectionDropdown.text
      ).then(() => refreshBreakdownTagsOnly())
       .catch(error => console.error('Failed to tag selection:', error));
    } catch (error) {
      console.error('Failed to tag selection:', error);
    }
  };
  
  const closeSelectionDropdown = () => {
    setSelectionDropdown({ visible: false, start: 0, end: 0, text: '', top: 0, left: 0 });
    setSelectedCategoryId(null);
    setTagAllMentions(false);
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
                              <div
                                key={tag.id}
                                className="flex items-center justify-between px-2 py-1 rounded hover:bg-gray-100 group"

                              >
                                <button
                                  onClick={() => handleTagClick(tag, element)}
                                  className={`flex-1 text-left text-sm ${
                                    isUsedInScene ? '' : 'opacity-60'
                                  }`}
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
                                  onClick={() => setDeleteElementDialog({ visible: true, elementId: tag.id, elementName: tag.name })}
                                  className="ml-2 p-1 text-gray-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                                  title="Delete tag"
                                >
                                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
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
          
          {/* Delete Element/Tag Confirmation Dialog */}
          {deleteElementDialog.visible && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 max-w-md shadow-xl">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Delete Item</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Are you sure you want to delete &quot;{deleteElementDialog.elementName}&quot;? This action cannot be undone.
                </p>
                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setDeleteElementDialog({ visible: false, elementId: null, elementName: '' })}
                    className="px-4 py-2 bg-gray-100 text-gray-800 rounded hover:bg-gray-200 font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={async () => {
                      setDeleteElementDialog({ visible: false, elementId: null, elementName: '' });
                      setDeleting(true);
                      try {
                        if (deleteElementDialog.elementId) {
                          // First, delete all breakdown tags that reference this tag
                          const tagsToDelete = breakdownTags.filter(
                            (t) => t.tagId === deleteElementDialog.elementId
                          );
                          for (const tag of tagsToDelete) {
                            await deleteBreakdownTag(tag.id);
                          }
                          
                          // Then delete the tag/element itself
                          await deleteElement(deleteElementDialog.elementId);
                          
                          // Refresh breakdown tags and element categories after deletion
                          await refreshBreakdownTagsOnly();
                          
                          // Reload element tags to reflect the deletion in sidebar
                          const elementItems = await getElementCategories(screenplayId);
                          setElements(elementItems);
                          const tagsMap: Record<string, TagItem[]> = {};
                          for (const element of elementItems) {
                            const allTags = element.elements || [];
                            tagsMap[element.id] = allTags;
                          }
                          setElementTags(tagsMap);
                        }
                      } catch (error) {
                        console.error('Failed to delete item:', error);
                        alert('Failed to delete item. Please try again.');
                      } finally {
                        setDeleting(false);
                      }
                    }}
                    disabled={deleting}
                    className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 font-medium disabled:bg-red-400 disabled:cursor-not-allowed"
                  >
                    {deleting ? 'Deleting...' : 'Delete'}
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
          <div className="max-w-[900px] mx-auto min-h-[1100px] px-36 py-20 bg-white rounded-lg shadow-sm border border-gray-200">
            {sceneContent && (() => {
              let cumulativeIndex = 0;
              return sceneContent.nodes.map((node, idx) => {
                const nodeText = node.children.map(c => c.text).join('\n');
                const blockStart = cumulativeIndex;
                cumulativeIndex += nodeText.length + 1; // +1 for newline between blocks

                // Use a compound key combining the node id and index to ensure uniqueness
                const key = `${node.id}-${idx}`;

                return (
                  <BlockRenderer 
                    key={key} 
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
        
        {/* Text Selection Dropdown - New Design */}
        {selectionDropdown.visible && (
          <div
            id="selection-dropdown"
            className="absolute z-50 bg-white border border-gray-300 rounded-lg shadow-xl w-80"
            style={{
              top: `${selectionDropdown.top}px`,
              left: `${selectionDropdown.left}px`,
            }}
            onMouseDown={(e) => e.stopPropagation()}
          >
            {/* Element Name Input */}
            <div className="p-4 border-b border-gray-200">
              <label className="text-xs font-bold text-gray-800 mb-2 block">ELEMENT NAME</label>
              <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded px-3 py-2">
                <input
                  type="text"
                  value={selectionDropdown.text}
                  readOnly
                  className="flex-1 bg-transparent outline-none text-sm"
                />
                <button
                  onClick={closeSelectionDropdown}
                  className="text-gray-400 hover:text-gray-600"
                  title="Close"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Select Category */}
            <div className="p-4 border-b border-gray-200">
              <label className="text-xs font-bold text-gray-800 mb-3 flex items-center justify-between">
                SELECT CATEGORY
                <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                  <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
                </svg>
              </label>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {elements.map(element => (
                  <button
                    key={element.id}
                    onClick={() => setSelectedCategoryId(element.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded text-left transition-colors ${
                      selectedCategoryId === element.id
                        ? 'bg-blue-50 border border-blue-300'
                        : 'hover:bg-gray-50 border border-transparent'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{ backgroundColor: element.default_color || '#cccccc' }}
                    />
                    <span className="text-sm text-gray-700">{element.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Tag All Mentions Checkbox */}
            <div className="p-4 border-b border-gray-200 flex items-center gap-3">
              <input
                type="checkbox"
                id="tag-all-mentions"
                checked={tagAllMentions}
                onChange={(e) => setTagAllMentions(e.target.checked)}
                className="w-4 h-4 cursor-pointer"
              />
              <label htmlFor="tag-all-mentions" className="text-sm text-gray-700 cursor-pointer">
                Tag all mentions in script
              </label>
            </div>

            {/* Action Button */}
            <div className="p-4">
              <button
                onClick={async () => {
                  if (!selectedCategoryId) {
                    alert('Please select a category');
                    return;
                  }
                  const element = elements.find(e => e.id === selectedCategoryId);
                  if (!element) return;
                  
                  // Get or create tag
                  try {
                    const elementColor = element.default_color || '#cccccc';
                    const result = await getOrCreateElement(
                      selectedCategoryId,
                      selectionDropdown.text,
                      screenplayId,
                      undefined,
                      elementColor
                    );
                    
                    // Optimistically add tag to sidebar
                    setElementTags(prev => {
                      const existing = prev[selectedCategoryId] || [];
                      const tagExists = existing.some(t => t.id === result.id);
                      return {
                        ...prev,
                        [selectedCategoryId]: tagExists ? existing : [...existing, {
                          id: result.id,
                          name: result.name,
                          default_color: result.default_color || elementColor,
                          category_id: selectedCategoryId,
                        }],
                      };
                    });
                    
                    closeSelectionDropdown();
                    setSelectedCategoryId(null);
                    setTagAllMentions(false);
                    window.getSelection()?.removeAllRanges();
                    
                    if (tagAllMentions) {
                      // Tag all occurrences
                      tagAllOccurrencesAsync(selectionDropdown.text, selectedCategoryId, result.id);
                    } else {
                      // Tag just selected text
                      createBreakdownTag(
                        breakdownId,
                        selectedCategoryId,
                        screenplayId,
                        result.id,
                        selectionDropdown.start,
                        selectionDropdown.end,
                        selectionDropdown.text
                      ).then(() => refreshBreakdownTagsOnly())
                       .catch(error => console.error('Failed to tag selection:', error));
                    }
                  } catch (error) {
                    console.error('Failed to create tag:', error);
                    alert('Failed to create tag');
                  }
                }}
                disabled={!selectedCategoryId}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              >
                Add Element
              </button>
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
