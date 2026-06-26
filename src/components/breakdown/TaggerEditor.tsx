'use client';

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  useSceneContent,
  useSceneNote,
  useElementCategories,
  useBreakdownTags,
  useSaveSceneNote,
  useGetOrCreateElement,
  useCreateBreakdownTag,
  useCreateBreakdownTagBulk,
  useDeleteBreakdownTag,
} from '@/hooks/breakdown/useBreakdownScene';
import { BlockRenderer } from './tagger/BlockRenderer';
import { TaggerSidebar } from './tagger/TaggerSidebar';
import { SelectionDropdown } from './tagger/SelectionDropdown';
import { SceneNotes } from './tagger/SceneNotes';
import type { TagItem, ElementItem, BreakdownTag, CustomElement } from '@/types/breakdown';

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const TaggerEditor = ({
  screenplayId,
  breakdownId,
  initialSceneContent,
  initialSceneNote,
  initialElementCategories,
  initialBreakdownTags,
  onMountToggle,
  onSidebarCollapsedChange,
}: {
  screenplayId: string;
  breakdownId: string;
  initialSceneContent?: { nodes?: CustomElement[]; characters?: string[] };
  initialSceneNote?: string;
  initialElementCategories?: ElementItem[];
  initialBreakdownTags?: BreakdownTag[];
  onMountToggle?: (toggleFn: () => void) => void;
  onSidebarCollapsedChange?: (collapsed: boolean) => void;
}) => {
  // --- Data from TanStack Query ---
  const { data: sceneContent, isLoading: loadingScene } = useSceneContent(breakdownId, initialSceneContent);
  const { data: queriedNote } = useSceneNote(breakdownId, initialSceneNote);
  const { data: elements = [] } = useElementCategories(screenplayId, initialElementCategories) as { data: ElementItem[] };
  const { data: breakdownTags = [], isLoading: breakdownTagsLoading } = useBreakdownTags(
    breakdownId, screenplayId, initialBreakdownTags
  ) as { data: BreakdownTag[]; isLoading: boolean };

  // Controlled scene note - synced from query but editable locally
  const [noteValue, setNoteValue] = useState(queriedNote ?? '');
  useEffect(() => {
    setNoteValue(queriedNote ?? '');
  }, [queriedNote]);

  // elementTags derived from element categories
  const elementTags = useMemo(() => {
    const map: Record<string, TagItem[]> = {};
    for (const el of elements) {
      map[el.id] = el.elements || [];
    }
    return map;
  }, [elements]);

  // --- UI state ---
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [expandedElements, setExpandedElements] = useState<Record<string, boolean>>({});
  const [selectionDropdown, setSelectionDropdown] = useState({
    visible: false,
    start: 0,
    end: 0,
    text: '',
    top: 0,
    left: 0,
  });
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [tagAllScene, setTagAllScene] = useState(false);
  const [tagAllScript, setTagAllScript] = useState(false);
  const [tagQty, setTagQty] = useState(1);
  const [tagError, setTagError] = useState<string | null>(null);
  const [isEditTag, setIsEditTag] = useState(false);
  const [editingBreakdownTagIds, setEditingBreakdownTagIds] = useState<string[]>([]);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const autoTaggedRef = useRef<Set<string>>(new Set());

  // Initialize expanded state once per scene
  useEffect(() => {
    const state: Record<string, boolean> = {};
    for (const el of elements) {
      state[el.id] = false;
    }
    setExpandedElements(state);
  }, [breakdownId]);

  // Sidebar toggle exposed to parent
  const handleToggleSidebar = useCallback(() => setSidebarCollapsed(prev => !prev), []);
  useEffect(() => {
    onMountToggle?.(handleToggleSidebar);
  }, [onMountToggle, handleToggleSidebar]);
  useEffect(() => {
    onSidebarCollapsedChange?.(sidebarCollapsed);
  }, [sidebarCollapsed, onSidebarCollapsedChange]);

  // --- Mutations ---
  const saveNoteMutation = useSaveSceneNote(breakdownId);
  const getOrCreateElementMutation = useGetOrCreateElement(screenplayId);
  const createBreakdownTagMutation = useCreateBreakdownTag(breakdownId, screenplayId);
  const { mutateAsync: bulkTagOccurrences } = useCreateBreakdownTagBulk(breakdownId, screenplayId);
  const deleteBreakdownTagMutation = useDeleteBreakdownTag(breakdownId, screenplayId);

  // --- Close dropdown when clicking outside ---
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (!selectionDropdown.visible) return;
      const el = document.getElementById('selection-dropdown');
      if (el?.contains(e.target as Node)) return;
      closeSelectionDropdown();
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [selectionDropdown.visible]);

  // --- Auto-tag characters from Cast element (once per scene) ---
  useEffect(() => {
    if (!sceneContent || !elements.length || breakdownTagsLoading) return;
    if (autoTaggedRef.current.has(breakdownId)) return;
    const castElement = elements.find((e: ElementItem) => e.name.toLowerCase() === 'cast');
    if (!castElement) return;
    autoTaggedRef.current.add(breakdownId);
    autoTagCharacters(sceneContent, elements, breakdownTags);
  }, [sceneContent, elements.length, breakdownId, breakdownTagsLoading, breakdownTags]);

  // --- Core tagging logic ---
  const tagAllOccurrencesAsync = useCallback(
    async (searchTerm: string, elementId: string, tagId: string) => {
      if (!sceneContent) return;

      const fullText = sceneContent.nodes
        .map((n: CustomElement) => n.children.map((c: { text: string }) => c.text).join('\n'))
        .join('\n');

      const escaped = escapeRegex(searchTerm);
      const re = new RegExp(`(?<=^|[\\s\\p{P}])${escaped}(?=$|[\\s\\p{P}])`, 'giu');

      const overlapsExisting = (start: number, end: number) =>
        breakdownTags.some(
          tag => tag.anchorStart !== null && tag.anchorEnd !== null && start < tag.anchorEnd && end > tag.anchorStart
        );

      const tags: Array<{ elementId: string; tagId: string; start: number; end: number; text: string; occurrenceIndex: number }> = [];
      let occurrenceIndex = 1;
      let m: RegExpExecArray | null;

      while ((m = re.exec(fullText)) !== null) {
        const index = m.index;
        const endIndex = index + searchTerm.length;
        if (overlapsExisting(index, endIndex)) continue;
        tags.push({ elementId, tagId, start: index, end: endIndex, text: searchTerm, occurrenceIndex });
        occurrenceIndex++;
      }

      if (tags.length === 0) return;

      try {
        await bulkTagOccurrences(tags);
      } catch {
        // silently skip — partial tagging is acceptable
      }
    },
    [sceneContent, breakdownTags, bulkTagOccurrences]
  );

  const autoTagCharacters = async (
    content: { characters?: string[] },
    elementItems: ElementItem[],
    existingTags: BreakdownTag[]
  ) => {
    const castElement = elementItems.find(e => e.name.toLowerCase() === 'cast');
    if (!castElement) return;
    const castTags = castElement.elements || [];

    for (const character of content.characters || []) {
      const matchingTag = castTags.find((tag: TagItem) => tag.name.toLowerCase() === character.toLowerCase());
      if (matchingTag && !existingTags.some(t => t.tagId === matchingTag.id)) {
        await tagAllOccurrencesAsync(character, castElement.id, matchingTag.id);
      }
    }
  };

  // --- Text selection handler ---
  const handleTextSelection = (start: number, end: number, text: string, rect: DOMRect) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const containerRect = container.getBoundingClientRect();
    const top = rect.bottom - containerRect.top + container.scrollTop + 8;
    const left = rect.left - containerRect.left + container.scrollLeft;

    const overlapping = breakdownTags.filter(
      t => t.anchorStart !== null && t.anchorEnd !== null && start < t.anchorEnd && end > t.anchorStart
    );

    if (overlapping.length > 0) {
      setIsEditTag(true);
      setEditingBreakdownTagIds(overlapping.map(t => t.id));
      setSelectedCategoryId(overlapping[0].elementId);
    } else {
      setIsEditTag(false);
      setEditingBreakdownTagIds([]);
      setSelectedCategoryId(null);
    }

    setSelectionDropdown({ visible: true, start, end, text, top, left });
  };

  const closeSelectionDropdown = () => {
    setSelectionDropdown({ visible: false, start: 0, end: 0, text: '', top: 0, left: 0 });
    setSelectedCategoryId(null);
    setTagAllScene(false);
    setTagAllScript(false);
    setTagQty(1);
    setIsEditTag(false);
    setEditingBreakdownTagIds([]);
  };

  // --- Dropdown remove handler (edit mode) ---
  const handleDropdownRemove = async () => {
    try {
      await Promise.all(editingBreakdownTagIds.map(id => deleteBreakdownTagMutation.mutateAsync(id)));
      closeSelectionDropdown();
      window.getSelection()?.removeAllRanges();
    } catch {
      setTagError('Failed to remove tag. Please try again.');
      setTimeout(() => setTagError(null), 3000);
    }
  };

  // --- Dropdown submit handler ---
  const handleDropdownSubmit = async () => {
    if (!selectedCategoryId) return;
    const element = elements.find((e: ElementItem) => e.id === selectedCategoryId);
    if (!element) return;

    const color = element.default_color || '#cccccc';
    const { text, start, end } = selectionDropdown;

    try {
      const result = await getOrCreateElementMutation.mutateAsync({
        categoryId: selectedCategoryId,
        name: text,
        color,
        qty: tagQty,
      });

      closeSelectionDropdown();
      window.getSelection()?.removeAllRanges();

      if (tagAllScript) {
        tagAllOccurrencesAsync(text, selectedCategoryId, result.id);
      } else if (tagAllScene) {
        // tag all in current scene only — handled by tagging all occurrences within the current scene
        tagAllOccurrencesAsync(text, selectedCategoryId, result.id);
      } else {
        createBreakdownTagMutation.mutate({ elementId: selectedCategoryId, tagId: result.id, start, end, text });
      }
    } catch {
      setTagError('Failed to create tag. Please try again.');
      setTimeout(() => setTagError(null), 3000);
    }
  };

  if (loadingScene && !initialSceneContent) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-gray-500">Loading scene...</div>
      </div>
    );
  }

  return (
    <div className="flex h-full relative">
      <TaggerSidebar
        screenplayId={screenplayId}
        breakdownId={breakdownId}
        elements={elements}
        elementTags={elementTags}
        breakdownTags={breakdownTags}
        expandedElements={expandedElements}
        collapsed={sidebarCollapsed}
        onToggleSidebar={handleToggleSidebar}
        onExpandToggle={id => setExpandedElements(prev => {
          const isOpen = prev[id];
          const next: Record<string, boolean> = {};
          for (const key of Object.keys(prev)) next[key] = false;
          next[id] = !isOpen;
          return next;
        })}
        onTagClick={(tag, element) => tagAllOccurrencesAsync(tag.name, element.id, tag.id)}
        onTagAll={tagAllOccurrencesAsync}
      />

      {/* Main content */}
      <div ref={scrollContainerRef} className="flex-1 flex flex-col overflow-y-auto relative">
        <div className="flex-1 py-12 px-8">
          <div className="max-w-[900px] mx-auto min-h-[1100px] px-4 sm:px-16 md:px-28 lg:px-36 py-20 bg-white rounded-lg shadow-sm border border-gray-200">
            {sceneContent &&
              (() => {
                let cumulativeIndex = 0;
                return sceneContent.nodes.map((node: CustomElement, idx: number) => {
                  const nodeText = node.children.map((c: { text: string }) => c.text).join('\n');
                  const blockStart = cumulativeIndex;
                  cumulativeIndex += nodeText.length + 1;
                  return (
                    <BlockRenderer
                      key={`${node.id}-${idx}`}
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

        <SelectionDropdown
          visible={selectionDropdown.visible}
          top={selectionDropdown.top}
          left={selectionDropdown.left}
          text={selectionDropdown.text}
          elements={elements}
          selectedCategoryId={selectedCategoryId}
          qty={tagQty}
          tagAllScene={tagAllScene}
          tagAllScript={tagAllScript}
          submitting={getOrCreateElementMutation.isPending}
          isEdit={isEditTag}
          onClose={closeSelectionDropdown}
          onSelectCategory={setSelectedCategoryId}
          onRemove={handleDropdownRemove}
          onQtyChange={setTagQty}
          onTagAllSceneChange={setTagAllScene}
          onTagAllScriptChange={setTagAllScript}
          onSubmit={handleDropdownSubmit}
        />

        <SceneNotes
          value={noteValue}
          saving={saveNoteMutation.isPending}
          onChange={setNoteValue}
          onBlur={() => { if (noteValue.trim()) saveNoteMutation.mutate(noteValue); }}
        />
      </div>

      {tagError && (
        <div className="fixed bottom-6 right-6 z-[300] animate-in slide-in-from-bottom-4">
          <div className="rounded-lg px-5 py-3 shadow-lg border bg-red-50 border-red-200 text-red-800 flex items-center gap-3">
            <span className="text-base">✕</span>
            <span className="text-sm font-medium">{tagError}</span>
          </div>
        </div>
      )}
    </div>
  );
};
