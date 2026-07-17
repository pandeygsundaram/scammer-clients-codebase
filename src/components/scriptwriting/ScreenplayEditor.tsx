'use client';

import React, { useCallback, useMemo, useState, useEffect } from 'react';
import { createEditor, Descendant, BaseEditor, Element as SlateElement, Editor, Range, Transforms, Path } from 'slate';
import { Slate, Editable, withReact, RenderElementProps, ReactEditor, useSlateStatic } from 'slate-react';
import { withHistory, HistoryEditor } from 'slate-history';
import Image from 'next/image';
import { Lock, Unlock, Plus, X, Pencil, Info } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { EditorShell } from './EditorShell';
import { PROJECT_COLORS } from '@/lib/constants/projectColors';

function escapeHtml(str: string) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
import { getScreenplayById, saveScreenplay, getScreenplayRevisions, renameRevision, duplicateRevision, removeRevision, updateRevision, parseFountain, createRevision } from '@/lib/screenplay/screenplay';
import { line } from 'drizzle-orm/pg-core';

type BlockType = 'scene' | 'action' | 'character' | 'parenthetical' | 'dialogue' | 'transition' | 'general';

type CustomElement = {
  type: BlockType;
  id: string;
  sceneIndex?: number; // Only for scene blocks
  sceneLabel?: string; // Persisted label like "1", "2A", "3B" etc.
  children: { text: string }[];
};

declare module 'slate' {
  interface CustomTypes {
    Editor: BaseEditor & ReactEditor & HistoryEditor;
    Element: CustomElement;
    Text: { text: string };
  }
}

const initialValue: Descendant[] = [
  {
    type: 'general' as BlockType,
    id: uuidv4(),
    children: [{ text: '' }],  // Empty text node-keeps it visually blank
  },
];

// Add Courier Prime/Courier font globally for script
const SCRIPT_FONT = '"Courier Prime", Courier, monospace';

// Transition list
const TRANSITIONS = [
  'CUT TO:',
  'FADE IN:',
  'FADE OUT.',
  'FADE TO:',
  'FADE OUT',
  'DISSOLVE TO:',
  'BACK TO:',
  'MATCH CUT TO:',
  'JUMP CUT TO:',
  'SMASH TO:',
  'FADE TO BLACK.'
];

// State for tracking which scene label is being edited (by element id)
const EditingSceneLabelContext = React.createContext<{
  editingId: string | null;
  setEditingId: (id: string | null) => void;
}>({ editingId: null, setEditingId: () => {} });

const BlockRenderer = ({ attributes, children, element }: RenderElementProps) => {
  const editor = useSlateStatic();
  const { editingId, setEditingId } = React.useContext(EditingSceneLabelContext);
  const baseStyle = { fontFamily: SCRIPT_FONT, color: '#000', lineHeight: '1' };
  
  // Scene label editing state - moved to top level to comply with rules of hooks
  const sceneLabel = element.type === 'scene' ? ((element as any).sceneLabel || '') : '';
  const isEditingSceneLabel = element.type === 'scene' && editingId === element.id;
  const [editValue, setEditValue] = React.useState(sceneLabel);
  const wasEditingSceneLabelRef = React.useRef(false);
  
  // Keep editValue in sync when sceneLabel changes externally
  React.useEffect(() => {
    if (!isEditingSceneLabel && element.type === 'scene') {
      setEditValue(sceneLabel);
    }
  }, [sceneLabel, isEditingSceneLabel, element.type]);

  // When entering edit mode, initialize the input from current label
  React.useEffect(() => {
    if (element.type !== 'scene') return;
    if (isEditingSceneLabel && !wasEditingSceneLabelRef.current) {
      setEditValue(sceneLabel);
    }
    wasEditingSceneLabelRef.current = isEditingSceneLabel;
  }, [isEditingSceneLabel, sceneLabel, element.type]);

  // helper to convert 1 -> A, 26 -> Z, 27 -> AA, etc.
  function toLetters(num: number) {
    let s = '';
    while (num > 0) {
      num--; // 1-based
      s = String.fromCharCode(65 + (num % 26)) + s;
      num = Math.floor(num / 26);
    }
    return s;
  }

  switch (element.type) {
    case 'scene': {
      // Simple labeling: assign labels to unlabeled scenes, preserve existing labels
      // Rule: scenes get integer labels (1, 2, 3...) unless they appear between two labeled scenes,
      // in which case they get letter suffixes based on the previous integer (2A, 2B, 2C...)
      const { children: nodes } = editor as any;
      const sceneNodes: any[] = [];
      
      // Collect all scene nodes
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (SlateElement.isElement(n) && n.type === 'scene') {
          sceneNodes.push({ node: n, index: i });
        }
      }

      // Assign labels to any unlabeled scenes
      for (let idx = 0; idx < sceneNodes.length; idx++) {
        const { node } = sceneNodes[idx];
        
        if (!node.sceneLabel) {
          // This scene needs a label
          // Check if it's between two labeled scenes
          let prevLabel: string | null = null;
          let nextLabel: string | null = null;
          
          // Find previous labeled scene
          for (let j = idx - 1; j >= 0; j--) {
            if (sceneNodes[j].node.sceneLabel) {
              prevLabel = sceneNodes[j].node.sceneLabel;
              break;
            }
          }
          
          // Find next labeled scene
          for (let j = idx + 1; j < sceneNodes.length; j++) {
            if (sceneNodes[j].node.sceneLabel) {
              nextLabel = sceneNodes[j].node.sceneLabel;
              break;
            }
          }
          
          let newLabel: string;
          
          if (prevLabel && nextLabel) {
            // Between two labeled scenes - assign letter suffix
            const baseNum = parseInt(prevLabel.match(/^\d+/)?.[0] || '0');
            // Count how many letter-suffixed scenes already exist for this base
            let letterCount = 0;
            for (let j = 0; j < idx; j++) {
              const label = sceneNodes[j].node.sceneLabel || '';
              if (label.startsWith(`${baseNum}`) && label.length > baseNum.toString().length) {
                letterCount++;
              }
            }
            newLabel = `${baseNum}${toLetters(letterCount + 1)}`;
          } else if (prevLabel) {
            // Has a previous scene - increment from that scene's number
            const prevNum = parseInt(prevLabel.match(/^\d+/)?.[0] || '0');
            newLabel = `${prevNum + 1}`;
          } else {
            // First scene or no previous label - start from 1
            newLabel = '1';
          }
          
          // Persist the label
          const path = ReactEditor.findPath(editor, node);
          Transforms.setNodes(editor, { sceneLabel: newLabel } as any, { at: path });
        }
      }

      const handleLabelMouseDown = (e: React.MouseEvent) => {
        // Use mousedown instead of click to capture the event before Slate processes it
        e.preventDefault();
        e.stopPropagation();
        setEditingId(element.id);
        // editValue is initialized on entering edit mode via effect
      };

      const handleLabelChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setEditValue(e.target.value);
      };

      const handleLabelBlur = () => {
        // Update the scene label in Slate
        const newLabel = editValue.trim();
        if (newLabel !== sceneLabel) {
          const path = ReactEditor.findPath(editor, element);
          Transforms.setNodes(editor, { sceneLabel: newLabel } as any, { at: path });
        }
        setEditingId(null);
      };

      const handleLabelKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleLabelBlur();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          setEditValue(sceneLabel);
          setEditingId(null);
        }
      };

      return (
        <div {...attributes} className="relative flex items-start mt-8 mb-4 tracking-wider" style={{ minHeight: 32, ...baseStyle }}>
          {/* Left scene number - clickable to edit */}
          {isEditingSceneLabel ? (
            <input
              type="text"
              value={editValue}
              onChange={handleLabelChange}
              onBlur={handleLabelBlur}
              onKeyDown={handleLabelKeyDown}
              autoFocus
              className="absolute left-[-48px] top-0 w-12 text-right font-bold bg-blue-50 border border-blue-300 rounded px-1 outline-none"
              contentEditable={false}
              style={{ ...baseStyle, fontWeight: 700 }}
              onPointerDown={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <span 
              className="absolute left-[-48px] top-0 text-black w-12 text-right select-none font-bold cursor-pointer hover:bg-blue-50 hover:rounded px-1 transition-colors"
              contentEditable={false}
              aria-hidden
              tabIndex={-1}
              role="button"
              style={{ ...baseStyle, fontWeight: 700 }}
              data-scene-label-id={element.id}
              onPointerDownCapture={handleLabelMouseDown}
              onMouseDownCapture={handleLabelMouseDown}
            >
              {sceneLabel}
            </span>
          )}
          {/* Scene text */}
          <div className="flex-1 uppercase font-bold text-black px-2" style={{ minHeight: 32 }}>
            {children}
          </div>
          {/* Right scene number - displays the same label */}
          <span className="absolute right-[-48px] top-0 text-black w-12 text-left select-none font-bold" contentEditable={false} aria-hidden tabIndex={-1} role="presentation" style={{ ...baseStyle, fontWeight: 700, pointerEvents: 'none' }}>
            {isEditingSceneLabel ? editValue : sceneLabel}
          </span>
        </div>
      );
    }
    case 'action':
      // Industry format: action sits at the left margin, full text width.
      return (
        <div
          {...attributes}
          className="mb-3 whitespace-pre-wrap"
          style={{ ...baseStyle }}
        >
          {children}
        </div>
      );
    case 'character':
      // Industry format: character cue indented ~2.2" from the left margin (≈22ch).
      return (
        <div
          {...attributes}
          className="uppercase mt-3 mb-0.5 tracking-wide"
          style={{ ...baseStyle, paddingLeft: '22ch' }}
        >
          {children}
        </div>
      );
    case 'parenthetical':
      // Industry format: parenthetical indented ~1.6" from the left margin (≈16ch),
      // narrower right edge so it reads as a wrysline under the character cue.
      return (
        <div
          {...attributes}
          className="mb-0.5"
          style={{ ...baseStyle, paddingLeft: '16ch', paddingRight: '20ch' }}
        >
          {/* Opening paren (non-editable) */}
          <span className="select-none inline" aria-hidden contentEditable={false} style={{ pointerEvents: 'none' }}>(</span>
          {/* Content wraps naturally, no extra padding so cursor sits next to parens */}
          <span style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', display: 'inline' }}>{children}</span>
          {/* Closing paren follows the last line (inline) */}
          <span className="select-none inline" aria-hidden contentEditable={false} style={{ pointerEvents: 'none' }}>)</span>
        </div>
      );
    case 'dialogue':
      // Industry format: dialogue block indented 1.0" left / 1.5" right from the margin
      // (≈10ch left, 16ch right) giving the classic ~3.5" dialogue column.
      return (
        <div
          {...attributes}
          className="text-left mb-3 whitespace-pre-wrap"
          style={{ ...baseStyle, paddingLeft: '10ch', paddingRight: '16ch' }}
        >
          {children}
        </div>
      );
    case 'transition':
      // Industry format: transition flush to the right margin, uppercase.
      return (
        <div
          {...attributes}
          className="uppercase text-right mb-3 mt-2 tracking-wide"
          style={{ ...baseStyle }}
        >
          {children}
        </div>
      );
    case 'general':
    default:
      return (
        <div
          {...attributes}
          className="mb-3 whitespace-pre-wrap"
          style={{ ...baseStyle }}
        >
          {children}
        </div>
      );
  }
};

// Bullet copy shown in the "Key points about locking a screenplay" expander.
const LOCK_KEY_POINTS = [
  'A locked screenplay can still be edited at any time.',
  'If you add a new scene, it will automatically be labeled with a letter after the previous scene number (e.g., Scene 2A), preserving the sequence of scenes.',
  "When you're ready to move into production planning, sync your locked screenplay to the project.",
  'You can re-sync your screenplay at any stage.',
  'Re-syncing applies all updates-new scenes, omitted scenes, and other changes-across your entire project.',
];

const SCENE_HEADINGS = ['INT', 'EXT', 'INT/EXT', 'EXT/INT'];
const TIME_OF_DAY = ['DAY', 'NIGHT', 'DAY/NIGHT', 'NIGHT/DAY', 'DAWN', 'DUSK', 'CONTINUOUS', 'LATER', 'MOMENTS LATER'];
const CHARACTER_EXTENSIONS = ['(V.O.)', '(O.S.)', '(O.C.)', "(CONT'D)", '(PRE-LAP)', '(FILTER)'];

// Split a scene heading like "INT. SEPPALA CABIN - NOME - NIGHT" into the
// location type (INT/EXT), the time of day (DAY/NIGHT/…) and the remaining
// location text. Anything it can't classify is returned untouched as `location`.
function parseSceneHeading(heading: string): { type: string | null; time: string | null; location: string } {
  let rest = (heading || '').trim();
  let type: string | null = null;

  const upper = rest.toUpperCase();
  // Match the most specific (longest) heading first so "INT" doesn't shadow
  // "INT/EXT". Tolerate a legacy trailing dot ("INT." -> "INT").
  const orderedHeadings = [...SCENE_HEADINGS].sort((a, b) => b.length - a.length);
  for (const h of orderedHeadings) {
    if (upper.startsWith(h)) {
      type = h.replace(/\.$/, '');
      rest = rest.slice(h.length).replace(/^\./, '').trim();
      break;
    }
  }

  let time: string | null = null;
  const parts = rest.split(/\s*[---]\s*/);
  if (parts.length > 1) {
    const last = parts[parts.length - 1].trim().toUpperCase();
    if (TIME_OF_DAY.includes(last)) {
      time = last;
      parts.pop();
      rest = parts.join(' - ').trim();
    }
  }

  return { type, time, location: rest };
}

