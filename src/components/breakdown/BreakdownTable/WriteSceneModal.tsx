'use client';

import React, { useMemo, useCallback, useState, useRef, useEffect } from 'react';
import { createEditor, Descendant, Transforms, Editor, Element as SlateElement, Range, Path } from 'slate';
import { Slate, Editable, withReact, RenderElementProps, ReactEditor } from 'slate-react';
import { withHistory } from 'slate-history';
import Image from 'next/image';
import { X, Pencil, ChevronsRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  SCENE_HEADINGS,
  TIME_OF_DAY,
  SCENE_HEADING_RE,
  TIME_PARTIAL_RE,
  filterTimeOfDay,
  SearchableSuggestionDropdown,
} from '@/components/scriptwriting/sceneSuggestions';
import { v4 as uuidv4 } from 'uuid';

type BlockType = 'scene' | 'action' | 'character' | 'parenthetical' | 'dialogue' | 'transition' | 'general';

const BLOCK_TYPES: BlockType[] = ['scene', 'action', 'character', 'parenthetical', 'dialogue', 'transition', 'general'];
const SCRIPT_FONT = '"Courier Prime", Courier, monospace';

// Smart Enter: each block type flows into the next logical one
const NEXT_BLOCK: Partial<Record<BlockType, BlockType>> = {
  scene: 'action',
  character: 'dialogue',
  dialogue: 'action',
  parenthetical: 'dialogue',
};

// Tab cycles through block types
const TAB_CYCLE: BlockType[] = ['scene', 'action', 'character', 'parenthetical', 'dialogue', 'transition', 'general'];

// ── Block renderer (matches ScreenplayEditor visuals exactly) ─────────────────

const BlockRenderer = ({ attributes, children, element }: RenderElementProps) => {
  const base = { fontFamily: SCRIPT_FONT, color: '#000', lineHeight: '1' as const };

  switch (element.type) {
    case 'scene': {
      const sceneLabel = (element as { sceneLabel?: string }).sceneLabel ?? '';
      return (
        <div {...attributes} className="relative flex items-start mt-8 mb-4 tracking-wider" style={{ minHeight: 32, ...base }}>
          <span className="absolute left-[-48px] top-0 text-black w-12 text-right select-none font-bold" contentEditable={false} aria-hidden style={base}>
            {sceneLabel}
          </span>
          <div className="flex-1 uppercase font-bold text-black px-2" style={{ minHeight: 32 }}>
            {children}
          </div>
          <span className="absolute right-[-48px] top-0 text-black w-12 text-left select-none font-bold" contentEditable={false} aria-hidden style={base}>
            {sceneLabel}
          </span>
        </div>
      );
    }
    case 'action':
      return (
        <div {...attributes} className="mb-4 flex items-start" style={base}>
          <span contentEditable={false} className="select-none mr-1 -ml-4 mt-0 flex-shrink-0">
            <ChevronsRight size={15} className="text-black" />
          </span>
          <span className="flex-1 px-1">{children}</span>
        </div>
      );
    case 'character':
      return (
        <div {...attributes} className="uppercase text-center mb-1 mt-4 font-medium tracking-wide w-full" style={base}>
          {children}
        </div>
      );
    case 'parenthetical':
      return (
        <div {...attributes} className="text-sm text-center mb-1 relative mx-auto max-w-md" style={base}>
          <span className="select-none inline" aria-hidden contentEditable={false} style={{ pointerEvents: 'none' }}>(</span>
          <span style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', display: 'inline' }}>{children}</span>
          <span className="select-none inline" aria-hidden contentEditable={false} style={{ pointerEvents: 'none' }}>)</span>
        </div>
      );
    case 'dialogue':
      return (
        <div {...attributes} className="text-left mb-4 px-8 sm:px-28" style={base}>
          {children}
        </div>
      );
    case 'transition':
      return (
        <div {...attributes} className="uppercase text-right mb-4 mt-4 font-medium tracking-wide px-6 sm:px-16" style={base}>
          {children}
        </div>
      );
    default:
      return (
        <div {...attributes} className="mb-4 px-2" style={base}>
          {children}
        </div>
      );
  }
};