// SceneJumper component - a vertical "timeline" of dashes on the right side.
// Each scene is a small dash; hovering reveals a balloon with the scene heading
// and a short preview, and clicking navigates to that scene. The active dash is
// auto-highlighted as the user scrolls (scrollspy).
function SceneJumper({ scenes, onJumpToScene, visible }: { scenes: { id: string; label: string; index: number; title: string; preview: string[] }[]; onJumpToScene: (sceneId: string) => void; visible: boolean }) {
  // The active dash is driven by clicks only (no scrollspy).
  const [activeId, setActiveId] = React.useState<string | null>(null);

  if (!visible || scenes.length === 0) return null;

  return (
    <div
      className="fixed right-0 top-1/2 -translate-y-1/2 z-20 flex flex-col items-end justify-center pr-2 pl-6"
      style={{ height: `${scenes.length * 14}px`, maxHeight: '82vh' }}
    >
      {scenes.map((scene) => {
        const isActive = scene.id === activeId;
        const { type, time, location } = parseSceneHeading(scene.title);
        const titleText = location || scene.title;
        return (
          <button
            key={scene.id}
            type="button"
            onClick={() => { setActiveId(scene.id); onJumpToScene(scene.id); }}
            aria-label={`Jump to scene ${scene.label}: ${scene.title}`}
            className="group/dash relative flex min-h-0 w-full flex-1 items-center justify-end cursor-pointer"
          >
            {/* Balloon: scene heading + preview */}
            <div className="pointer-events-none absolute right-full mr-3 z-10 w-72 origin-right scale-95 opacity-0 transition-all duration-150 group-hover/dash:scale-100 group-hover/dash:opacity-100">
              <div className="relative rounded-xl bg-white px-3.5 py-2.5 text-left shadow-xl ring-1 ring-gray-100 border border-gray-100">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-blue-500">
                    Scene {scene.label}
                  </span>
                  {(type || time) && (
                    <span className="shrink-0 rounded-none bg-gray-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-gray-600">
                      {type}
                      {type && time && <span className="mx-1 text-gray-300">|</span>}
                      {time}
                    </span>
                  )}
                </div>
                <div className="mt-0.5 text-sm font-semibold uppercase leading-snug text-gray-900 break-words">
                  {titleText}
                </div>
                {scene.preview.length > 0 && (
                  <div className="mt-1.5 space-y-0.5 border-t border-gray-100 pt-1.5">
                    {scene.preview.map((p, i) => (
                      <div key={i} className="truncate text-[11px] leading-relaxed text-gray-500">{p}</div>
                    ))}
                  </div>
                )}
                {/* Arrow */}
                <span className="absolute left-full top-1/2 -translate-y-1/2 border-[6px] border-transparent border-l-white" />
              </div>
            </div>

            {/* Dash */}
            <span
              className={`block rounded-full transition-all duration-150 ${
                isActive
                  ? 'h-[3px] w-7 bg-blue-500'
                  : 'h-[2px] w-4 bg-gray-300 group-hover/dash:w-7 group-hover/dash:bg-gray-500'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}

// Helper: build complete HTML string for export
function buildExportHtml(nodes: any[], opts: { includeHeader?: boolean; includeFooter?: boolean; includeWatermark?: boolean; includeTitlePage?: boolean }, screenName?: string) {
  const htmlParts: string[] = [];
  htmlParts.push('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + (screenName || '') + '</title>');
  htmlParts.push('<style>body{font-family: "Courier Prime", Courier, monospace; padding:40px; color:#111} .container{max-width:900px; margin:0 auto; padding:0 20px;} .scene{font-weight:700; text-transform:uppercase; margin:28px 0; position:relative; min-height:32px;} .scene .label-left{position:absolute; left:-60px; top:0; width:48px; text-align:right; font-family: monospace; color:#000;} .scene .label-right{position:absolute; right:-60px; top:0; width:48px; text-align:left; font-family: monospace; color:#000;} .scene .scene-text{padding:0 8px; min-height:32px;} .action{margin:12px 0; white-space:pre-wrap} .character{text-align:center; text-transform:uppercase; margin-top:12px; font-weight:600} .parenthetical{text-align:center; font-style:italic; color:#333} .dialogue{margin-left:40px; margin-right:40px} .transition{text-transform:uppercase; font-weight:600; margin:8px 0; text-align:right}</style>');
  htmlParts.push('</head><body>');
  htmlParts.push('<div class="container">');

  if (opts.includeTitlePage) {
    htmlParts.push('<div style="text-align:center; margin-top:120px;"><h1>' + (screenName || '') + '</h1></div>');
  }

  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    const t = n.type;
    const text = (n.children || []).map((c: any) => c.text).join('\n');
    if (t === 'scene') {
      const label = n.sceneLabel || '';
      htmlParts.push('<div class="scene"><span class="label-left">' + escapeHtml(label) + '</span><span class="label-right">' + escapeHtml(label) + '</span><div class="scene-text">' + escapeHtml(text) + '</div></div>');
    } else if (t === 'action' || t === 'general') {
      htmlParts.push('<div class="action">' + escapeHtml(text) + '</div>');
    } else if (t === 'character') {
      htmlParts.push('<div class="character">' + escapeHtml(text) + '</div>');
    } else if (t === 'parenthetical') {
      htmlParts.push('<div class="parenthetical">(' + escapeHtml(text) + ')</div>');
    } else if (t === 'dialogue') {
      htmlParts.push('<div class="dialogue">' + escapeHtml(text) + '</div>');
    } else if (t === 'transition') {
      htmlParts.push('<div class="transition">' + escapeHtml(text) + '</div>');
    } else {
      htmlParts.push('<div class="action">' + escapeHtml(text) + '</div>');
    }
  }

  if (opts.includeFooter) {
    htmlParts.push('<div style="position: fixed; bottom: 20px; width:100%; text-align:center; font-size:12px; color:#666">' + (screenName || '') + '</div>');
  }

  htmlParts.push('</div>');
  htmlParts.push('</body></html>');
  return htmlParts.join('\n');
}

// Helper: open a new window, write HTML and trigger print
function openAndPrintHtml(html: string) {
  const win = window.open('', '_blank', 'width=900,height=1200');
  if (!win) throw new Error('Unable to open print window');
  win.document.open();
  win.document.write(html);
  win.document.close();
  setTimeout(() => {
    try { win.focus(); win.print(); } catch (e) { console.error(e); }
  }, 500);
}

const BLOCK_TYPES: { key: BlockType; label: string; hint: string }[] = [
  { key: 'scene', label: 'SCENE', hint: '[S]' },
  { key: 'action', label: 'ACTION', hint: '[A]' },
  { key: 'character', label: 'CHARACTER', hint: '[C]' },
  { key: 'parenthetical', label: 'PARENTHETICAL', hint: '[P]' },
  { key: 'dialogue', label: 'DIALOGUE', hint: '[D]' },
  { key: 'transition', label: 'TRANSITION', hint: '[T]' },
  { key: 'general', label: 'GENERAL', hint: '[G]' },
];

function BlockTypeDropdown({ position, visible, onSelect, highlightedIndex, onHover, onClose }: { position: { top: number; left: number } | null; visible: boolean; onSelect: (t: BlockType) => void; highlightedIndex?: number; onHover?: (i: number) => void; onClose?: () => void }) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const [top, setTop] = React.useState<number | null>(position ? position.top : null);

  React.useEffect(() => {
    if (!visible || !position) return;
    const el = ref.current;
    // compute vertical placement (flip above if it would overflow bottom)
    const compute = () => {
      if (!el) return;
      const h = el.clientHeight || 0;
      const padding = 8;
      let desiredTop = position.top;
      if (position.top + h + padding > window.innerHeight) {
        // place above
        desiredTop = position.top - h - padding;
      }
      if (desiredTop < padding) desiredTop = padding;
      setTop(desiredTop);
    };
    // run after paint to ensure clientHeight is available
    const raf = requestAnimationFrame(() => compute());
    window.addEventListener('resize', compute);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', compute); };
  }, [position, visible]);

  // outside click -> close
  React.useEffect(() => {
    if (!visible) return;
    function onDocDown(e: MouseEvent) {
      const el = ref.current;
      if (!el) return;
      if (!el.contains(e.target as Node)) {
        onClose?.();
      }
    }
    document.addEventListener('mousedown', onDocDown);
    return () => document.removeEventListener('mousedown', onDocDown);
  }, [visible, onClose]);

  if (!visible || !position) return null;
  return (
    <div ref={ref} style={{ position: 'fixed', top: top ?? position.top, left: position.left, zIndex: 1000 }}
      className="bg-white border border-gray-200 rounded shadow-md px-2 py-2 w-52">
      {BLOCK_TYPES.map((b, idx) => {
        const highlighted = highlightedIndex === idx;
        return (
          <div
            key={b.key}
            className={`px-3 py-2 cursor-pointer ${highlighted ? 'bg-blue-50' : 'hover:bg-blue-50'}`}
            onMouseDown={e => { e.preventDefault(); onSelect(b.key); }}
            onMouseEnter={() => onHover?.(idx)}
          >
            <div className="text-sm font-medium">{b.hint} {b.label}</div>
          </div>
        );
      })}
    </div>
  );
}

// Reusable searchable, vertical suggestion dropdown.
// Renders a compact search box on top of a scrollable vertical list so it stays
// usable on small screens (the old horizontal layouts overflowed off-screen).
// The search box is intentionally NOT auto-focused so the user can keep typing
// in the editor; it's an opt-in filter for mouse/touch users. Keyboard nav
// (Arrow Up/Down, Enter, Escape) works while the search box is focused.
function SearchableSuggestionDropdown({
  position,
  onSelect,
  visible,
  onClose,
  items,
  placeholder = 'Search…',
  searchable = true,
}: {
  position: { top: number; left: number } | null;
  onSelect: (value: string) => void;
  visible: boolean;
  onClose?: () => void;
  items: string[];
  placeholder?: string;
  searchable?: boolean;
}) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const listRef = React.useRef<HTMLDivElement | null>(null);
  const [query, setQuery] = React.useState('');
  const [highlighted, setHighlighted] = React.useState(0);
  const [top, setTop] = React.useState<number | null>(position ? position.top : null);

  // reset query/highlight whenever the dropdown re-opens
  React.useEffect(() => {
    if (visible) {
      setQuery('');
      setHighlighted(0);
    }
  }, [visible]);

  // filter items: start-matches first, then contains, preserving original order
  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    const starts: string[] = [];
    const contains: string[] = [];
    for (const it of items) {
      const lower = it.toLowerCase();
      if (lower.startsWith(q)) starts.push(it);
      else if (lower.includes(q)) contains.push(it);
    }
    return [...starts, ...contains];
  }, [items, query]);

  // keep highlight within range as the filtered list changes
  React.useEffect(() => {
    setHighlighted(h => (h >= filtered.length ? 0 : h));
  }, [filtered.length]);

  // compute vertical placement (flip above if it would overflow bottom)
  React.useEffect(() => {
    if (!visible || !position) return;
    const el = ref.current;
    const compute = () => {
      if (!el) return;
      const h = el.clientHeight || 0;
      const padding = 8;
      let desiredTop = position.top;
      if (position.top + h + padding > window.innerHeight) {
        desiredTop = Math.max(padding, position.top - h - padding);
      }
      if (desiredTop < padding) desiredTop = padding;
      setTop(desiredTop);
    };
    const raf = requestAnimationFrame(() => compute());
    window.addEventListener('resize', compute);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', compute); };
  }, [position, visible, filtered.length]);

  // outside click -> close
  React.useEffect(() => {
    if (!visible) return;
    function onDocDown(e: MouseEvent) {
      const el = ref.current;
      if (!el) return;
      if (!el.contains(e.target as Node)) {
        onClose?.();
      }
    }
    document.addEventListener('mousedown', onDocDown);
    return () => document.removeEventListener('mousedown', onDocDown);
  }, [visible, onClose]);

  // keep the highlighted item scrolled into view
  React.useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const node = list.children[highlighted] as HTMLElement | undefined;
    node?.scrollIntoView({ block: 'nearest' });
  }, [highlighted]);

  if (!visible || !position) return null;

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlighted(i => (filtered.length ? (i + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlighted(i => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const value = filtered[highlighted];
      if (value) onSelect(value);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose?.();
    }
  };

  return (
    <div
      ref={ref}
      style={{ position: 'fixed', top: top ?? position.top, left: position.left, zIndex: 1000 }}
      className="bg-white border border-gray-200 rounded-lg shadow-lg p-1.5 w-52 max-w-[calc(100vw-1.5rem)] animate-fade-in"
    >
      {searchable && (
        <input
          type="text"
          value={query}
          onChange={e => { setQuery(e.target.value); setHighlighted(0); }}
          onKeyDown={handleSearchKeyDown}
          onMouseDown={e => e.stopPropagation()}
          placeholder={placeholder}
          className="w-full mb-1.5 px-2 py-1.5 text-xs border border-gray-200 rounded outline-none focus:border-blue-400"
        />
      )}
      <div ref={listRef} className="max-h-56 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="px-2 py-2 text-xs text-gray-400">No matches</div>
        ) : (
          filtered.map((value, idx) => (
            <button
              key={value}
              onMouseEnter={() => setHighlighted(idx)}
              onMouseDown={e => { e.preventDefault(); onSelect(value); }}
              className={`block w-full text-left px-2 py-1.5 rounded text-xs font-mono cursor-pointer ${
                highlighted === idx ? 'bg-blue-100 text-blue-900' : 'hover:bg-blue-50'
              }`}
            >
              {value}
            </button>
          ))
        )}
      </div>
    </div>
  );
}

function TransitionDropdown({ position, visible, onSelect, highlightedIndex, onHover, onClose, filteredList = TRANSITIONS }: { position: { top: number; left: number } | null; visible: boolean; onSelect: (t: string) => void; highlightedIndex?: number; onHover?: (i: number) => void; onClose?: () => void; filteredList?: string[] }) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const [top, setTop] = React.useState<number | null>(position ? position.top : null);

  React.useEffect(() => {
    if (!visible || !position) return;
    const el = ref.current;
    const compute = () => {
      if (!el) return;
      const h = el.clientHeight || 0;
      const padding = 8;
      let desiredTop = position.top;
      if (position.top + h + padding > window.innerHeight) {
        desiredTop = Math.max(padding, position.top - h - padding);
      }
      if (desiredTop < padding) desiredTop = padding;
      setTop(desiredTop);
    };
    const raf = requestAnimationFrame(() => compute());
    window.addEventListener('resize', compute);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', compute); };
  }, [position, visible]);

  React.useEffect(() => {
    if (!visible) return;
    function onDocDown(e: MouseEvent) {
      const el = ref.current;
      if (!el) return;
      if (!el.contains(e.target as Node)) {
        onClose?.();
      }
    }
    document.addEventListener('mousedown', onDocDown);
    return () => document.removeEventListener('mousedown', onDocDown);
  }, [visible, onClose]);

  if (!visible || !position) return null;
  return (
    <div ref={ref} style={{ position: 'fixed', top: top ?? position.top, left: position.left, zIndex: 1000 }}
      className="bg-white border border-gray-200 rounded shadow-md px-2 py-2 w-48 max-h-64 overflow-y-auto">
      {filteredList.map((t, idx) => {
        const highlighted = highlightedIndex === idx;
        return (
          <button
            key={t}
            onMouseDown={(e) => { e.preventDefault(); onSelect(t); }}
            onMouseEnter={() => onHover?.(idx)}
            className={`block w-full text-left px-2 py-1 rounded text-sm cursor-pointer ${
              highlighted ? 'bg-blue-100 text-blue-900' : 'hover:bg-gray-50'
            }`}
          >
            {t}
          </button>
        );
      })}
    </div>
  );
}

function CharacterDropdown({ position, visible, onSelect, highlightedIndex, onHover, onClose, filteredList = [] }: { position: { top: number; left: number } | null; visible: boolean; onSelect: (name: string) => void; highlightedIndex?: number; onHover?: (i: number) => void; onClose?: () => void; filteredList?: string[] }) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const [top, setTop] = React.useState<number | null>(position ? position.top : null);

  React.useEffect(() => {
    if (!visible || !position) return;
    const el = ref.current;
    const compute = () => {
      if (!el) return;
      const h = el.clientHeight || 0;
      const padding = 8;
      let desiredTop = position.top;
      if (position.top + h + padding > window.innerHeight) {
        desiredTop = Math.max(padding, position.top - h - padding);
      }
      if (desiredTop < padding) desiredTop = padding;
      setTop(desiredTop);
    };
    const raf = requestAnimationFrame(() => compute());
    window.addEventListener('resize', compute);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', compute); };
  }, [position, visible]);

  React.useEffect(() => {
    if (!visible) return;
    function onDocDown(e: MouseEvent) {
      const el = ref.current;
      if (!el) return;
      if (!el.contains(e.target as Node)) {
        onClose?.();
      }
    }
    document.addEventListener('mousedown', onDocDown);
    return () => document.removeEventListener('mousedown', onDocDown);
  }, [visible, onClose]);

  if (!visible || !position || filteredList.length === 0) return null;
  return (
    <div ref={ref} style={{ position: 'fixed', top: top ?? position.top, left: position.left, zIndex: 1000 }}
      className="bg-white border border-gray-200 rounded shadow-md px-2 py-2 w-48 max-h-64 overflow-y-auto">
      {/* <div className="text-xs text-gray-400 px-2 pb-1 border-b mb-1">Tab or click to select</div> */}
      {filteredList.map((name, idx) => {
        const highlighted = highlightedIndex === idx;
        return (
          <button
            key={name}
            onMouseDown={(e) => { e.preventDefault(); onSelect(name); }}
            onMouseEnter={() => onHover?.(idx)}
            className={`block w-full text-left px-2 py-1 rounded text-sm cursor-pointer font-mono ${
              highlighted ? 'bg-blue-100 text-blue-900' : 'hover:bg-gray-50'
            }`}
          >
            {name}
          </button>
        );
      })}
    </div>
  );
}

// Component: watches lastEditAt and lastSavedAt and triggers onAutoSave after inactivity
function AutoSaveEffect({ lastEditAt, lastSavedAt, onAutoSave, enabled = true, delayMs = 10000 }: { lastEditAt: number | null; lastSavedAt: number | null; onAutoSave: () => Promise<void> | void; enabled?: boolean; delayMs?: number }) {
  const timerRef = React.useRef<number | null>(null);
  React.useEffect(() => {
    if (!enabled) return;
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    // nothing to do
    if (!lastEditAt) return;
    // if already saved after last edit, skip
    if (lastSavedAt && lastSavedAt >= lastEditAt) return;

    // schedule autosave after delayMs of inactivity
    timerRef.current = window.setTimeout(() => {
      try {
        const res = onAutoSave();
        if (res && typeof (res as Promise<any>).then === 'function') {
          (res as Promise<any>).catch(() => { /* swallow */ });
        }
      } catch (e) {
        // swallow
      }
      timerRef.current = null;
    }, delayMs);

    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [lastEditAt, lastSavedAt, onAutoSave, enabled, delayMs]);

  return null;
}

// Helper: filter transitions by input text, with best matches first
function filterTransitions(input: string): string[] {
  const trimmed = input.trim().toLowerCase();
  if (!trimmed) return TRANSITIONS;
  
  const scored = TRANSITIONS.map(t => {
    const lower = t.toLowerCase();
    // Exact start match scores highest
    if (lower.startsWith(trimmed)) return { transition: t, score: 2 };
    // Contains anywhere scores lower
    if (lower.includes(trimmed)) return { transition: t, score: 1 };
    return { transition: t, score: 0 };
  }).filter(item => item.score > 0);
  
  // Sort by score (descending), then alphabetically
  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.transition.localeCompare(b.transition);
  });
  
  return scored.map(item => item.transition);
}

// Helper: filter time of day options by input text, with best matches first
function filterTimeOfDay(input: string): string[] {
  const trimmed = input.trim().toUpperCase();
  if (!trimmed || trimmed.length < 2) return [];
  
  const scored = TIME_OF_DAY.map(t => {
    const upper = t.toUpperCase();
    // Exact start match scores highest
    if (upper.startsWith(trimmed)) return { time: t, score: 2 };
    // Contains anywhere scores lower
    if (upper.includes(trimmed)) return { time: t, score: 1 };
    return { time: t, score: 0 };
  }).filter(item => item.score > 0);
  
  // Sort by score (descending), then alphabetically
  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.time.localeCompare(b.time);
  });
  
  return scored.map(item => item.time);
}

// Helper: extract unique character names from the script
function extractCharacterNames(nodes: Descendant[]): string[] {
  const names = new Set<string>();
  for (const node of nodes) {
    if (SlateElement.isElement(node) && node.type === 'character') {
      const text = node.children?.map((c: any) => c.text).join('').trim();
      // Remove parenthetical extensions like (V.O.), (O.S.), (CONT'D)
      const cleanName = text?.replace(/\s*\([^)]*\)\s*$/g, '').trim();
      if (cleanName && cleanName.length > 0) {
        names.add(cleanName.toUpperCase());
      }
    }
  }
  return Array.from(names).sort();
}

// Helper: filter character names by input text, with best matches first
function filterCharacterNames(input: string, allNames: string[]): string[] {
  const trimmed = input.trim().toUpperCase();
  if (!trimmed) return allNames;
  
  const scored = allNames.map(name => {
    // Exact start match scores highest
    if (name.startsWith(trimmed)) return { name, score: 2 };
    // Contains anywhere scores lower
    if (name.includes(trimmed)) return { name, score: 1 };
    return { name, score: 0 };
  }).filter(item => item.score > 0);
  
  // Sort by score (descending), then alphabetically
  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.name.localeCompare(b.name);
  });
  
  return scored.map(item => item.name);
}

// Editor plugin that guarantees every block keeps a unique `id`. Copy/paste (and
// duplicating a scene) clones nodes carrying their original ids, which collides
// with the source and breaks React keys / scene highlighting. This intercepts
// node insertions (paste, programmatic load, etc.) and regenerates any id that is
// missing or already present in the document. It also heals older documents that
// were saved with duplicate ids the next time they are loaded.
const withUniqueIds = (editor: Editor) => {
  const { apply } = editor;

  const collectIds = (nodes: any[], set: Set<string>) => {
    for (const n of nodes) {
      if (SlateElement.isElement(n)) {
        if ((n as any).id) set.add((n as any).id);
        if (Array.isArray(n.children)) collectIds(n.children as any[], set);
      }
    }
  };

  const reassign = (node: any, existing: Set<string>): any => {
    if (!SlateElement.isElement(node)) return node;
    let id = (node as any).id;
    if (!id || existing.has(id)) id = uuidv4();
    existing.add(id);
    const children = Array.isArray(node.children)
      ? node.children.map((c: any) => reassign(c, existing))
      : node.children;
    return { ...node, id, children };
  };

  editor.apply = (op) => {
    if (op.type === 'insert_node' && SlateElement.isElement(op.node)) {
      const existing = new Set<string>();
      collectIds(editor.children as any[], existing);
      return apply({ ...op, node: reassign(op.node, existing) });
    }
    if (op.type === 'split_node' && op.properties && (op.properties as any).id) {
      const existing = new Set<string>();
      collectIds(editor.children as any[], existing);
      if (existing.has((op.properties as any).id)) {
        return apply({ ...op, properties: { ...op.properties, id: uuidv4() } } as any);
      }
    }
    return apply(op);
  };

  return editor;
};

export const ScreenplayEditor = ({ screenplayId, screenName }: { screenplayId?: string, screenName?: string }) => {
  const editor = useMemo(() => withUniqueIds(withHistory(withReact(createEditor()))), []);
  const [activeBlockType, setActiveBlockType] = useState<BlockType>('general');
  // not using controlled value; we will load into editor imperatively when available
  // Dropdown state
  const [dropdownPos, setDropdownPos] = useState<{ top: number; left: number } | null>(null);
  const [dropdownVisible, setDropdownVisible] = useState(false);
  // Time of day dropdown state
  const [timeDropdownPos, setTimeDropdownPos] = useState<{ top: number; left: number } | null>(null);
  const [timeDropdownVisible, setTimeDropdownVisible] = useState(false);
  const [timeFilteredList, setTimeFilteredList] = useState<string[]>(TIME_OF_DAY);
  // Block type dropdown state
  const [blockDropdownPos, setBlockDropdownPos] = useState<{ top: number; left: number } | null>(null);
  const [blockDropdownVisible, setBlockDropdownVisible] = useState(false);
  const [blockDropdownIndex, setBlockDropdownIndex] = useState(0);
  // Transition dropdown state
  const [transitionDropdownPos, setTransitionDropdownPos] = useState<{ top: number; left: number } | null>(null);
  const [transitionDropdownVisible, setTransitionDropdownVisible] = useState(false);
  const [transitionDropdownIndex, setTransitionDropdownIndex] = useState(0);
  const [transitionFilteredList, setTransitionFilteredList] = useState<string[]>(TRANSITIONS);
  const [transitionInputText, setTransitionInputText] = useState('');
  const [currentTransitionBlockPath, setCurrentTransitionBlockPath] = useState<any>(null);
  // Character name autocomplete dropdown state
  const [characterDropdownPos, setCharacterDropdownPos] = useState<{ top: number; left: number } | null>(null);
  const [characterDropdownVisible, setCharacterDropdownVisible] = useState(false);
  const [characterDropdownIndex, setCharacterDropdownIndex] = useState(0);
  const [characterFilteredList, setCharacterFilteredList] = useState<string[]>([]);
  const [allCharacterNames, setAllCharacterNames] = useState<string[]>([]);
  // Character extension dropdown state (V.O., O.S., etc.)
  const [charExtDropdownPos, setCharExtDropdownPos] = useState<{ top: number; left: number } | null>(null);
  const [charExtDropdownVisible, setCharExtDropdownVisible] = useState(false);
  // Scene list for scene jumper
  const [sceneList, setSceneList] = useState<{ id: string; label: string; index: number; title: string; preview: string[] }[]>([]);
  // Scene label editing state
  const [editingSceneLabelId, setEditingSceneLabelId] = useState<string | null>(null);
  // Revisions sidebar
  const [revisionsOpen, setRevisionsOpen] = useState(false);
  const [revisions, setRevisions] = useState<any[] | null>(null);
  const [loadingRevisions, setLoadingRevisions] = useState(false);
  const [currentRevisionId, setCurrentRevisionId] = useState<string | null>(null);
  const currentRevisionRef = React.useRef<string | null>(null);

  // autosave state
  const [lastEditAt, setLastEditAt] = useState<number | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const autosaveTimerRef = React.useRef<number | null>(null);
  const lastSavedContentRef = React.useRef<string | null>(null);

  // keep a ref in sync so long-running effects can check current without becoming dependent
  useEffect(() => { currentRevisionRef.current = currentRevisionId; }, [currentRevisionId]);

  // Make scene-number clicks work even when the Slate editor is focused.
  // We listen at the window capture phase so Slate handlers can't swallow it.
  useEffect(() => {
    function onWindowPointerDownCapture(e: PointerEvent) {
      const target = e.target as HTMLElement | null;
      const labelEl = target?.closest?.('[data-scene-label-id]') as HTMLElement | null;
      if (!labelEl) return;

      const id = labelEl.getAttribute('data-scene-label-id');
      if (!id) return;

      // Prevent Slate from changing selection/focus first
      e.preventDefault();
      e.stopPropagation();

      try {
        // Explicitly blur the editor so the input can reliably take focus
        // (ReactEditor.blur exists in slate-react)
         
        (ReactEditor as any).blur?.(editor);
      } catch {
        // ignore
      }

      // Defer state update to the next frame to avoid fighting Slate's internal handlers
      requestAnimationFrame(() => {
        setEditingSceneLabelId(id);
      });
    }

    window.addEventListener('pointerdown', onWindowPointerDownCapture, true);
    return () => window.removeEventListener('pointerdown', onWindowPointerDownCapture, true);
  }, [editor]);

  const renderElement = useCallback((props: RenderElementProps) => {
    return <BlockRenderer {...props} />;
  }, []);

  // Local ScenePreview component (adapted from ScriptIntro) for import preview
  function ScenePreview({ scene, index }: { scene: any; index: number }) {
    const [expanded, setExpanded] = useState(false);

    const heading = scene.heading || '';
    const lines: string[] = Array.isArray(scene.lines) ? scene.lines : (scene.lines ? [scene.lines] : []);

    const headingRe = /^\s*(INT\/EXT|EXT\/INT|INT|EXT)\.?\b/i;
    const isAllCaps = (s: string) => {
      const t = s.trim();
      if (!t) return false;
      return /[A-Z0-9 \-\.\'\"]+/.test(t) && !/[a-z]/.test(t);
    };
    const isTransition = (s: string) => {
      const t = s.trim().toUpperCase();
      return t.endsWith('TO:') || t.startsWith('CUT TO') || t.startsWith('FADE OUT') || t.startsWith('FADE IN') || /TO:$/.test(t);
    };

    const renderLine = (text: string, idx: number, prevType?: string) => {
      const trimmed = text.trim();
      if (!trimmed) return <div key={idx} className="mb-1" />;

      if (trimmed.startsWith('(') && trimmed.endsWith(')')) {
        return (
          <div key={idx} className="text-sm text-center italic relative mx-auto max-w-md">
            <span className="select-none inline" aria-hidden>(</span>
            <span style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', display: 'inline' }}>{trimmed.slice(1, -1).trim()}</span>
            <span className="select-none inline" aria-hidden>)</span>
          </div>
        );
      }

      if (isTransition(trimmed)) {
        return (
          <div key={idx} className="uppercase text-left mb-2 mt-2 font-medium tracking-wide px-6 sm:px-16">{trimmed}</div>
        );
      }

      if (isAllCaps(trimmed) && trimmed.length <= 60) {
        return (
          <div key={idx} className="uppercase text-center mb-1 mt-4 font-medium tracking-wide w-full">{trimmed}</div>
        );
      }

      if (prevType === 'character' || prevType === 'parenthetical') {
        return (
          <div key={idx} className="text-left mb-2 px-6 sm:px-24">{trimmed}</div>
        );
      }

      return (
        <div key={idx} className="mb-2 px-6 sm:px-16">{trimmed}</div>
      );
    };

    const types: string[] = [];
    for (let i = 0; i < lines.length; i++) {
      const t = lines[i].trim();
      if (!t) { types.push(''); continue; }
      if (t.startsWith('(') && t.endsWith(')')) { types.push('parenthetical'); continue; }
      if (isTransition(t)) { types.push('transition'); continue; }
      if (isAllCaps(t) && t.length <= 60) { types.push('character'); continue; }
      if (i > 0 && (types[i-1] === 'character' || types[i-1] === 'parenthetical')) { types.push('dialogue'); continue; }
      types.push('action');
    }

    return (
      <li key={index} className="bg-white border rounded p-3 cursor-pointer" onClick={() => setExpanded(v => !v)} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setExpanded(v => !v); }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0 w-10 text-right text-gray-400 font-mono">{index + 1}</div>
            <div className="font-mono text-sm uppercase font-bold">{heading}</div>
          </div>
        </div>

        <div className="mt-3 text-sm text-gray-800">
          {expanded && (
            <div>
              {lines.map((ln, i) => renderLine(ln, i, types[i-1]))}
            </div>
          )}
        </div>
      </li>
    );
  }

  // Preview renderer that mirrors editor's block styling for a read-only preview
  function PreviewRenderer({ nodes, hideSceneLabel }: { nodes: any[]; hideSceneLabel?: boolean }) {
    const baseStyle = { fontFamily: SCRIPT_FONT };
    return (
      <div style={{ ...baseStyle }}>
        {nodes.map((n: any, idx: number) => {
          if (!n) return null;
          const text = (n.children || []).map((c: any) => c.text).join('\n');
          if (n.type === 'scene') {
            const label = n.sceneLabel || '';
            return (
              <div key={n.id || idx} className="relative flex items-start mt-8 mb-4 tracking-wider" style={{ minHeight: 32 }}>
                {!hideSceneLabel && (
                  <>
                    <div style={{ position: 'absolute', left: -64, top: 0, width: 56, textAlign: 'right' }} className="font-mono text-black">{label}</div>
                    <div style={{ position: 'absolute', right: -64, top: 0, width: 56, textAlign: 'left' }} className="font-mono text-black">{label}</div>
                  </>
                )}
                <div className="scene-text px-8" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{text}</div>
              </div>
            );
          }
          if (n.type === 'character') {
            return (
              <div key={n.id || idx} className="uppercase text-center mb-1 mt-4 font-medium tracking-wide w-full" style={{ ...baseStyle }}>{text}</div>
            );
          }
          if (n.type === 'parenthetical') {
            return (
              <div key={n.id || idx} className="text-sm text-center mb-1 italic relative mx-auto max-w-md" style={{ ...baseStyle }}>({text})</div>
            );
          }
          if (n.type === 'dialogue') {
            return (
              <div key={n.id || idx} className="text-left mb-4 px-6 sm:px-24" style={{ ...baseStyle }}>{text}</div>
            );
          }
          if (n.type === 'transition') {
            return (
              <div key={n.id || idx} className="uppercase text-right mb-4 mt-4 font-medium tracking-wide px-6 sm:px-16" style={{ ...baseStyle }}>{text}</div>
            );
          }
          // action or general
          return (
            <div key={n.id || idx} className="mb-4 px-6 sm:px-16" style={{ ...baseStyle }}>{text}</div>
          );
        })}
      </div>
    );
  }

  // Load saved screenplay content when screenplayId provided
  useEffect(() => {
    if (!screenplayId) return;
    let mounted = true;
    (async () => {
      try {
        // First try to load the most recently-updated revision (server orders by updated_at)
        let nodes: Descendant[] | null = null;
        try {
          const revs: any = await getScreenplayRevisions(screenplayId);
          if (mounted) setRevisions(revs || []);
          if (revs && revs.length) {
            const latest = revs[0];
            nodes = latest.content_json && Array.isArray(latest.content_json) && latest.content_json.length ? latest.content_json as Descendant[] : null;
            // Only set currentRevisionId if not already set (user may have selected another revision)
            if (mounted && !currentRevisionRef.current) setCurrentRevisionId(latest.id);
          }
        } catch (e) {
          // ignore revision fetch errors and fallback to screenplay row
        }

        if (!nodes) {
          // fallback: load screenplay row content
          const sp: any = await getScreenplayById(screenplayId);
          if (!sp) return;
          nodes = sp.content_json && Array.isArray(sp.content_json) && sp.content_json.length ? sp.content_json as Descendant[] : initialValue;
        }

        if (!mounted) return;
        // Replace editor children with loaded nodes
        try {
          while (editor.children.length > 0) {
            Transforms.removeNodes(editor, { at: [0] });
          }

          // If this appears to be a fresh script (no nodes or only a single empty 'general' block),
          // seed it with a scene block, select it, focus editor, and set active block type to 'scene'.
          const isFresh = !nodes || nodes.length === 0 || (
            nodes.length === 1 && (nodes[0] as any).type === 'general' &&
            ((nodes[0] as any).children && (nodes[0] as any).children[0] && ((nodes[0] as any).children[0].text || '').trim() === '')
          );

          if (isFresh) {
            const sceneNode: CustomElement = { type: 'scene', id: uuidv4(), children: [{ text: '' }], sceneIndex: 1 };
            Transforms.insertNodes(editor, sceneNode, { at: [0] });
            const start = Editor.start(editor, [0]);
            Transforms.select(editor, { anchor: start, focus: start });
            setActiveBlockType('scene');
            ReactEditor.focus(editor);
            try { lastSavedContentRef.current = JSON.stringify([sceneNode]); setLastSavedAt(Date.now()); } catch (e) { /* ignore */ }
          } else {
            Transforms.insertNodes(editor, nodes as any, { at: [0] });
            const end = Editor.end(editor, [0]);
            Transforms.select(editor, { anchor: end, focus: end });
            // initialize last-saved content snapshot so autosave doesn't fire immediately
            try { lastSavedContentRef.current = JSON.stringify(nodes); setLastSavedAt(Date.now()); } catch (e) { /* ignore */ }
          }
        } catch (err) {
          // fallback: do nothing
        }
      } catch (e) {
        // ignore load errors for now
      }
    })();
    return () => { mounted = false; };
  }, [screenplayId, editor]);

  

  // Toggle revisions sidebar and fetch revisions lazily
  const toggleRevisions = useCallback(async () => {
    setRevisionsOpen(v => !v);
    if (!revisions && screenplayId) {
      setLoadingRevisions(true);
      try {
        const revs: any = await getScreenplayRevisions(screenplayId);
        setRevisions(revs || []);
        if (revs && revs.length && !currentRevisionId) {
          // ensure currentRevisionId is set if we haven't already
          setCurrentRevisionId(revs[0].id);
        }
      } catch (e) {
        console.error('Failed to load revisions', e);
      } finally {
        setLoadingRevisions(false);
      }
    }
  }, [revisions, screenplayId, currentRevisionId]);

  const loadRevision = useCallback(async (rev: any) => {
    if (!rev) return;
    const nodes = rev.content_json && Array.isArray(rev.content_json) && rev.content_json.length ? rev.content_json as Descendant[] : initialValue;
    try {
      // clear and insert
      while (editor.children.length > 0) {
        Transforms.removeNodes(editor, { at: [0] });
      }
      Transforms.insertNodes(editor, nodes as any, { at: [0] });
  const end = Editor.end(editor, [0]);
  Transforms.select(editor, { anchor: end, focus: end });
      ReactEditor.focus(editor);
      // update last-saved content snapshot
      try { lastSavedContentRef.current = JSON.stringify(nodes); setLastSavedAt(Date.now()); } catch (e) { /* ignore */ }
      // mark current revision as loaded
      setCurrentRevisionId(rev.id);
    } catch (e) {
      console.error('Failed to load revision into editor', e);
    }
  }, [editor, setCurrentRevisionId, ReactEditor]);

  const handleRevisionAction = useCallback(async (action: 'rename' | 'duplicate' | 'remove', revisionId: string) => {
    // modal-driven flow: open rename or confirm modals instead of using prompt/confirm
    try {
      if (action === 'rename') {
        // open rename modal and prefill name and color if available
        let name = '';
        if (revisions) {
          const rev = (revisions || []).find((r: any) => r.id === revisionId);
          if (rev) name = rev.note || '';
        }
        setRenameModal({ open: true, revisionId, name });
        return;
      }
      if (action === 'duplicate') {
        const res: any = await duplicateRevision(revisionId);
        // if duplication returned new id, auto-load it
        if (res && res.id) {
          try {
            const revRows: any = await getScreenplayRevisions(screenplayId!);
            setRevisions(revRows || []);
            const newRev = (revRows || []).find((r: any) => r.id === res.id);
            if (newRev) {
              await loadRevision(newRev);
            }
          } catch (e) {
            // ignore
          }
        }
        // refresh list below
      }
      if (action === 'remove') {
        // open delete confirmation modal
        setDeleteModal({ open: true, revisionId });
        return;
      }
    } catch (e) {
      console.error('Revision action failed', e);
    }
    // for duplicate we still want to refresh below
    // refresh revisions list if open
    if (revisionsOpen && screenplayId) {
      setLoadingRevisions(true);
      try {
        const revs: any = await getScreenplayRevisions(screenplayId);
        setRevisions(revs || []);
      } finally { setLoadingRevisions(false); }
    }
  }, [revisionsOpen, screenplayId, loadRevision, setRevisions]);

  // rename modal state
  const [renameModal, setRenameModal] = useState<{ open: boolean; revisionId?: string; name: string }>({ open: false, revisionId: undefined, name: '' });
  const [renameColor, setRenameColor] = useState<string | null>(null);
  const [deleteModal, setDeleteModal] = useState<{ open: boolean; revisionId?: string }>({ open: false, revisionId: undefined });
  // lock/unlock UI state
  const [locked, setLocked] = useState<boolean>(true);
  const [lockModalOpen, setLockModalOpen] = useState<boolean>(false);
  const [lockKeyPointsOpen, setLockKeyPointsOpen] = useState<boolean>(false);
  // drives the slide-in transition for the lock/unlock side panel
  const [lockPanelIn, setLockPanelIn] = useState<boolean>(false);
  useEffect(() => {
    if (!lockModalOpen) { setLockPanelIn(false); return; }
    // flip to the docked position on the next frame so the transition runs
    const id = requestAnimationFrame(() => setLockPanelIn(true));
    return () => cancelAnimationFrame(id);
  }, [lockModalOpen]);
  // import preview modal state
  const [importPreviewOpen, setImportPreviewOpen] = useState(false);
  const [importPreviewContent, setImportPreviewContent] = useState<string | null>(null);
  const [importPreviewJson, setImportPreviewJson] = useState<any[] | null>(null);
  const [importRevisionName, setImportRevisionName] = useState<string>('Imported');
  const [importRevisionColor, setImportRevisionColor] = useState<string | null>(null);
  // two-step import: name/color then preview
  const [importNameOpen, setImportNameOpen] = useState(false);
  const [importParsedScenes, setImportParsedScenes] = useState<any[] | null>(null);
  // sync UI state
  const [syncConfirmOpen, setSyncConfirmOpen] = useState(false);
  const [syncNameOpen, setSyncNameOpen] = useState(false);
  const [syncDiffOpen, setSyncDiffOpen] = useState(false);
  const [duplicateScenesOpen, setDuplicateScenesOpen] = useState(false);
  const [duplicateSceneLabels, setDuplicateSceneLabels] = useState<string[]>([]);
  const [previousSyncedContent, setPreviousSyncedContent] = useState<any[] | null>(null);
  // project row content for unsynced detection
  const [projectContentRow, setProjectContentRow] = useState<any[] | null>(null);
  const [unsyncedBannerDismissed, setUnsyncedBannerDismissed] = useState(false);
  // UI: expanded scenes state for diff overlay
  const [expandedScenes, setExpandedScenes] = useState<Record<string, boolean>>({});

  // Prevent body scroll while diff overlay is open
  useEffect(() => {
    if (syncDiffOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => { document.body.style.overflow = prev; };
    }
    return;
  }, [syncDiffOpen]);

  // Load the current screenplay row once so we can compare for unsynced revision detection
  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!screenplayId) return;
      try {
        const sp: any = await getScreenplayById(screenplayId);
        if (!mounted) return;
        setProjectContentRow(sp && sp.content_json ? sp.content_json : null);
      } catch (e) {
        // ignore
      }
    })();
    return () => { mounted = false; };
  }, [screenplayId]);

  // initial load state to show skeleton while content is fetched
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);
  useEffect(() => {
    // we consider initial load complete when either revisions or project row fetched
    if ((revisions !== null) || (projectContentRow !== null)) {
      // small delay to avoid flash
      const t = window.setTimeout(() => setInitialLoadComplete(true), 150);
      return () => clearTimeout(t);
    }
    return;
  }, [revisions, projectContentRow]);

  // Memoized scene lists used in sync diff comparisons
  const prevScenes = useMemo(() => groupScenes(previousSyncedContent), [previousSyncedContent]);
  const newScenes = useMemo(() => groupScenes(importPreviewJson || (editor.children as any[])), [importPreviewJson, editor.children]);

  // Match new scenes to previous scenes by computing LCS over label (preferred) or normalized heading.
  // This produces stable matches so inserted scenes (e.g., 1A between 1 and 2) are left unmatched and marked as new.
  const matchedPrevIndexForNew = useMemo(() => {
    const prev = prevScenes || [];
    const next = newScenes || [];
    const norm = (s: string) => (s || '').replace(/\s+/g, ' ').trim().toLowerCase();

    // Build matching keys: prefer label, otherwise normalized heading, otherwise a unique placeholder
  const prevKeys = prev.map((p: any, i: number) => (p && p.label) ? `L:${p.label}` : (p && p.heading ? `H:${norm(p.heading)}` : `__P${i}`));
  const newKeys = next.map((n: any, i: number) => (n && n.label) ? `L:${n.label}` : (n && n.heading ? `H:${norm(n.heading)}` : `__N${i}`));

    const m = prevKeys.length, n = newKeys.length;
    if (m === 0 || n === 0) return new Array(n).fill(null);

    // LCS DP
    const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
    for (let i = m - 1; i >= 0; i--) {
      for (let j = n - 1; j >= 0; j--) {
        if (prevKeys[i] === newKeys[j]) dp[i][j] = dp[i+1][j+1] + 1;
        else dp[i][j] = Math.max(dp[i+1][j], dp[i][j+1]);
      }
    }

    // Backtrack to get matched pairs
    const pairs: Array<{ prevIndex: number; newIndex: number }> = [];
    let i = 0, j = 0;
    while (i < m && j < n) {
      if (prevKeys[i] === newKeys[j]) { pairs.push({ prevIndex: i, newIndex: j }); i++; j++; }
      else if (dp[i+1][j] >= dp[i][j+1]) i++; else j++;
    }

    // Build map newIndex -> prevIndex
    const map = new Array(n).fill(null as number | null);
    for (const p of pairs) map[p.newIndex] = p.prevIndex;
    return map;
  }, [prevScenes, newScenes]);

  // Helper: group content_json into scenes: [{ key, heading, label, blocks: [] }]
  function groupScenes(content: any[] | null) {
    if (!content || !content.length) return [];
    const scenes: any[] = [];
    let current: any = null;
    for (let i = 0; i < content.length; i++) {
      const n = content[i];
      if (!n) continue;
      if (n.type === 'scene') {
        // start new scene
        current = { key: n.id || `scene-${i}`, heading: (n.children || []).map((c: any) => c.text).join('\n'), label: n.sceneLabel || null, blocks: [n] };
        scenes.push(current);
      } else {
        if (!current) {
          // content before first scene - put in a synthetic scene
          current = { key: `pre-0`, heading: '', label: null, blocks: [n] };
          scenes.push(current);
        } else {
          current.blocks.push(n);
        }
      }
    }
    return scenes;
  }

  // Simple LCS-based word diff: returns array of { text, type: 'equal'|'added'|'removed' }
  function wordDiff(aRaw: string, bRaw: string) {
    const a = (aRaw || '').split(/(\s+)/).filter(Boolean);
    const b = (bRaw || '').split(/(\s+)/).filter(Boolean);
    const m = a.length, n = b.length;
    const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
    for (let i = m - 1; i >= 0; i--) {
      for (let j = n - 1; j >= 0; j--) {
        if (a[i] === b[j]) dp[i][j] = dp[i+1][j+1] + 1;
        else dp[i][j] = Math.max(dp[i+1][j], dp[i][j+1]);
      }
    }
    const resA: any[] = [];
    const resB: any[] = [];
    let i = 0, j = 0;
    while (i < m && j < n) {
      if (a[i] === b[j]) {
        resA.push({ text: a[i], type: 'equal' });
        resB.push({ text: b[j], type: 'equal' });
        i++; j++;
      } else if (dp[i+1][j] >= dp[i][j+1]) {
        resA.push({ text: a[i], type: 'removed' });
        i++;
      } else {
        resB.push({ text: b[j], type: 'added' });
        j++;
      }
    }
    while (i < m) { resA.push({ text: a[i], type: 'removed' }); i++; }
    while (j < n) { resB.push({ text: b[j], type: 'added' }); j++; }
    // Merge runs into strings for rendering
    return { a: resA, b: resB };
  }

  function sceneTextFromBlocks(blocks: any[]) {
    return blocks.map(b => (b.children || []).map((c: any) => c.text).join('\n')).join('\n');
  }

  // Handlers for modal confirm actions
  const confirmRename = useCallback(async () => {
    if (!renameModal.revisionId) return;
    try {
      // pass color if selected
      await renameRevision(renameModal.revisionId, renameModal.name || '', renameColor ?? undefined);
    } catch (e) {
      console.error('Rename failed', e);
    } finally {
      setRenameModal({ open: false, revisionId: undefined, name: '' });
      setRenameColor(null);
      // refresh list
      if (revisionsOpen && screenplayId) {
        setLoadingRevisions(true);
        try {
          const revs: any = await getScreenplayRevisions(screenplayId);
          setRevisions(revs || []);
        } finally { setLoadingRevisions(false); }
      }
    }
  }, [renameModal, revisionsOpen, screenplayId, renameColor]);

  const confirmDelete = useCallback(async () => {
    if (!deleteModal.revisionId) return;
    try {
      await removeRevision(deleteModal.revisionId);
    } catch (e) {
      console.error('Delete revision failed', e);
    } finally {
      setDeleteModal({ open: false, revisionId: undefined });
      if (revisionsOpen && screenplayId) {
        setLoadingRevisions(true);
        try {
          const revs: any = await getScreenplayRevisions(screenplayId);
          setRevisions(revs || []);
          // if we deleted the active revision, clear current and load the newest one if available
          if (deleteModal.revisionId === currentRevisionId) {
            if (revs && revs.length) {
              await loadRevision(revs[0]);
            } else {
              setCurrentRevisionId(null);
              // clear editor content
              while (editor.children.length > 0) {
                Transforms.removeNodes(editor, { at: [0] });
              }
              Transforms.insertNodes(editor, initialValue as any, { at: [0] });
            }
          }
        } finally { setLoadingRevisions(false); }
      }
    }
  }, [deleteModal, revisionsOpen, screenplayId, currentRevisionId, editor, loadRevision]);

  const handleKeyDown = useCallback((event: React.KeyboardEvent) => {
    // If transition dropdown is open, allow arrow/enter/esc keys
    if (transitionDropdownVisible) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === 'Escape') {
        event.preventDefault();
        if (event.key === 'ArrowDown') {
          setTransitionDropdownIndex(i => (i + 1) % transitionFilteredList.length);
          return;
        }
        if (event.key === 'ArrowUp') {
          setTransitionDropdownIndex(i => (i - 1 + transitionFilteredList.length) % transitionFilteredList.length);
          return;
        }
        if (event.key === 'Escape') {
          setTransitionDropdownVisible(false);
          return;
        }
        if (event.key === 'Enter') {
          const selectedTransition = transitionFilteredList[transitionDropdownIndex];
          if (!selectedTransition) return;
          
          // Get current block fresh
          const { selection } = editor;
          if (!selection) return;
          
          const [blockNode, blockPath] = Editor.above(editor, {
            match: n => SlateElement.isElement(n) && Editor.isBlock(editor, n),
          }) || [];
          
          if (blockNode && blockPath && SlateElement.isElement(blockNode) && blockNode.type === 'transition') {
            // Replace the text content of the transition block
            const start = Editor.start(editor, blockPath);
            const end = Editor.end(editor, blockPath);
            Transforms.select(editor, { anchor: start, focus: end });
            Transforms.insertText(editor, selectedTransition);
            
            // Check if there's already a scene block after this transition
            const nextPath = Path.next(blockPath);
            const nextNode = editor.children[nextPath[0]] as any;
            const hasSceneAfter = nextNode && SlateElement.isElement(nextNode) && nextNode.type === 'scene';
            
            if (hasSceneAfter) {
              // Just focus the existing scene block
              const sceneStart = Editor.start(editor, nextPath);
              Transforms.select(editor, { anchor: sceneStart, focus: sceneStart });
              ReactEditor.focus(editor);
            } else {
              // Insert a new scene block after the transition
              const newScene: CustomElement = { type: 'scene', id: uuidv4(), children: [{ text: '' }] };
              Transforms.insertNodes(editor, newScene, { at: nextPath });
              
              // Focus the new scene block
              const sceneStart = Editor.start(editor, nextPath);
              Transforms.select(editor, { anchor: sceneStart, focus: sceneStart });
              ReactEditor.focus(editor);
            }
          }
          
          setTransitionDropdownVisible(false);
          setTransitionInputText('');
          setCurrentTransitionBlockPath(null);
          return;
        }
      }
    }

    // If character dropdown is open, allow arrow/tab/enter/esc keys
    if (characterDropdownVisible && characterFilteredList.length > 0) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Tab' || event.key === 'Enter' || event.key === 'Escape') {
        event.preventDefault();
        if (event.key === 'ArrowDown') {
          setCharacterDropdownIndex(i => (i + 1) % characterFilteredList.length);
          return;
        }
        if (event.key === 'ArrowUp') {
          setCharacterDropdownIndex(i => (i - 1 + characterFilteredList.length) % characterFilteredList.length);
          return;
        }
        if (event.key === 'Escape') {
          setCharacterDropdownVisible(false);
          return;
        }
        if (event.key === 'Tab' || event.key === 'Enter') {
          const selectedCharacter = characterFilteredList[characterDropdownIndex];
          if (!selectedCharacter) return;
          
          // Get current block fresh
          const { selection } = editor;
          if (!selection) return;
          
          const [blockNode, blockPath] = Editor.above(editor, {
            match: n => SlateElement.isElement(n) && Editor.isBlock(editor, n),
          }) || [];
          
          if (blockNode && blockPath && SlateElement.isElement(blockNode) && blockNode.type === 'character') {
            // Replace the text content of the character block
            const start = Editor.start(editor, blockPath);
            const end = Editor.end(editor, blockPath);
            Transforms.select(editor, { anchor: start, focus: end });
            Transforms.insertText(editor, selectedCharacter);
            
            // Move cursor to end
            const newEnd = Editor.end(editor, blockPath);
            Transforms.select(editor, { anchor: newEnd, focus: newEnd });
            ReactEditor.focus(editor);
          }
          
          setCharacterDropdownVisible(false);
          return;
        }
      }
    }

    // If block dropdown is open, allow quick key selection (S/A/C/P/D/T/G)
    if (blockDropdownVisible) {
      const key = event.key.toLowerCase();
      const map: Record<string, BlockType> = {
        s: 'scene',
        a: 'action',
        c: 'character',
        p: 'parenthetical',
        d: 'dialogue',
        t: 'transition',
        g: 'general',
      };
      // Arrow navigation and enter/escape handling
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === 'Escape') {
        event.preventDefault();
        if (event.key === 'ArrowDown') {
          setBlockDropdownIndex(i => (i + 1) % BLOCK_TYPES.length);
          return;
        }
        if (event.key === 'ArrowUp') {
          setBlockDropdownIndex(i => (i - 1 + BLOCK_TYPES.length) % BLOCK_TYPES.length);
          return;
        }
        if (event.key === 'Escape') {
          setBlockDropdownVisible(false);
          return;
        }
        if (event.key === 'Enter') {
          const t = BLOCK_TYPES[blockDropdownIndex].key;
          // Apply selection similar to mouse
          const { selection } = editor;
          if (selection) {
            const [node, path] = Editor.above(editor, { match: n => SlateElement.isElement(n) && Editor.isBlock(editor, n) }) || [];
            if (node && path && SlateElement.isElement(node)) {
              Transforms.setNodes(editor, { type: t }, { at: path });
              const start = Editor.start(editor, path);
              Transforms.select(editor, { anchor: start, focus: start });
              ReactEditor.focus(editor);
            } else {
              const newNode: CustomElement = { type: t, id: uuidv4(), children: [{ text: '' }] };
              Transforms.insertNodes(editor, newNode);
              const newPath = [editor.children.length - 1];
              const start = Editor.start(editor, newPath);
              Transforms.select(editor, { anchor: start, focus: start });
              ReactEditor.focus(editor);
            }
          }
          setBlockDropdownVisible(false);
          return;
        }
      }

      if (key in map) {
        event.preventDefault();
        const t = map[key];
        // Convert current empty block to selected type and focus
        const { selection } = editor;
        if (selection) {
          const [node, path] = Editor.above(editor, { match: n => SlateElement.isElement(n) && Editor.isBlock(editor, n) }) || [];
          if (node && path && SlateElement.isElement(node)) {
            Transforms.setNodes(editor, { type: t }, { at: path });
            const start = Editor.start(editor, path);
            Transforms.select(editor, { anchor: start, focus: start });
            ReactEditor.focus(editor);
          } else {
            const newNode: CustomElement = { type: t, id: uuidv4(), children: [{ text: '' }] };
            Transforms.insertNodes(editor, newNode);
            const newPath = [editor.children.length - 1];
            const start = Editor.start(editor, newPath);
            Transforms.select(editor, { anchor: start, focus: start });
            ReactEditor.focus(editor);
          }
        }
        setBlockDropdownVisible(false);
        return;
      }
    }

    // Handle Alt+[S/A/C/P/D/T/G] shortcuts for block type changes (when dropdown is NOT visible)
    if (!blockDropdownVisible && event.altKey && !event.ctrlKey && !event.metaKey && event.key.length === 1) {
      const key = event.key.toLowerCase();
      const map: Record<string, BlockType> = {
        s: 'scene',
        a: 'action',
        c: 'character',
        p: 'parenthetical',
        d: 'dialogue',
        t: 'transition',
        g: 'general',
      };

      if (key in map) {
        event.preventDefault();
        const newType = map[key];
        const { selection } = editor;
        if (selection) {
          const [node, path] = Editor.above(editor, { match: n => SlateElement.isElement(n) && Editor.isBlock(editor, n) }) || [];
          if (node && path && SlateElement.isElement(node)) {
            Transforms.setNodes(editor, { type: newType }, { at: path });
            const start = Editor.start(editor, path);
            Transforms.select(editor, { anchor: start, focus: start });
            ReactEditor.focus(editor);
          }
        }
        return;
      }
    }

    // Handle Ctrl+Alt+[1-7] shortcuts
    if (event.ctrlKey && event.altKey) {
      const blockTypes: BlockType[] = ['scene', 'action', 'character', 'parenthetical', 'dialogue', 'transition', 'general'];
      const key = event.key;
      const index = parseInt(key) - 1;

      if (!isNaN(index) && index >= 0 && index < blockTypes.length) {
        event.preventDefault();
        const newType = blockTypes[index];
        editor.setNodes({ type: newType }, {
          match: n => SlateElement.isElement(n) && Editor.isBlock(editor, n),
        });
      }
    }

    // StudioBinder-style Tab / Shift+Tab: cycle the current block's element type.
    // (Dropdown-specific Tab handling above already returned, so this only runs
    // for plain editing with no suggestion popup open.)
    if (
      event.key === 'Tab' &&
      !event.altKey && !event.ctrlKey && !event.metaKey &&
      !blockDropdownVisible && !characterDropdownVisible && !transitionDropdownVisible &&
      !dropdownVisible && !timeDropdownVisible && !charExtDropdownVisible
    ) {
      event.preventDefault();
      const cycle: BlockType[] = ['scene', 'action', 'character', 'dialogue', 'parenthetical', 'transition'];
      const { selection } = editor;
      if (selection) {
        const [node, path] = Editor.above(editor, {
          match: n => SlateElement.isElement(n) && Editor.isBlock(editor, n),
        }) || [];
        if (node && path && SlateElement.isElement(node)) {
          const curIdx = cycle.indexOf((node as any).type as BlockType);
          const dir = event.shiftKey ? -1 : 1;
          const base = curIdx === -1 ? 0 : curIdx;
          const nextType = cycle[(base + dir + cycle.length) % cycle.length];
          Transforms.setNodes(editor, { type: nextType }, { at: path });
          setActiveBlockType(nextType);
          const start = Editor.start(editor, path);
          Transforms.select(editor, { anchor: start, focus: start });
          ReactEditor.focus(editor);
        }
      }
      return;
    }

    // Handle Enter for logical block flow and empty block dropdown
    if (event.key === 'Enter') {
      const { selection } = editor;
      if (selection && Range.isCollapsed(selection)) {
        const [blockNode, blockPath] = Editor.above(editor, {
          match: n => SlateElement.isElement(n) && Editor.isBlock(editor, n),
        }) || [];
        if (blockNode && blockPath && SlateElement.isElement(blockNode)) {
          // If block is empty, show appropriate dropdown
          const isEmpty = Editor.isEmpty(editor, blockNode);
          if (isEmpty) {
            // Show transition dropdown for transition blocks
            if (blockNode.type === 'transition') {
              event.preventDefault();
              setTimeout(() => {
                try {
                  const domRange = ReactEditor.toDOMRange(editor, selection);
                  const rect = domRange.getBoundingClientRect();
                  setTransitionDropdownPos({ top: rect.bottom + 4, left: rect.left });
                  setTransitionDropdownIndex(0);
                  setTransitionDropdownVisible(true);
                } catch (e) {
                  // ignore
                }
              }, 0);
              return;
            }
            // Show block type dropdown for other empty blocks
            event.preventDefault();
            // position dropdown at cursor
            setTimeout(() => {
              try {
                const domRange = ReactEditor.toDOMRange(editor, selection);
                const rect = domRange.getBoundingClientRect();
                setBlockDropdownPos({ top: rect.bottom + 4, left: rect.left });
                setBlockDropdownIndex(0);
                setBlockDropdownVisible(true);
              } catch (e) {
                // ignore
              }
            }, 0);
            return;
          }
          // Industry "next element" flow on Enter:
          //   scene → action, character → dialogue, parenthetical → dialogue,
          //   dialogue → action, transition → scene (start a new scene).
          let newBlock: CustomElement | null = null;
          if (blockNode.type === 'scene') {
            newBlock = { type: 'action', id: uuidv4(), children: [{ text: '' }] };
          } else if (blockNode.type === 'character') {
            newBlock = { type: 'dialogue', id: uuidv4(), children: [{ text: '' }] };
          } else if (blockNode.type === 'dialogue') {
            newBlock = { type: 'action', id: uuidv4(), children: [{ text: '' }] };
          } else if (blockNode.type === 'parenthetical') {
            newBlock = { type: 'dialogue', id: uuidv4(), children: [{ text: '' }] };
          } else if (blockNode.type === 'transition') {
            newBlock = { type: 'scene', id: uuidv4(), children: [{ text: '' }] };
          }
          if (newBlock) {
            event.preventDefault();
            Transforms.insertNodes(editor, newBlock, { at: Path.next(blockPath) });
            // Select the start of the newly inserted node and focus
            const newPath = Path.next(blockPath);
            const point = Editor.start(editor, newPath);
            Transforms.select(editor, { anchor: point, focus: point });
            ReactEditor.focus(editor);
          }
        }
      }
    }
  }, [editor, blockDropdownVisible, blockDropdownIndex, transitionDropdownVisible, transitionFilteredList, transitionDropdownIndex, currentTransitionBlockPath, characterDropdownVisible, characterFilteredList, characterDropdownIndex, dropdownVisible, timeDropdownVisible, charExtDropdownVisible]);

  const handleBlockTypeChange = useCallback((type: BlockType) => {
    setActiveBlockType(type);
    const { selection } = editor;
    // If there's a selection and a block, convert it
    if (selection) {
      const [node, path] = Editor.above(editor, {
        match: n => SlateElement.isElement(n) && Editor.isBlock(editor, n),
      }) || [];
      if (node && path) {
        editor.setNodes({ type }, { match: n => SlateElement.isElement(n) && Editor.isBlock(editor, n) });
        // focus at start of the converted node
        if (SlateElement.isElement(node)) {
          const start = Editor.start(editor, path);
          Transforms.select(editor, { anchor: start, focus: start });
          ReactEditor.focus(editor);
        }
        return;
      }
    }

    // No current block: insert a new one at the end and focus it
    const newNode: CustomElement = { type, id: uuidv4(), children: [{ text: '' }] };
    Transforms.insertNodes(editor, newNode);
    // select the start of the new node
    const newPath = [editor.children.length - 1];
    const start = Editor.start(editor, newPath);
    Transforms.select(editor, { anchor: start, focus: start });
    ReactEditor.focus(editor);
  }, [editor]);

  const handleSave = useCallback(async () => {
    if (!screenplayId) throw new Error('No screenplay id');
    setIsSaving(true);
    setToast(null);
    try {
      // use the current editor children as the structured content
      const content_json = editor.children as Descendant[];
      let res: any = null;
      
      // If no revision exists, create an initial one
      if (!currentRevisionId) {
        try {
          // No hardcoded "Initial" note - an empty note lets the header and
          // the revisions list both fall back to the screenplay name.
          const newRevision = await createRevision(screenplayId, '', content_json, '');
          setCurrentRevisionId(newRevision.id);
          // Reload revisions to reflect the new one
          const revs: any = await getScreenplayRevisions(screenplayId);
          setRevisions(revs || []);
          res = newRevision;
          setToast({ type: 'success', message: 'Screenplay saved' });
        } catch (e) {
          console.error('Failed to create initial revision', e);
          setToast({ type: 'error', message: 'Failed to create initial revision' });
          throw e;
        }
      } else {
        // Save into the currently opened revision
        res = await updateRevision(currentRevisionId, '', content_json);
        setToast({ type: 'success', message: 'Screenplay saved' });
      }
      
      // mark saved time and snapshot for autosave gating
      try { setLastSavedAt(Date.now()); lastSavedContentRef.current = JSON.stringify(content_json); } catch (e) { /* ignore */ }
      return res;
    } catch (e) {
      console.error('Save failed', e);
      setToast({ type: 'error', message: 'Save failed' });
      throw e;
    } finally {
      setIsSaving(false);
      setTimeout(() => setToast(null), 2500);
    }
  }, [screenplayId, editor, currentRevisionId, updateRevision, createRevision]);

  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Autosave settings modal state
  const [autosaveSettingsOpen, setAutosaveSettingsOpen] = useState(false);
  const [autosaveEnabled, setAutosaveEnabled] = useState(true);
  const [autosaveDelayMs, setAutosaveDelayMs] = useState(10000);
  const [autosaveTempMode, setAutosaveTempMode] = useState<'10' | '20' | '30' | 'manual'>('10');

  // when opening the modal, initialize temp mode to current setting
  useEffect(() => {
    if (autosaveSettingsOpen) {
      if (!autosaveEnabled) {
        setAutosaveTempMode('manual');
      } else if (autosaveDelayMs === 10000) {
        setAutosaveTempMode('10');
      } else if (autosaveDelayMs === 20000) {
        setAutosaveTempMode('20');
      } else if (autosaveDelayMs === 30000) {
        setAutosaveTempMode('30');
      } else {
        setAutosaveTempMode('10');
      }
    }
  }, [autosaveSettingsOpen]);

  // initialize rename modal color when opening
  useEffect(() => {
    if (renameModal.open && renameModal.revisionId && revisions) {
      const rev = (revisions || []).find((r: any) => r.id === renameModal.revisionId);
      if (rev && rev.color) setRenameColor(rev.color);
      else setRenameColor(null);
    }
  }, [renameModal, revisions]);

  // Handler: renumber scenes sequentially (1,2,3...) and persist
  const renumberScenes = useCallback(() => {
    const nodes = editor.children as any[];
    let sceneCounter = 0;
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (SlateElement.isElement(n) && n.type === 'scene') {
        sceneCounter += 1;
        const path = ReactEditor.findPath(editor, n);
        Transforms.setNodes(editor, { sceneLabel: `${sceneCounter}` } as any, { at: path });
      }
    }
  }, [editor]);

  // renumber confirmation modal
  const [renumberModalOpen, setRenumberModalOpen] = useState(false);
  const confirmRenumber = useCallback(() => {
    try {
      renumberScenes();
      setToast({ type: 'success', message: 'Scenes renumbered' });
      setTimeout(() => setToast(null), 2000);
    } catch (e) {
      console.error('Renumber failed', e);
      setToast({ type: 'error', message: 'Renumber failed' });
      setTimeout(() => setToast(null), 2500);
    } finally {
      setRenumberModalOpen(false);
    }
  }, [renumberScenes]);

  // Handler: import screenplay from a text file, parse, create a new revision and refresh revisions list
  const importScreenplay = useCallback(async () => {
    // create a hidden file input
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.fountain,.txt,.fdx,.html,.json';
    input.onchange = async (e: any) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      setToast(null);
      try {
        const text = await file.text();

        // Try server-side lightweight parse (returns scenes)
        let scenes: any = null;
        try {
          scenes = await parseFountain(text as string);
        } catch (err) {
          // parse failed on server - fall back to raw text
          scenes = null;
        }

        // Build a flat content string
        const fullContent = scenes && Array.isArray(scenes) && scenes.length
          ? (scenes as any[]).map((s: any) => (s.heading || '') + '\n' + ((s.lines || []).join('\n'))).join('\n\n')
          : text;

  // Build content_json using same heuristics as server-side builder
        const buildContentJsonFromText = (raw: string) => {
          const lines = (raw || '').replace(/\r/g, '').split('\n');
          const headingRe = /^\s*(INT\/EXT|EXT\/INT|INT|EXT)\.?\b/i;

          const isAllCaps = (s: string) => {
            const t = s.trim();
            if (!t) return false;
            return /[A-Z0-9 \-\.\'\"]+/.test(t) && !/[a-z]/.test(t);
          };

          const isTransition = (s: string) => {
            const t = s.trim().toUpperCase();
            return t.endsWith('TO:') || t.startsWith('CUT TO') || t.startsWith('FADE OUT') || t.startsWith('FADE IN') || /TO:$/.test(t);
          };

          const blocks: any[] = [];
          let lastBlockType: string | null = null;

          for (let i = 0; i < lines.length; i++) {
            const rawLine = lines[i];
            const line = rawLine.replace(/\t/g, '    ');
            if (!line.trim()) { lastBlockType = null; continue; }

            if (headingRe.test(line)) {
              const headingText = line.trim();
              blocks.push({ type: 'scene', id: uuidv4(), children: [{ text: headingText }] });
              lastBlockType = 'scene';
              continue;
            }

            const trimmed = line.trim();

            if (trimmed.startsWith('(') && trimmed.endsWith(')')) {
              const inner = trimmed.slice(1, -1).trim();
              blocks.push({ type: 'parenthetical', id: uuidv4(), children: [{ text: inner }] });
              lastBlockType = 'parenthetical';
              continue;
            }

            if (isTransition(trimmed)) {
              blocks.push({ type: 'transition', id: uuidv4(), children: [{ text: trimmed }] });
              lastBlockType = 'transition';
              continue;
            }

            if (isAllCaps(trimmed) && trimmed.length <= 60) {
              blocks.push({ type: 'character', id: uuidv4(), children: [{ text: trimmed }] });
              lastBlockType = 'character';
              continue;
            }

            if (lastBlockType === 'character' || lastBlockType === 'parenthetical') {
              blocks.push({ type: 'dialogue', id: uuidv4(), children: [{ text: trimmed }] });
              lastBlockType = 'dialogue';
              continue;
            }

            blocks.push({ type: 'action', id: uuidv4(), children: [{ text: trimmed }] });
            lastBlockType = 'action';
          }

          // If there are no scene headings, compress consecutive actions into general paragraphs
          if (!blocks.some(b => b.type === 'scene')) {
            const paras: any[] = [];
            let buf: string[] = [];
            for (const b of blocks) {
              if (b.type === 'action') {
                buf.push(b.children[0].text);
              } else {
                if (buf.length) { paras.push({ type: 'general', id: uuidv4(), children: [{ text: buf.join('\n') }] }); buf = []; }
                paras.push(b);
              }
            }
            if (buf.length) paras.push({ type: 'general', id: uuidv4(), children: [{ text: buf.join('\n') }] });
            return paras;
          }

          return blocks;
        };

        let content_json = buildContentJsonFromText(fullContent);

        // Assign sequential scene labels (1,2,3...) and sceneIndex to scene blocks so imported files
        // have consistent scene numbers the same way renumbering does in-editor.
        try {
          let sceneCounter = 0;
          for (let i = 0; i < content_json.length; i++) {
            const n = content_json[i];
            if (n && n.type === 'scene') {
              sceneCounter += 1;
              n.sceneLabel = String(sceneCounter);
              n.sceneIndex = sceneCounter;
            }
          }
        } catch (e) {
          // non-fatal: if labeling fails, continue without labels
          console.error('Failed to assign scene labels during import', e);
        }

        // store parsed scenes (if parseFountain produced them) for richer preview
        setImportParsedScenes(scenes && Array.isArray(scenes) && scenes.length ? scenes : null);

        // prefill revision name from filename (without extension)
        let baseName = file.name || 'Imported';
        const dot = baseName.lastIndexOf('.');
        if (dot > 0) baseName = baseName.slice(0, dot);

        setImportPreviewContent(fullContent);
        setImportPreviewJson(content_json);
        setImportRevisionName(baseName || 'Imported');
        setImportRevisionColor(null);

        // open first step: name/color modal
        setImportNameOpen(true);
      } catch (e) {
        console.error('Import failed', e);
        setToast({ type: 'error', message: 'Import failed' });
        setTimeout(() => setToast(null), 2600);
      }
    };
    input.click();
  }, [editor, screenplayId, revisionsOpen]);

  // confirm import: create revision and optionally load it
  const confirmImportAsRevision = useCallback(async () => {
    if (!importPreviewContent || !screenplayId) return;
    setImportPreviewOpen(false);
    setIsSaving(true);
    try {
      const resp: any = await createRevision(screenplayId, importPreviewContent, importPreviewJson || [], importRevisionName || 'Imported');
      // if user picked a color, update the revision's color via renameRevision
      if (resp && resp.id && importRevisionColor) {
        try { await renameRevision(resp.id, importRevisionName || 'Imported', importRevisionColor); } catch (e) { /* non-fatal */ }
      }

      // refresh revisions and load the newly created revision into editor
      if (screenplayId) {
        setLoadingRevisions(true);
        try {
          const revs: any = await getScreenplayRevisions(screenplayId);
          setRevisions(revs || []);
          // find created revision in list (by id) and load it
          if (resp && resp.id) {
            const created = (revs || []).find((r: any) => r.id === resp.id);
            if (created) {
              await loadRevision(created);
            }
          }
        } catch (e) {
          console.error('Failed to refresh/load revision after import', e);
        } finally {
          setLoadingRevisions(false);
        }
      }

      setToast({ type: 'success', message: 'Imported and created new revision' });
      setTimeout(() => setToast(null), 2600);
    } catch (e) {
      console.error('Create revision failed', e);
      setToast({ type: 'error', message: 'Failed to create revision' });
      setTimeout(() => setToast(null), 2600);
    } finally {
      setIsSaving(false);
      setImportPreviewContent(null);
      setImportPreviewJson(null);
    }
  }, [importPreviewContent, importPreviewJson, importRevisionName, importRevisionColor, screenplayId, loadRevision]);

  // Start sync flow: show confirmation dialog first
  const beginSync = useCallback(async () => {
    if (!currentRevisionId || !screenplayId) {
      setToast({ type: 'error', message: 'Open a revision before syncing the project' });
      setTimeout(() => setToast(null), 2600);
      return;
    }
    
    // Check for duplicate scene numbers
    const sceneLabels: string[] = [];
    for (const node of editor.children) {
      if (SlateElement.isElement(node) && node.type === 'scene') {
        const label = (node as any).sceneLabel || '';
        if (label) {
          sceneLabels.push(label);
        }
      }
    }
    
    // Find duplicates
    const labelCounts = new Map<string, number>();
    for (const label of sceneLabels) {
      labelCounts.set(label, (labelCounts.get(label) || 0) + 1);
    }
    const duplicates = Array.from(labelCounts.entries())
      .filter(([_, count]) => count > 1)
      .map(([label]) => label)
      .sort((a, b) => {
        // Sort numerically, then alphabetically for letter suffixes
        const numA = parseInt(a.match(/^\d+/)?.[0] || '0');
        const numB = parseInt(b.match(/^\d+/)?.[0] || '0');
        if (numA !== numB) return numA - numB;
        return a.localeCompare(b);
      });
    
    if (duplicates.length > 0) {
      setDuplicateSceneLabels(duplicates);
      setDuplicateScenesOpen(true);
      return;
    }
    
    // Load screenplay content for diff comparison
    setIsSaving(true);
    try {
      const sp: any = await getScreenplayById(screenplayId);
      setPreviousSyncedContent(sp && sp.content_json ? sp.content_json : null);
    } catch (e) {
      setPreviousSyncedContent(null);
    } finally {
      setIsSaving(false);
    }
    
    setSyncConfirmOpen(true);
  }, [currentRevisionId, screenplayId, editor.children]);

  // when user confirms initial sync, show name/color modal
  const openSyncNameModal = useCallback(() => {
    setSyncConfirmOpen(false);
    setSyncNameOpen(true);
  }, []);

  // when user provides name/color and clicks continue, create revision and show diff
  const handleSyncNameConfirm = useCallback(async (name: string, color: string | null) => {
    if (!currentRevisionId || !screenplayId) {
      setToast({ type: 'error', message: 'Open a revision before syncing the project' });
      setTimeout(() => setToast(null), 2600);
      return;
    }
    
    setSyncNameOpen(false);
    setIsSaving(true);
    
    try {
      // First, save the current revision with latest content
      const newContent = editor.children as any[];
      await updateRevision(currentRevisionId, '', newContent);
      
      // Create a new revision with content (note is set via renameRevision)
      const createdRev: any = await createRevision(screenplayId, '', newContent);
      if (!createdRev || !createdRev.id) {
        throw new Error('Failed to create revision');
      }
      
      // Set the name and color via renameRevision
      try {
        await renameRevision(createdRev.id, name || 'Sync Revision', color ?? undefined);
      } catch (e) {
        // non-fatal, revision is created
      }
      
      // Load the new revision
      const revRows: any = await getScreenplayRevisions(screenplayId);
      setRevisions(revRows || []);
      const newRev = (revRows || []).find((r: any) => r.id === createdRev.id);
      if (newRev) {
        await loadRevision(newRev);
      }
      
      // Set content for diff and open diff overlay
      setImportPreviewJson(newContent);
      setSyncDiffOpen(true);
    } catch (e) {
      console.error('Failed to create revision for sync', e);
      setToast({ type: 'error', message: 'Failed to create revision for sync' });
      setTimeout(() => setToast(null), 2600);
    } finally {
      setIsSaving(false);
    }
  }, [currentRevisionId, screenplayId, editor, loadRevision, createRevision, updateRevision]);

  // finalize sync: persist screenplay (saveScreenplay) with new content_json and close overlays
  const finalizeSync = useCallback(async () => {
    if (!screenplayId) return;
    // require an open revision to persist into before syncing the project
    if (!currentRevisionId) {
      setToast({ type: 'error', message: 'Open a revision before syncing the project' });
      setTimeout(() => setToast(null), 2600);
      return;
    }
    setIsSaving(true);
    setToast(null);
    try {
      const newContent = importPreviewJson || (editor.children as any[]);
      // Persist current revision first so the project syncs to the saved revision snapshot
      try {
        await updateRevision(currentRevisionId, '', newContent);
        // update last saved snapshot for autosave gating
        try { setLastSavedAt(Date.now()); lastSavedContentRef.current = JSON.stringify(newContent); } catch (e) { /* ignore */ }
      } catch (e) {
        console.error('Failed to save revision before sync', e);
        setToast({ type: 'error', message: 'Failed to save revision before sync' });
        setTimeout(() => setToast(null), 2600);
        return;
      }

      await saveScreenplay({ id: screenplayId, content_json: newContent });
      setSyncDiffOpen(false);
  // mark banner dismissed and update project snapshot so banner disappears
  setUnsyncedBannerDismissed(true);
  setProjectContentRow(newContent);
      setToast({ type: 'success', message: 'Script synced to project' });
      setTimeout(() => setToast(null), 2600);
    } catch (e) {
      console.error('Sync failed', e);
      setToast({ type: 'error', message: 'Sync failed' });
      setTimeout(() => setToast(null), 2600);
    } finally {
      setIsSaving(false);
    }
  }, [screenplayId, importPreviewJson, editor, currentRevisionId, updateRevision]);

  // Update active block type based on selection
  const handleSelectionChange = useCallback(() => {
    const { selection } = editor;
    let foundScene = false;
    if (selection) {
      const [node, path] = Editor.above(editor, {
        match: n => SlateElement.isElement(n) && Editor.isBlock(editor, n),
      }) || [];
      if (SlateElement.isElement(node)) {
        setActiveBlockType(node.type as BlockType);
        // Show dropdown if scene block, empty, and selection is collapsed
        if (node.type === 'scene' && Editor.isEmpty(editor, node) && selection && Range.isCollapsed(selection)) {
          foundScene = true;
          // Find DOM position for dropdown
          setTimeout(() => {
            try {
              const domRange = ReactEditor.toDOMRange(editor, selection);
              const rect = domRange.getBoundingClientRect();
              setDropdownPos({ top: rect.bottom + 4, left: rect.left });
              setDropdownVisible(true);
            } catch (e) {
              // ignore: node might not be in DOM yet or selection is stale
            }
          }, 0);
        }
      }
    }
    if (!foundScene) setDropdownVisible(false);
  }, [editor]);

  // Insert heading at cursor, then show time of day dropdown.
  // Format: `INT. | ` - the pipe is the canonical separator between the
  // heading type and the time-of-day per the new scene-line spec
  // (`1  INT. | DAY  - Scene Name`).
  const handleDropdownSelect = (heading: string) => {
    editor.insertText(heading + ' | ');
    setDropdownVisible(false);
    // Show time of day dropdown with full list after a brief delay to allow cursor position update
    setTimeFilteredList(TIME_OF_DAY);
    setTimeout(() => {
      const { selection } = editor;
      if (selection) {
        try {
          const domRange = ReactEditor.toDOMRange(editor, selection);
          const rect = domRange.getBoundingClientRect();
          setTimeDropdownPos({ top: rect.bottom + 4, left: rect.left });
          setTimeDropdownVisible(true);
        } catch (e) {
          // ignore
        }
      }
    }, 10);
  };

  // Insert time of day at cursor.
  // Format: after `INT. | ` we insert `DAY  - ` so the resulting heading
  // reads `INT. | DAY  - <Scene Name>`. The trailing `  - ` puts the
  // cursor right where the user starts typing the scene name.
  const handleTimeOfDaySelect = (time: string) => {
    const { selection } = editor;
    if (selection) {
      // Get current block to find how much text to replace
      const [blockNode] = Editor.above(editor, {
        match: n => SlateElement.isElement(n) && Editor.isBlock(editor, n),
      }) || [];

      if (blockNode && SlateElement.isElement(blockNode) && blockNode.type === 'scene') {
        const blockText = blockNode.children?.map((c: any) => c.text).join('') || '';
        // Match a partial typed after the pipe separator. We also accept
        // a dash for backward compatibility with old `INT. - DAY` rows.
        const sepMatch = blockText.match(/[-|]\s+(\w*)$/);
        if (sepMatch && sepMatch[1]) {
          // Delete the partial text and insert the full time + scene-name separator
          for (let i = 0; i < sepMatch[1].length; i++) {
            editor.deleteBackward('character');
          }
          editor.insertText(time + ' - ');
        } else {
          // No partial text - the pipe should already be there from
          // handleDropdownSelect. Just append the time + scene-name separator.
          editor.insertText(time + ' - ');
        }
      } else {
        editor.insertText(time + ' - ');
      }
    } else {
      editor.insertText(time + ' - ');
    }
    setTimeDropdownVisible(false);
    ReactEditor.focus(editor);
  };

  // Insert character extension at cursor (V.O., O.S., etc.)
  const handleCharExtSelect = (ext: string) => {
    editor.insertText(ext);
    setCharExtDropdownVisible(false);
    ReactEditor.focus(editor);
  };

  // Jump to a scene by its ID - scroll the scene element into view
  const handleJumpToScene = useCallback((sceneId: string) => {
    // Find the scene node in the editor
    const nodes = editor.children as any[];
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      if (SlateElement.isElement(node) && node.type === 'scene' && node.id === sceneId) {
        try {
          // Get the DOM node for this path
          const domNode = ReactEditor.toDOMNode(editor, node);
          if (domNode) {
            domNode.scrollIntoView({ behavior: 'smooth', block: 'center' });
            // Also select the end of the scene block
            const path = [i];
            const end = Editor.end(editor, path);
            Transforms.select(editor, { anchor: end, focus: end });
            ReactEditor.focus(editor);
          }
        } catch (e) {
          // Fallback: just select the node at the end
          const path = [i];
          const end = Editor.end(editor, path);
          Transforms.select(editor, { anchor: end, focus: end });
          ReactEditor.focus(editor);
        }
        break;
      }
    }
  }, [editor]);

  // Update scene list when editor content changes
  const updateSceneList = useCallback(() => {
    const nodes = editor.children as any[];
    const nodeText = (n: any) =>
      SlateElement.isElement(n) && Array.isArray(n.children)
        ? n.children.map((c: any) => (c && typeof c.text === 'string' ? c.text : '')).join('').trim()
        : '';
    const scenes: { id: string; label: string; index: number; title: string; preview: string[] }[] = [];
    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      if (SlateElement.isElement(node) && node.type === 'scene') {
        const label = node.sceneLabel || String(scenes.length + 1);
        const heading = nodeText(node);
        // Collect a short preview from the blocks that follow, up to the next scene
        const preview: string[] = [];
        for (let j = i + 1; j < nodes.length && preview.length < 3; j++) {
          const next = nodes[j];
          if (SlateElement.isElement(next) && next.type === 'scene') break;
          const t = nodeText(next);
          if (t) preview.push(t.length > 80 ? t.slice(0, 80).trimEnd() + '…' : t);
        }
        scenes.push({
          id: node.id,
          label,
          index: i,
          title: heading || `Scene ${label}`,
          preview,
        });
      }
    }
    setSceneList(scenes);
  }, [editor]);

  return (
    <>
    {/* compute unsynced banner element and pass into EditorShell as topBanner */}
    {/** build banner element */}
    {/** (we pass it below as topBanner) */}
    {null}

    <EditorShell
      topBanner={(!unsyncedBannerDismissed && currentRevisionId && projectContentRow) ? (() => {
        const currentRev = (revisions || []).find((r: any) => r.id === currentRevisionId);
        const currentContent = currentRev && currentRev.content_json ? currentRev.content_json : (editor.children as any[]);
        const revJsonStr = JSON.stringify(currentContent || []);
        const projectJsonStr = JSON.stringify(projectContentRow || []);
        if (revJsonStr !== projectJsonStr) {
          // last-modified timestamp for the message, e.g. "Jun 16 @ 5:33pm"
          const tsSource = currentRev?.updated_at ?? lastEditAt;
          let tsText = '';
          if (tsSource) {
            const d = new Date(tsSource as any);
            if (!isNaN(d.getTime())) {
              const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
              let h = d.getHours();
              const ampm = h >= 12 ? 'pm' : 'am';
              h = h % 12 || 12;
              const mm = String(d.getMinutes()).padStart(2, '0');
              tsText = `${months[d.getMonth()]} ${d.getDate()} @ ${h}:${mm}${ampm}`;
            }
          }
          return (
            <div className="w-full max-w-[860px] mx-auto flex items-center gap-3 rounded-lg border border-amber-200/70 bg-[#FBF6E6] px-4 py-3 shadow-sm">
              <span className="shrink-0 w-6 h-6 rounded-full bg-amber-100 border border-amber-200/80 flex items-center justify-center text-amber-700">
                <Info className="w-3.5 h-3.5" strokeWidth={2.25} />
              </span>
              <p className="flex-1 text-sm leading-snug text-amber-800">
                <span className="font-bold text-amber-900">Unsynced Changes:</span>{' '}
                {tsText
                  ? <>This screenplay was last modified on {tsText}, but has not been synced to the project yet.</>
                  : <>This screenplay has not been synced to the project yet.</>}
              </p>
              <button
                type="button"
                onClick={() => setUnsyncedBannerDismissed(true)}
                aria-label="Dismiss"
                className="shrink-0 p-1 rounded text-amber-700/50 hover:text-amber-900 hover:bg-amber-100/60 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        }
        return null;
      })() : undefined}
      activeBlockType={activeBlockType}
      onBlockTypeChange={handleBlockTypeChange}
      screenName={screenName}
      onSave={handleSave}
      isSaving={isSaving}
      lastSavedAt={lastSavedAt}
      onToggleRevisions={toggleRevisions}
      revisionsOpen={revisionsOpen}
      revisions={revisions}
      loadingRevisions={loadingRevisions}
      onLoadRevision={loadRevision}
      currentRevisionId={currentRevisionId}
      onRequestDownload={async (opts) => {
        try {
          const nodes = editor.children as any[];
          const finalHtml = buildExportHtml(nodes, opts || {}, screenName);
          openAndPrintHtml(finalHtml);
        } catch (e) {
          console.error('Download failed', e);
        }
      }}
      onRenumber={() => setRenumberModalOpen(true)}
      onAutosaveSettings={() => setAutosaveSettingsOpen(true)}
      onImportScreenplay={() => importScreenplay()}
      onRevisionAction={handleRevisionAction}
      locked={locked}
      onToggleLock={() => setLockModalOpen(true)}
      onSync={() => beginSync()}
      syncNameOpen={syncNameOpen}
      onSyncNameClose={() => setSyncNameOpen(false)}
      onSyncNameConfirm={handleSyncNameConfirm}
    >

      <EditingSceneLabelContext.Provider value={{ editingId: editingSceneLabelId, setEditingId: setEditingSceneLabelId }}>
      <Slate
        editor={editor}
        initialValue={initialValue}
        onChange={(value) => {
          // Update scene list for the scene jumper
          updateSceneList();
          
          // Extract all character names from the script for autocomplete
          const names = extractCharacterNames(editor.children);
          setAllCharacterNames(names);
          
          // Check if we're in a transition block and show/filter dropdown
          const { selection } = editor;
          if (selection && Range.isCollapsed(selection)) {
            const [blockNode, blockPath] = Editor.above(editor, {
              match: n => SlateElement.isElement(n) && Editor.isBlock(editor, n),
            }) || [];
            
            if (blockNode && SlateElement.isElement(blockNode) && blockNode.type === 'character') {
              // Get current text in character block
              const blockText = blockNode.children?.map((c: any) => c.text).join('') || '';
              const currentBlockId = blockNode.id;
              
              // Check if text ends with space (for character extension dropdown)
              // But only if there's a name before the space and no extension already
              const hasExtension = /\([^)]+\)\s*$/.test(blockText);
              const endsWithSpace = /\S+\s+$/.test(blockText) && !hasExtension;
              
              if (endsWithSpace) {
                // Show character extension dropdown
                setCharacterDropdownVisible(false);
                setTimeout(() => {
                  try {
                    const domRange = ReactEditor.toDOMRange(editor, selection);
                    const rect = domRange.getBoundingClientRect();
                    setCharExtDropdownPos({ top: rect.bottom + 4, left: rect.left });
                    setCharExtDropdownVisible(true);
                  } catch (e) {
                    // ignore
                  }
                }, 0);
              } else {
                setCharExtDropdownVisible(false);
                
                // Only show name dropdown if there are existing character names (from OTHER blocks) and user is typing
                // Filter out names that come from the current block we're typing in
                const otherNames = names.filter(name => {
                  // Check if this name exists in any OTHER character block
                  for (const node of editor.children) {
                    if (SlateElement.isElement(node) && node.type === 'character' && node.id !== currentBlockId) {
                      const nodeText = node.children?.map((c: any) => c.text).join('').trim();
                      const cleanName = nodeText?.replace(/\s*\([^)]*\)\s*$/g, '').trim().toUpperCase();
                      if (cleanName === name) return true;
                    }
                  }
                  return false;
                });
                
                if (otherNames.length > 0 && blockText.length > 0) {
                  // Filter character names
                  const filtered = filterCharacterNames(blockText, otherNames);
                  // Don't show if the current text exactly matches a name
                  const exactMatch = otherNames.some(n => n === blockText.trim().toUpperCase());
                  if (filtered.length > 0 && !exactMatch) {
                    setCharacterFilteredList(filtered);
                    setCharacterDropdownIndex(0);
                    // Position dropdown at cursor
                    setTimeout(() => {
                      try {
                        const domRange = ReactEditor.toDOMRange(editor, selection);
                        const rect = domRange.getBoundingClientRect();
                        setCharacterDropdownPos({ top: rect.bottom + 4, left: rect.left });
                        setCharacterDropdownVisible(true);
                      } catch (e) {
                        // ignore
                      }
                    }, 0);
                  } else {
                    setCharacterDropdownVisible(false);
                  }
                } else {
                  setCharacterDropdownVisible(false);
                }
              }
              // Don't show transition dropdown for character blocks
              setTransitionDropdownVisible(false);
              setTimeDropdownVisible(false);
            } else if (blockNode && SlateElement.isElement(blockNode) && blockNode.type === 'scene') {
              // Hide other dropdowns
              setCharacterDropdownVisible(false);
              setTransitionDropdownVisible(false);
              
              // Get current text in scene block
              const blockText = blockNode.children?.map((c: any) => c.text).join('') || '';
              
              // Check if there's a scene heading (INT., EXT., etc.) followed by text.
              // After the heading we look for text typed after the separator -
              // `| ` per the new spec, with `- ` accepted for back-compat.
              const sceneHeadingMatch = blockText.match(/^(INT\/EXT|EXT\/INT|INT|EXT)\.?\s+/i);
              if (sceneHeadingMatch) {
                // Get text after the scene heading
                const afterHeading = blockText.substring(sceneHeadingMatch[0].length);
                // Look for the partial after either `| ` (preferred) or `- ` (legacy)
                const dashMatch = afterHeading.match(/[-|]\s+(\w*)$/);

                if (dashMatch && dashMatch[1] && dashMatch[1].length >= 2) {
                  const inputToMatch = dashMatch[1];
                  const filtered = filterTimeOfDay(inputToMatch);
                  // Don't show if exact match already
                  const exactMatch = TIME_OF_DAY.some(t => t.toUpperCase() === inputToMatch.toUpperCase());
                  if (filtered.length > 0 && !exactMatch) {
                    setTimeFilteredList(filtered);
                    setTimeout(() => {
                      try {
                        const domRange = ReactEditor.toDOMRange(editor, selection);
                        const rect = domRange.getBoundingClientRect();
                        setTimeDropdownPos({ top: rect.bottom + 4, left: rect.left });
                        setTimeDropdownVisible(true);
                      } catch (e) {
                        // ignore
                      }
                    }, 0);
                  } else {
                    setTimeDropdownVisible(false);
                  }
                } else {
                  // Don't auto-close if timeDropdownVisible is true (user just selected heading)
                  // Only close if there's no match
                  if (!timeDropdownVisible) {
                    setTimeDropdownVisible(false);
                  }
                }
              } else {
                setTimeDropdownVisible(false);
              }
            } else if (blockNode && SlateElement.isElement(blockNode) && blockNode.type === 'transition') {
              // Hide character dropdowns
              setCharacterDropdownVisible(false);
              setCharExtDropdownVisible(false);
              
              // Get current text in transition block
              const blockText = blockNode.children?.map((c: any) => c.text).join('') || '';
              setTransitionInputText(blockText);
              setCurrentTransitionBlockPath(blockPath);
              
              if (blockText.length > 0) {
                // Filter and show dropdown
                const filtered = filterTransitions(blockText);
                setTransitionFilteredList(filtered);
                setTransitionDropdownIndex(0);
                // Position dropdown at cursor
                setTimeout(() => {
                  try {
                    const domRange = ReactEditor.toDOMRange(editor, selection);
                    const rect = domRange.getBoundingClientRect();
                    setTransitionDropdownPos({ top: rect.bottom + 4, left: rect.left });
                    setTransitionDropdownVisible(true);
                  } catch (e) {
                    // ignore
                  }
                }, 0);
              } else {
                // If text is empty, show full list
                setTransitionFilteredList(TRANSITIONS);
                setTransitionDropdownIndex(0);
                setTimeout(() => {
                  try {
                    const domRange = ReactEditor.toDOMRange(editor, selection);
                    const rect = domRange.getBoundingClientRect();
                    setTransitionDropdownPos({ top: rect.bottom + 4, left: rect.left });
                    setTransitionDropdownVisible(true);
                  } catch (e) {
                    // ignore
                  }
                }, 0);
              }
            } else {
              setTransitionDropdownVisible(false);
              setCharacterDropdownVisible(false);
              setCharExtDropdownVisible(false);
              setTimeDropdownVisible(false);
            }
          }
          
          // selection-related updates
          handleSelectionChange();
          // update last edit timestamp for autosave only if content differs from last saved snapshot
          try {
            const cur = JSON.stringify(editor.children);
            if (lastSavedContentRef.current !== cur) {
              setLastEditAt(Date.now());
            }
          } catch (e) {
            setLastEditAt(Date.now());
          }
        }}
      >
        {/* Fixed-width screenplay "page" column. Width is set in ch so the
            ch-based element indents map to true industry proportions (≈6" text
            area at 10 cpi). Font-size steps down on small screens and, because
            every indent is in ch, the whole page scales proportionally. */}
        <div
          className="mx-auto text-[13px] sm:text-[15px] md:text-[16px] leading-tight"
          style={{ width: '62ch', maxWidth: '100%', fontFamily: SCRIPT_FONT }}
        >
          <Editable
            renderElement={renderElement}
            onKeyDown={handleKeyDown}
            className="outline-none"
          />
          <SearchableSuggestionDropdown position={dropdownPos} visible={dropdownVisible} items={SCENE_HEADINGS} onSelect={handleDropdownSelect} onClose={() => setDropdownVisible(false)} searchable={false} />
          <SearchableSuggestionDropdown position={timeDropdownPos} visible={timeDropdownVisible} items={timeFilteredList} onSelect={handleTimeOfDaySelect} onClose={() => setTimeDropdownVisible(false)} searchable={false} />
          <SearchableSuggestionDropdown position={charExtDropdownPos} visible={charExtDropdownVisible} items={CHARACTER_EXTENSIONS} onSelect={handleCharExtSelect} onClose={() => setCharExtDropdownVisible(false)} placeholder="Search extension…" />
          <BlockTypeDropdown position={blockDropdownPos} visible={blockDropdownVisible} highlightedIndex={blockDropdownIndex} onHover={(i) => setBlockDropdownIndex(i)} onClose={() => setBlockDropdownVisible(false)} onSelect={(t) => {
            // Convert current empty block to selected type and focus
            const { selection } = editor;
            if (!selection) return;
            const [node, path] = Editor.above(editor, { match: n => SlateElement.isElement(n) && Editor.isBlock(editor, n) }) || [];
            if (node && path && SlateElement.isElement(node)) {
              Transforms.setNodes(editor, { type: t }, { at: path });
              const start = Editor.start(editor, path);
              Transforms.select(editor, { anchor: start, focus: start });
              ReactEditor.focus(editor);
            } else {
              // insert at end
              const newNode: CustomElement = { type: t, id: uuidv4(), children: [{ text: '' }] };
              Transforms.insertNodes(editor, newNode);
              const newPath = [editor.children.length - 1];
              const start = Editor.start(editor, newPath);
              Transforms.select(editor, { anchor: start, focus: start });
              ReactEditor.focus(editor);
            }
            setBlockDropdownVisible(false);
          }} />
          <TransitionDropdown position={transitionDropdownPos} visible={transitionDropdownVisible} highlightedIndex={transitionDropdownIndex} filteredList={transitionFilteredList} onHover={(i) => setTransitionDropdownIndex(i)} onClose={() => setTransitionDropdownVisible(false)} onSelect={(t) => {
            // Get current block fresh at selection time
            const { selection } = editor;
            if (!selection) {
              setTransitionDropdownVisible(false);
              return;
            }
            
            const [blockNode, blockPath] = Editor.above(editor, {
              match: n => SlateElement.isElement(n) && Editor.isBlock(editor, n),
            }) || [];
            
            if (blockNode && blockPath && SlateElement.isElement(blockNode) && blockNode.type === 'transition') {
              // Replace the text content of the transition block
              const start = Editor.start(editor, blockPath);
              const end = Editor.end(editor, blockPath);
              Transforms.select(editor, { anchor: start, focus: end });
              Transforms.insertText(editor, t);
              
              // Check if there's already a scene block after this transition
              const nextPath = Path.next(blockPath);
              const nextNode = editor.children[nextPath[0]] as any;
              const hasSceneAfter = nextNode && SlateElement.isElement(nextNode) && nextNode.type === 'scene';
              
              if (hasSceneAfter) {
                // Just focus the existing scene block
                const sceneStart = Editor.start(editor, nextPath);
                Transforms.select(editor, { anchor: sceneStart, focus: sceneStart });
                ReactEditor.focus(editor);
              } else {
                // Insert a new scene block after the transition
                const newScene: CustomElement = { type: 'scene', id: uuidv4(), children: [{ text: '' }] };
                Transforms.insertNodes(editor, newScene, { at: nextPath });
                
                // Focus the new scene block
                const sceneStart = Editor.start(editor, nextPath);
                Transforms.select(editor, { anchor: sceneStart, focus: sceneStart });
                ReactEditor.focus(editor);
              }
            }
            
            setTransitionDropdownVisible(false);
            setTransitionInputText('');
            setCurrentTransitionBlockPath(null);
          }} />
          <CharacterDropdown 
            position={characterDropdownPos} 
            visible={characterDropdownVisible} 
            highlightedIndex={characterDropdownIndex} 
            filteredList={characterFilteredList} 
            onHover={(i) => setCharacterDropdownIndex(i)} 
            onClose={() => setCharacterDropdownVisible(false)} 
            onSelect={(name) => {
              // Get current block fresh at selection time
              const { selection } = editor;
              if (!selection) {
                setCharacterDropdownVisible(false);
                return;
              }
              
              const [blockNode, blockPath] = Editor.above(editor, {
                match: n => SlateElement.isElement(n) && Editor.isBlock(editor, n),
              }) || [];
              
              if (blockNode && blockPath && SlateElement.isElement(blockNode) && blockNode.type === 'character') {
                // Replace the text content of the character block
                const start = Editor.start(editor, blockPath);
                const end = Editor.end(editor, blockPath);
                Transforms.select(editor, { anchor: start, focus: end });
                Transforms.insertText(editor, name);
                
                // Move cursor to end
                const newEnd = Editor.end(editor, blockPath);
                Transforms.select(editor, { anchor: newEnd, focus: newEnd });
                ReactEditor.focus(editor);
              }
              
              setCharacterDropdownVisible(false);
            }} 
          />
        </div>
      </Slate>
      </EditingSceneLabelContext.Provider>

      {/* Autosave: when edits stop for 10s, trigger save */}
      {/**
       * We use a timer ref and watch lastEditAt. If lastEditAt changes, reset timer.
       * When timer fires, call handleSave if there's a current revision and there are unsaved edits.
       */}
      <AutoSaveEffect
        lastEditAt={lastEditAt}
        lastSavedAt={lastSavedAt}
        onAutoSave={async () => {
          try {
            await handleSave();
          } catch (e) {
            // errors are handled inside handleSave
          }
        }}
        enabled={autosaveEnabled}
        delayMs={autosaveDelayMs}
      />
    </EditorShell>
    {/* Rename Modal - styled to match the Create Screenplay / Name & Color dialog */}
    {renameModal.open && (
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        <div className="absolute inset-0 bg-black/40" onClick={() => setRenameModal({ open: false, revisionId: undefined, name: '' })} />
        <div className="relative bg-white rounded-2xl w-full max-w-md shadow-2xl">
          {/* Close */}
          <button
            type="button"
            onClick={() => setRenameModal({ open: false, revisionId: undefined, name: '' })}
            aria-label="Close"
            className="absolute top-4 right-4 p-1 text-zinc-400 hover:text-zinc-700 rounded transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="px-6 pt-6 pb-5">
            {/* Header */}
            <h2 className="text-xl font-bold text-zinc-900 flex items-center gap-2.5">
              <Pencil className="w-5 h-5 text-[#3B82F6]" />
              Rename Revision
            </h2>

            {/* Revision name */}
            <div className="mt-6">
              <label htmlFor="rename-revision-name" className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">
                Revision Name
              </label>
              <input
                id="rename-revision-name"
                value={renameModal.name}
                onChange={(e) => setRenameModal(v => ({ ...v, name: e.target.value }))}
                placeholder="Enter revision name"
                className="mt-2 w-full px-0 py-2 border-0 border-b border-zinc-200 placeholder:text-zinc-400 text-zinc-900 focus:outline-none focus:border-[#3B82F6] transition-colors text-[20px] font-semibold"
              />
            </div>

            {/* Color Palette */}
            <div className="mt-6">
              <p className="text-[11px] font-bold uppercase tracking-widest text-zinc-500 mb-3">Color Palette</p>
              <div className="flex items-center gap-3 flex-wrap">
                {PROJECT_COLORS.map((c) => {
                  const isSelected = renameColor === c.value;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setRenameColor(c.value)}
                      aria-label={`Select ${c.name}`}
                      aria-pressed={isSelected}
                      title={c.name}
                      className={`cursor-pointer w-7 h-7 rounded-full transition-all ${isSelected ? 'ring-2 ring-offset-2 scale-105' : 'hover:scale-110'}`}
                      style={{
                        backgroundColor: c.value,
                        ...(isSelected
                          ? ({ ['--tw-ring-color' as never]: c.value } as React.CSSProperties)
                          : {}),
                      }}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-zinc-100 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setRenameModal({ open: false, revisionId: undefined, name: '' })}
              className="flex-1 h-11 rounded-xl border border-zinc-200 text-zinc-900 font-semibold hover:bg-zinc-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={confirmRename}
              className="flex-[1.6] h-11 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-white font-semibold transition-colors cursor-pointer"
            >
              Save
            </button>
          </div>
        </div>
      </div>
    )}
    {/** Lock / Unlock panel (opens when EditorShell's lock button is clicked).
        Anchored under the toolbar on the right, matching the design. */}
    {lockModalOpen && (
      <div className="fixed inset-0 z-50" onClick={() => { setLockModalOpen(false); setLockKeyPointsOpen(false); }}>
        <div
          className={`absolute top-16 right-0 w-[92vw] sm:w-[560px] lg:w-[640px] max-h-[calc(100vh-4rem)] overflow-y-auto bg-white rounded-l-3xl shadow-2xl border-y border-l border-gray-100 px-6 sm:px-10 py-8 sm:py-10 transform transition-transform duration-300 ease-out ${lockPanelIn ? 'translate-x-0' : 'translate-x-full'}`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center">
              {locked
                ? <Unlock className="w-7 h-7 text-blue-500" strokeWidth={2} />
                : <Lock className="w-7 h-7 text-blue-500" strokeWidth={2} />}
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mt-6">{locked ? 'Unlock your screenplay?' : 'Lock your screenplay?'}</h2>
            <p className="text-base text-gray-600 mt-4 leading-relaxed">
              {locked
                ? 'Unlocking a script enables edits without triggering automatic scene renumbering or marking deleted scenes as \u201comitted\u201d.'
                : "Once your screenplay is finalised and you're ready to begin production planning, it's time to lock it. Locking a screenplay assigns scene numbers to each heading, ensuring that everyone on the production team works with the same clear point of reference."}
            </p>
          </div>

          {/* Lock variant: collapsible key-points section */}
          {!locked && (
            <div className="mt-6 border-t border-gray-100 pt-5">
              <button
                onClick={() => setLockKeyPointsOpen(o => !o)}
                className="w-full flex items-center justify-between gap-3 cursor-pointer text-left"
              >
                <span className="text-lg font-bold text-gray-900">Key points about locking a screenplay</span>
                <span className="shrink-0 w-7 h-7 rounded-full border border-gray-300 text-gray-400 flex items-center justify-center">
                  {lockKeyPointsOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                </span>
              </button>
              {lockKeyPointsOpen && (
                <ul className="mt-4 space-y-4 text-left">
                  {LOCK_KEY_POINTS.map((pt, i) => (
                    <li key={i} className="flex gap-2.5 text-[15px] leading-relaxed text-gray-600">
                      <span className="mt-2 w-1.5 h-1.5 rounded-full bg-gray-400 shrink-0" aria-hidden />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className={`${!locked ? 'mt-6 border-t border-gray-100 pt-6' : 'mt-8'} flex justify-center`}>
            <button
              onClick={() => { setLocked(!locked); setLockModalOpen(false); setLockKeyPointsOpen(false); setToast({ type: 'success', message: locked ? 'Screenplay unlocked' : 'Screenplay locked' }); setTimeout(() => setToast(null), 2600); }}
              className="px-14 py-3.5 bg-blue-500 hover:bg-blue-600 text-white text-base font-semibold rounded-2xl cursor-pointer transition-colors"
            >
              Apply Now
            </button>
          </div>
        </div>
      </div>
    )}

    {/* Renumber Confirmation Modal */}
    {renumberModalOpen && (
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        <div className="absolute inset-0 bg-black/40" onClick={() => setRenumberModalOpen(false)} />
        <div className="relative bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
          <h2 className="text-lg font-semibold">Scene Numbers</h2>
          <p className="text-sm text-gray-600 mt-3">Are you sure? This will overwrite existing scene numbers and renumber based on numbers.</p>
          <div className="mt-6 flex justify-end gap-3">
            <button onClick={() => setRenumberModalOpen(false)} className="px-4 py-2 border rounded">Cancel</button>
            <button onClick={confirmRenumber} className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">Confirm</button>
          </div>
        </div>
      </div>
    )}

    {/* Delete Confirmation Modal */}
    {deleteModal.open && (
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        <div className="absolute inset-0 bg-black/40" onClick={() => setDeleteModal({ open: false, revisionId: undefined })} />
        <div className="relative bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl">
          <h2 className="text-lg font-semibold">Delete Revision</h2>
          <p className="text-sm text-gray-600 mt-3">Are you sure you want to delete this revision? This action cannot be undone.</p>
          <div className="mt-6 flex justify-end gap-3">
            <button onClick={() => setDeleteModal({ open: false, revisionId: undefined })} className="px-4 py-2 border rounded">Cancel</button>
            <button onClick={confirmDelete} className="px-6 py-2 bg-red-500 text-white rounded hover:bg-red-600">Delete</button>
          </div>
        </div>
      </div>
    )}
    {/* Autosave Settings Modal */}
    {autosaveSettingsOpen && (
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        <div className="absolute inset-0 bg-black/40" onClick={() => setAutosaveSettingsOpen(false)} />
        <div className="relative bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
          <h2 className="text-lg font-semibold">Autosave Settings</h2>
          <p className="text-sm text-gray-600 mt-2">Choose how often the editor auto-saves your changes.</p>
          <div className="mt-4 space-y-3">
            <label className="flex items-center gap-3">
              <input type="radio" name="autosave" value="10" checked={autosaveTempMode === '10'} onChange={() => setAutosaveTempMode('10')} />
              <div>
                <div className="font-medium">Every 10 seconds</div>
                <div className="text-xs text-gray-500">Auto-save after 10s of inactivity</div>
              </div>
            </label>
            <label className="flex items-center gap-3">
              <input type="radio" name="autosave" value="20" checked={autosaveTempMode === '20'} onChange={() => setAutosaveTempMode('20')} />
              <div>
                <div className="font-medium">Every 20 seconds</div>
                <div className="text-xs text-gray-500">Auto-save after 20s of inactivity</div>
              </div>
            </label>
            <label className="flex items-center gap-3">
              <input type="radio" name="autosave" value="30" checked={autosaveTempMode === '30'} onChange={() => setAutosaveTempMode('30')} />
              <div>
                <div className="font-medium">Every 30 seconds</div>
                <div className="text-xs text-gray-500">Auto-save after 30s of inactivity</div>
              </div>
            </label>
            <label className="flex items-center gap-3">
              <input type="radio" name="autosave" value="manual" checked={autosaveTempMode === 'manual'} onChange={() => setAutosaveTempMode('manual')} />
              <div>
                <div className="font-medium">Manual</div>
                <div className="text-xs text-gray-500">Disable auto-save; save manually</div>
              </div>
            </label>
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <button onClick={() => setAutosaveSettingsOpen(false)} className="px-4 py-2 border rounded">Cancel</button>
            <button onClick={() => {
              // apply temp mode
              if (autosaveTempMode === 'manual') {
                setAutosaveEnabled(false);
              } else if (autosaveTempMode === '10') {
                setAutosaveEnabled(true); setAutosaveDelayMs(10000);
              } else if (autosaveTempMode === '20') {
                setAutosaveEnabled(true); setAutosaveDelayMs(20000);
              } else if (autosaveTempMode === '30') {
                setAutosaveEnabled(true); setAutosaveDelayMs(30000);
              }
              setAutosaveSettingsOpen(false);
              setToast({ type: 'success', message: 'Autosave settings saved' });
              setTimeout(() => setToast(null), 2200);
            }} className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">Save</button>
          </div>
        </div>
      </div>
    )}
    {/* Import Name/Color Modal (Step 1) */}
    {importNameOpen && (
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        <div className="absolute inset-0 bg-black/40" onClick={() => setImportNameOpen(false)} />
        <div className="relative bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl">
          <h2 className="text-lg font-semibold flex items-center gap-3">
            <Image src="/s1.svg" alt="import" width={18} height={18} />
            Import - Name & Color
          </h2>
          <label className="block text-sm text-gray-700 mt-4">Revision name</label>
          <input value={importRevisionName} onChange={(e) => setImportRevisionName(e.target.value)} className="mt-2 w-full px-4 py-3 rounded-xl border border-gray-200 outline-none" />
          <label className="block text-sm text-gray-700 mt-4">Color</label>
          <div className="mt-2 flex items-center gap-3">
            {['#3B82F6','#34D399','#F97316','#F43F5E','#A78BFA','#FBBF24','#9CA3AF'].map(c => (
              <button key={c} onClick={() => setImportRevisionColor(c)} className={`cursor-pointer w-8 h-8 rounded-full border ${importRevisionColor === c ? 'ring-2 ring-offset-1 ring-blue-400' : ''}`} style={{ background: c }} aria-label={`Pick color ${c}`} />
            ))}
            <button onClick={() => setImportRevisionColor(null)} className={`cursor-pointer ml-2 px-3 py-1 rounded border ${importRevisionColor === null ? 'bg-gray-100' : ''}`}>Clear</button>
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <button onClick={() => { setImportNameOpen(false); setImportPreviewContent(null); setImportPreviewJson(null); }} className="px-4 py-2 border rounded cursor-pointer">Cancel</button>
            <button onClick={() => { setImportNameOpen(false); setImportPreviewOpen(true); }} className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 cursor-pointer">Continue to Preview</button>
          </div>
        </div>
      </div>
    )}

    {/* Import Preview Modal (Step 2) */}
    {importPreviewOpen && (
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-12">
        <div className="absolute inset-0 bg-black/30" onClick={() => { setImportPreviewOpen(false); setImportPreviewContent(null); setImportPreviewJson(null); }} />
        <div className={`relative bg-white rounded-lg max-w-5xl w-full mx-6 overflow-hidden transition-all duration-300`}>
          <div className="p-6 border-b flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Scenes to Import</h3>
              <p className="text-sm text-gray-500">Review scenes and click Import Script when ready.</p>
            </div>
            <div>
              <button onClick={() => { setImportPreviewOpen(false); setImportPreviewContent(null); setImportPreviewJson(null); }} className="text-sm text-gray-500 cursor-pointer">Close</button>
            </div>
          </div>
          <div className="p-6 max-h-[60vh] overflow-auto">
            <ul className="space-y-3">
              {(importParsedScenes && importParsedScenes.length) ? (
                importParsedScenes.map((s: any, idx: number) => (
                  <ScenePreview scene={s} index={idx} key={idx} />
                ))
              ) : (
                // fallback: show raw text preview
                <li className="bg-white border rounded p-3">
                  <div className="font-mono text-sm whitespace-pre-wrap">{importPreviewContent ? importPreviewContent.split('\n').slice(0, 200).join('\n') : 'No preview available'}</div>
                </li>
              )}
            </ul>
          </div>
          <div className="p-6 border-t flex justify-end gap-3">
            <button onClick={() => { setImportPreviewOpen(false); setImportPreviewContent(null); setImportPreviewJson(null); }} className="px-4 py-2 border rounded cursor-pointer">Cancel</button>
            <button onClick={() => confirmImportAsRevision()} className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 cursor-pointer">Import Script</button>
          </div>
        </div>
      </div>
    )}
    {/* Sync Confirmation Modal */}
    {syncConfirmOpen && (
      <div className="fixed inset-0 z-[1100] flex items-center justify-center">
        <div className="absolute inset-0 bg-black/40" onClick={() => setSyncConfirmOpen(false)} />
        <div className="relative bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl">
          <div className="flex flex-col items-center text-center">
            <Image src="/script/sy.svg" alt="sync" width={48} height={48} />
            <h2 className="text-xl font-semibold mt-4">Ready to Sync?</h2>
            <p className="text-sm text-gray-600 mt-3">If you’re done with a screenplay and ready to start production planning, it’s time to sync it to your project. Syncing a script turns it into a “shooting script,” and updates your project on various pages.</p>
            <div className="mt-6 w-full flex justify-end gap-3">
              <button onClick={() => setSyncConfirmOpen(false)} className="px-4 py-2 border rounded cursor-pointer">Cancel</button>
              <button onClick={() => openSyncNameModal()} className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 cursor-pointer">Continue</button>
            </div>
          </div>
        </div>
      </div>
    )}

    {/* Duplicate Scene Numbers Error Modal */}
    {duplicateScenesOpen && (
      <div className="fixed inset-0 z-[1100] flex items-center justify-center">
        <div className="absolute inset-0 bg-black/40" onClick={() => setDuplicateScenesOpen(false)} />
        <div className="relative bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl">
          <div className="flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
              <svg className="w-6 h-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold mt-4">Duplicate Scene Numbers</h2>
            <p className="text-sm text-gray-600 mt-3">
              Each scene must have a unique number before syncing. The following scene numbers are duplicated:
            </p>
            <div className="mt-3 flex flex-wrap gap-2 justify-center">
              {duplicateSceneLabels.map((label, idx) => (
                <span key={idx} className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-medium">
                  {label}
                </span>
              ))}
            </div>
            <p className="text-sm text-gray-500 mt-4">
              Please edit the scene numbers to make them unique, then try syncing again.
            </p>
            <div className="mt-6 w-full flex justify-center">
              <button onClick={() => setDuplicateScenesOpen(false)} className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 cursor-pointer">Got it</button>
            </div>
          </div>
        </div>
      </div>
    )}

    {/* Sync Diff Modal (previous vs new) */}
    {syncDiffOpen && (
      <div className="fixed inset-0 z-[1100] flex items-start justify-center pt-8">
        {/* backdrop (non-dismissable) */}
        <div className="absolute inset-0 bg-black/30" />
        <div className="relative bg-white rounded-lg max-w-6xl w-full mx-6 overflow-hidden transition-all duration-300" style={{ maxHeight: 'calc(100vh - 64px)' }}>
          <div className="p-6 border-b flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Sync Script</h3>
              <p className="text-sm text-gray-500">Review scenes - click a scene to expand and compare contents.</p>
            </div>
            <div>
              <button onClick={() => setSyncDiffOpen(false)} className="text-sm text-gray-500 cursor-pointer">Close</button>
            </div>
          </div>
          <div className="p-6 h-[calc(100vh-220px)] overflow-auto">
            {/* Build scene lists */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <div className="text-sm font-medium mb-3">Previously Synced</div>
                <div className="space-y-2">
                  {prevScenes.map((sc: any, idx: number) => {
                    const key = sc.key || `prev-${idx}`;
                    const isExpanded = !!expandedScenes[key];
                    const text = sceneTextFromBlocks(sc.blocks || []);
                    const hasOmitted = /\bomitted\b/i.test(text);
                    return (
                      <div key={key} className={`border rounded ${hasOmitted ? 'bg-red-50' : 'bg-white'}`}>
                        <div
                          className={`p-3 flex items-center justify-between cursor-pointer ${hasOmitted ? 'border-l-4 border-red-400' : ''}`}
                          onClick={() => setExpandedScenes(es => ({ ...es, [key]: !es[key] }))}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`font-mono text-sm ${hasOmitted ? 'text-red-600' : 'text-gray-500'}`}>{sc.label || idx + 1}</div>
                            <div className={`font-medium ${hasOmitted ? 'text-red-600' : ''}`}>{sc.heading || 'Scene'}</div>
                          </div>
                          <div className="text-sm text-gray-500">{isExpanded ? 'Hide' : 'Show'}</div>
                        </div>
                        {isExpanded && (
                            <div className="p-3 text-sm text-gray-800">
                              {/* render formatted scene blocks using PreviewRenderer to preserve layout; hide labels because parent shows them */}
                              <PreviewRenderer nodes={(sc.blocks || [])} hideSceneLabel />
                            </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="text-sm font-medium mb-3">New Script</div>
                <div className="space-y-2">
                  {newScenes.map((sc: any, idx: number) => {
                    const key = sc.key || `new-${idx}`;
                    const matchedIdx = matchedPrevIndexForNew[idx];
                    const isNew = matchedIdx === null;
                    const isExpanded = !!expandedScenes[key];
                    const text = sceneTextFromBlocks(sc.blocks || []);
                    const hasOmitted = /\bomitted\b/i.test(text);
                    // determine if changed: matched previous scene exists and text differs
                    const prev = (matchedIdx !== null && matchedIdx !== undefined) ? prevScenes[matchedIdx] : null;
                    const prevText = prev ? sceneTextFromBlocks(prev.blocks || []) : null;
                    // Helper to pull block text
                    const blockText = (b: any) => (b && b.children ? (b.children || []).map((c: any) => c.text).join('\n') : '');

                    // Determine if the only difference is the scene heading containing 'omitted'
                    let isOnlyOmittedHeadingChange = false;
                    if (prev && prev.blocks && sc.blocks) {
                      const pb = prev.blocks || [];
                      const nb = sc.blocks || [];
                      if (pb.length === nb.length && pb.length > 0) {
                        // Check all non-heading blocks are identical
                        let othersEqual = true;
                        for (let k = 1; k < pb.length; k++) {
                          const a = blockText(pb[k]);
                          const b = blockText(nb[k]);
                          if (a !== b) { othersEqual = false; break; }
                        }
                        if (othersEqual) {
                          const headingA = blockText(pb[0]);
                          const headingB = blockText(nb[0]);
                          const stripOmitted = (s: string) => (s || '').replace(/\bomitted\b/gi, '').replace(/\s+/g, ' ').trim();
                          if (stripOmitted(headingA) === stripOmitted(headingB) && headingA !== headingB) {
                            isOnlyOmittedHeadingChange = true;
                          }
                        }
                      }
                    }

                    // Determine hasChanged: only true when there is a meaningful difference beyond omitted-heading-only
                    const hasChanged = prevText !== null && prevText !== undefined && !isOnlyOmittedHeadingChange && (sceneTextFromBlocks(prev?.blocks || []) !== text);
                    // left border precedence: omitted (red) > new (green)
                    const leftBorderClass = hasOmitted ? 'border-l-4 border-red-400' : (isNew ? 'border-l-4 border-green-400' : '');
                    return (
                      <div key={key} className={`border rounded ${isNew ? 'bg-green-50' : 'bg-white'}`}>
                        <div
                          className={`p-3 flex items-center justify-between cursor-pointer ${leftBorderClass}`}
                          onClick={() => setExpandedScenes(es => ({ ...es, [key]: !es[key] }))}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`font-mono text-sm ${hasOmitted ? 'text-red-600' : isNew ? 'text-green-700' : 'text-gray-500'}`}>{sc.label || idx + 1}</div>
                            <div className={`font-medium ${hasOmitted ? 'text-red-600' : isNew ? 'text-green-700' : ''}`}>{sc.heading || 'Scene'}</div>
                            {hasChanged && (
                              <span className="ml-2 inline-block w-2 h-2 rounded-full bg-blue-500" aria-hidden title="Changed" />
                            )}
                          </div>
                          <div className="text-sm text-gray-500">{isExpanded ? 'Hide' : 'Show'}</div>
                        </div>
                        {isExpanded && (
                          <div className="p-3 text-sm text-gray-800">
                            <PreviewRenderer nodes={(sc.blocks || [])} hideSceneLabel />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
          <div className="p-2 border-t flex justify-end gap-3">
            <button onClick={() => setSyncDiffOpen(false)} className="px-4 py-2 border rounded cursor-pointer">Cancel</button>
            <button onClick={() => finalizeSync()} className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 cursor-pointer">Sync Script</button>
          </div>
        </div>
      </div>
    )}
    {toast ? (
      <div className={`fixed right-6 top-46 z-50 px-6 py-2 rounded shadow-md ${toast.type === 'success' ? 'bg-blue-500 text-white' : 'bg-red-600 text-white'}`}>
        <Image src={toast.type === 'success' ? '/s5.svg' : '/script/sync.svg'} alt={toast.type} width={16} height={16} className="inline mr-2 mb-1" /> 
        {toast.message}
      </div>
    ) : null}
    {/* Scene Jumper - hidden when revisions sidebar is open */}
    <SceneJumper scenes={sceneList} onJumpToScene={handleJumpToScene} visible={!revisionsOpen} />
    </>
  );
};