// ── Toolbar button ─────────────────────────────────────────────────────────────

function ToolbarButton({ type, active, onClick }: { type: BlockType; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative flex items-center justify-center p-4  cursor-pointer rounded-lg transition-colors duration-150 ${active ? 'bg-blue-50' : 'hover:bg-gray-100'}`}
      title={type.charAt(0).toUpperCase() + type.slice(1)}
    >
      <Image
        src={`/script/${type.charAt(0)}.svg`}
        alt={type}
        width={28}
        height={28}
        className={active ? 'opacity-100' : 'opacity-60'}
      />
      {active && (
        <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-5 h-[3px] bg-blue-500 rounded-full" />
      )}
    </button>
  );
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function getActiveBlockType(editor: Editor): BlockType {
  const [match] = Editor.nodes(editor, {
    match: n => !Editor.isEditor(n) && SlateElement.isElement(n),
  });
  if (match) return (match[0] as { type: BlockType }).type;
  return 'general';
}

function setBlockType(editor: Editor, type: BlockType) {
  Transforms.setNodes(editor, { type } as Partial<SlateElement>);
}

// ── Main component ────────────────────────────────────────────────────────────

interface WriteSceneModalProps {
  sceneNumber: number;
  screenplayId: string;
  afterSceneId?: string;
  onClose: () => void;
  onSave: (nodes: Descendant[]) => Promise<void>;
}

export default function WriteSceneModal({ sceneNumber, onClose, onSave }: WriteSceneModalProps) {
  const editor = useMemo(() => withHistory(withReact(createEditor())), []);
  const [saving, setSaving] = useState(false);
  const [activeType, setActiveType] = useState<BlockType>('scene');

  // Scene heading (INT./EXT.) suggestion state
  const [headingDropdownPos, setHeadingDropdownPos] = useState<{ top: number; left: number } | null>(null);
  const [headingDropdownVisible, setHeadingDropdownVisible] = useState(false);
  // Time of day (DAY/NIGHT/…) suggestion state
  const [timeDropdownPos, setTimeDropdownPos] = useState<{ top: number; left: number } | null>(null);
  const [timeDropdownVisible, setTimeDropdownVisible] = useState(false);
  const [timeFilteredList, setTimeFilteredList] = useState<string[]>(TIME_OF_DAY);
  // Mirrors timeDropdownVisible so the change handler can read it without
  // re-creating itself on every toggle.
  const timeVisibleRef = useRef(false);
  useEffect(() => { timeVisibleRef.current = timeDropdownVisible; }, [timeDropdownVisible]);

  const anySuggestionOpen = headingDropdownVisible || timeDropdownVisible;

  const initialValue: Descendant[] = useMemo(() => [
    { type: 'scene', id: uuidv4(), sceneLabel: String(sceneNumber), children: [{ text: '' }] } as Descendant,
  ], [sceneNumber]);

  const renderElement = useCallback(
    (props: RenderElementProps) => <BlockRenderer {...props} />,
    []
  );

  // Place a dropdown just under the caret. Deferred a tick so Slate has flushed
  // the DOM for the change that triggered it.
  const positionAtCaret = useCallback((setPos: (p: { top: number; left: number }) => void, show: () => void) => {
    setTimeout(() => {
      const { selection } = editor;
      if (!selection) return;
      try {
        const domRange = ReactEditor.toDOMRange(editor, selection);
        const rect = domRange.getBoundingClientRect();
        setPos({ top: rect.bottom + 4, left: rect.left });
        show();
      } catch {
        // selection may be stale or not mounted yet - ignore
      }
    }, 0);
  }, [editor]);

  // Show INT./EXT. on an empty scene line, then time-of-day once a heading is
  // there - mirrors the behaviour of the full ScreenplayEditor.
  const syncSceneSuggestions = useCallback(() => {
    const { selection } = editor;
    const hideAll = () => { setHeadingDropdownVisible(false); setTimeDropdownVisible(false); };

    if (!selection || !Range.isCollapsed(selection)) { hideAll(); return; }

    const [blockNode] = Editor.above(editor, {
      match: n => SlateElement.isElement(n) && Editor.isBlock(editor, n),
    }) || [];

    if (!blockNode || !SlateElement.isElement(blockNode) || blockNode.type !== 'scene') { hideAll(); return; }

    if (Editor.isEmpty(editor, blockNode)) {
      setTimeDropdownVisible(false);
      positionAtCaret(setHeadingDropdownPos, () => setHeadingDropdownVisible(true));
      return;
    }
    setHeadingDropdownVisible(false);

    const blockText = blockNode.children?.map((c: { text?: string }) => c.text ?? '').join('') || '';
    const headingMatch = blockText.match(SCENE_HEADING_RE);
    if (!headingMatch) { setTimeDropdownVisible(false); return; }

    // Partial time-of-day typed after the `| ` separator (`- ` for legacy rows)
    const partial = blockText.slice(headingMatch[0].length).match(TIME_PARTIAL_RE);
    if (partial && partial[1] && partial[1].length >= 2) {
      const filtered = filterTimeOfDay(partial[1]);
      const exactMatch = TIME_OF_DAY.some(t => t === partial[1].toUpperCase());
      if (filtered.length > 0 && !exactMatch) {
        setTimeFilteredList(filtered);
        positionAtCaret(setTimeDropdownPos, () => setTimeDropdownVisible(true));
      } else {
        setTimeDropdownVisible(false);
      }
      return;
    }
    // No partial yet. Keep the list open when it was just opened by picking a
    // heading; otherwise there is nothing to suggest.
    if (!timeVisibleRef.current) setTimeDropdownVisible(false);
  }, [editor, positionAtCaret]);

  // Insert `INT | ` at the caret and follow up with the time-of-day list, so the
  // finished line reads `INT | DAY - <Scene Name>`.
  const handleHeadingSelect = useCallback((heading: string) => {
    editor.insertText(heading + ' | ');
    setHeadingDropdownVisible(false);
    setTimeFilteredList(TIME_OF_DAY);
    positionAtCaret(setTimeDropdownPos, () => setTimeDropdownVisible(true));
    ReactEditor.focus(editor);
  }, [editor, positionAtCaret]);

  // Replace any partially typed time with the picked one and append ` - ` so the
  // caret lands where the scene name is typed.
  const handleTimeOfDaySelect = useCallback((time: string) => {
    const [blockNode] = Editor.above(editor, {
      match: n => SlateElement.isElement(n) && Editor.isBlock(editor, n),
    }) || [];

    if (blockNode && SlateElement.isElement(blockNode) && blockNode.type === 'scene') {
      const blockText = blockNode.children?.map((c: { text?: string }) => c.text ?? '').join('') || '';
      const partial = blockText.match(TIME_PARTIAL_RE);
      if (partial && partial[1]) {
        for (let i = 0; i < partial[1].length; i++) editor.deleteBackward('character');
      }
    }
    editor.insertText(time + ' - ');
    setTimeDropdownVisible(false);
    ReactEditor.focus(editor);
  }, [editor]);

  // Land the caret on the empty scene line when the modal opens so the
  // INT./EXT. list is offered straight away.
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const start = Editor.start(editor, [0]);
        Transforms.select(editor, { anchor: start, focus: start });
        ReactEditor.focus(editor);
        syncSceneSuggestions();
      } catch {
        // editor not mounted yet - the first click will open the list instead
      }
    }, 50);
    return () => clearTimeout(t);
  }, [editor, syncSceneSuggestions]);

  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    // Escape dismisses an open suggestion list before anything else
    if (event.key === 'Escape' && anySuggestionOpen) {
      event.preventDefault();
      setHeadingDropdownVisible(false);
      setTimeDropdownVisible(false);
      return;
    }

    // Tab: cycle block type of current block
    if (event.key === 'Tab' && !anySuggestionOpen) {
      event.preventDefault();
      const current = getActiveBlockType(editor);
      const idx = TAB_CYCLE.indexOf(current);
      const next = TAB_CYCLE[(idx + 1) % TAB_CYCLE.length];
      setBlockType(editor, next);
      setActiveType(next);
      return;
    }

    // Alt+letter shortcuts
    if (event.altKey) {
      const map: Record<string, BlockType> = {
        s: 'scene', a: 'action', c: 'character',
        p: 'parenthetical', d: 'dialogue', t: 'transition', g: 'general',
      };
      const type = map[event.key.toLowerCase()];
      if (type) {
        event.preventDefault();
        setBlockType(editor, type);
        setActiveType(type);
        return;
      }
    }

    // Smart Enter: insert next logical block
    if (event.key === 'Enter') {
      const { selection } = editor;
      if (!selection || !Range.isCollapsed(selection)) return;

      const [blockNode, blockPath] = Editor.above(editor, {
        match: n => SlateElement.isElement(n) && Editor.isBlock(editor, n),
      }) || [];

      if (!blockNode || !blockPath || !SlateElement.isElement(blockNode)) return;

      const nextType = NEXT_BLOCK[blockNode.type];
      if (!nextType) return; // let Slate handle normally (action, transition, general)

      // On empty block — let Slate insert a blank line naturally without forcing a type
      if (Editor.isEmpty(editor, blockNode)) return;

      event.preventDefault();
      const newBlock: Descendant = { type: nextType, id: uuidv4(), children: [{ text: '' }] } as Descendant;
      Transforms.insertNodes(editor, newBlock, { at: Path.next(blockPath) });
      const newPath = Path.next(blockPath);
      const point = Editor.start(editor, newPath);
      Transforms.select(editor, { anchor: point, focus: point });
      ReactEditor.focus(editor);
      setActiveType(nextType);
    }
  }, [editor, anySuggestionOpen]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(editor.children);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1a2130]/80">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl h-[90vh] flex flex-col overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2 text-gray-800 font-semibold">
            <Pencil className="w-4 h-4" />
            <span>Write Scene</span>
          </div>

          {/* Block type toolbar */}
          <div className="flex items-center gap-1">
            {BLOCK_TYPES.map(type => (
              <ToolbarButton
                key={type}
                type={type}
                active={activeType === type}
                onClick={() => {
                  setBlockType(editor, type);
                  setActiveType(type);
                  ReactEditor.focus(editor);
                }}
              />
            ))}
          </div>

          <button onClick={onClose} className="p-1.5 rounded hover:bg-gray-100 text-gray-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Editor area — same gray bg + paper white card as ScreenplayEditor */}
        <div className="flex-1 overflow-y-auto bg-[#eef0f3]">
          <div className="py-8 px-16">
            <div className="bg-white w-full max-w-[680px] mx-auto min-h-[500px] px-16 py-10 shadow-sm">
              <Slate
                editor={editor}
                initialValue={initialValue}
                onChange={() => {
                  setActiveType(getActiveBlockType(editor));
                  syncSceneSuggestions();
                }}
              >
                <Editable
                  renderElement={renderElement}
                  placeholder="Enter scene content"
                  className="outline-none min-h-[400px]"
                  style={{ fontFamily: SCRIPT_FONT }}
                  onKeyDown={handleKeyDown}
                />
                <SearchableSuggestionDropdown
                  position={headingDropdownPos}
                  visible={headingDropdownVisible}
                  items={SCENE_HEADINGS}
                  onSelect={handleHeadingSelect}
                  onClose={() => setHeadingDropdownVisible(false)}
                  searchable={false}
                />
                <SearchableSuggestionDropdown
                  position={timeDropdownPos}
                  visible={timeDropdownVisible}
                  items={timeFilteredList}
                  onSelect={handleTimeOfDaySelect}
                  onClose={() => setTimeDropdownVisible(false)}
                  searchable={false}
                />
              </Slate>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex justify-center">
          <Button
            variant="brand"
            className="px-16 h-11"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>
    </div>
  );
}
