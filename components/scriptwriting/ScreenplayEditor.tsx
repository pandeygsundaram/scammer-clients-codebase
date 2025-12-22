<<<<<<< HEAD
'use client';

import React, { useCallback, useMemo, useState, useEffect } from 'react';
import { createEditor, Descendant, BaseEditor, Element as SlateElement, Editor, Range, Transforms, Path } from 'slate';
import { Slate, Editable, withReact, RenderElementProps, ReactEditor, useSlateStatic } from 'slate-react';
import { withHistory, HistoryEditor } from 'slate-history';
import Image from 'next/image';
import { v4 as uuidv4 } from 'uuid';
import { EditorShell } from './EditorShell';

function escapeHtml(str: string) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
import { getScreenplayById, saveScreenplay, getScreenplayRevisions, renameRevision, duplicateRevision, removeRevision, updateRevision, parseFountain, createRevision } from '@/lib/screenplay/screenplay';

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
    children: [{ text: '' }],  // Empty text node—keeps it visually blank
  },
];

// Add Courier Prime/Courier font globally for script
const SCRIPT_FONT = '"Courier Prime", Courier, monospace';

const BlockRenderer = ({ attributes, children, element }: RenderElementProps) => {
  const editor = useSlateStatic();
  const baseStyle = { fontFamily: SCRIPT_FONT };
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
          } else {
            // Not between two scenes - assign next integer
            const maxInteger = sceneNodes.reduce((max, sn) => {
              const label = sn.node.sceneLabel || '';
              const num = parseInt(label.match(/^\d+/)?.[0] || '0');
              return Math.max(max, num);
            }, 0);
            newLabel = `${maxInteger + 1}`;
          }
          
          // Persist the label
          const path = ReactEditor.findPath(editor, node);
          Transforms.setNodes(editor, { sceneLabel: newLabel } as any, { at: path });
        }
      }

      // Get the label for this element
      const sceneLabel = (element as any).sceneLabel || '';

      return (
        <div {...attributes} className="relative flex items-start mt-8 mb-4 tracking-wider" style={{ minHeight: 32, ...baseStyle }}>
          {/* Left scene number */}
          <span className="absolute left-[-48px] top-0 text-black font-mono w-12 text-right select-none" contentEditable={false} aria-hidden tabIndex={-1} role="presentation" style={{ pointerEvents: 'none' }}>
            {sceneLabel}
          </span>
          {/* Scene text */}
          <div className="flex-1 uppercase font-bold text-black px-2" style={{ minHeight: 32 }}>
            {children}
          </div>
          {/* Right scene number */}
          <span className="absolute right-[-48px] top-0 text-black font-mono w-12 text-left select-none" contentEditable={false} aria-hidden tabIndex={-1} role="presentation" style={{ pointerEvents: 'none' }}>
            {sceneLabel}
          </span>
        </div>
      );
    }
    case 'action':
      return (
        <div
          {...attributes}
          className="mb-4 px-6 sm:px-16"
          style={{ ...baseStyle }}
        >
          {children}
        </div>
      );
    case 'character':
      return (
        <div
          {...attributes}
          className="uppercase text-center mb-1 mt-4 font-medium tracking-wide w-full"
          style={{ ...baseStyle }}
        >
          {children}
        </div>
      );
    case 'parenthetical':
      return (
        <div
          {...attributes}
          className="text-sm text-center mb-1 italic relative mx-auto max-w-md"
          style={{ ...baseStyle }}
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
      return (
        <div
          {...attributes}
          className="text-left mb-4 px-6 sm:px-24"
          style={{ ...baseStyle }}
        >
          {children}
        </div>
      );
    case 'transition':
      return (
        <div
          {...attributes}
          className="uppercase text-right mb-4 mt-4 font-medium tracking-wide px-6 sm:px-16"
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
          className="mb-4 px-6 sm:px-16"
          style={{ ...baseStyle }}
        >
          {children}
        </div>
      );
  }
};

const SCENE_HEADINGS = ['INT.', 'EXT.', 'INT/EXT.', 'EXT.INT'];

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

function SceneHeadingDropdown({
  position,
  onSelect,
  visible
}: {
  position: { top: number; left: number } | null;
  onSelect: (heading: string) => void;
  visible: boolean;
}) {
  if (!visible || !position) return null;
  return (
    <div style={{ position: 'fixed', top: position.top, left: position.left, zIndex: 1000 }}
      className="bg-white border border-gray-200 rounded shadow-md px-2 py-1 flex space-x-2 animate-fade-in">
      {SCENE_HEADINGS.map(h => (
        <button key={h} className="px-2 py-1 hover:bg-blue-50 rounded text-xs font-mono" onMouseDown={e => { e.preventDefault(); onSelect(h); }}>{h}</button>
      ))}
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

export const ScreenplayEditor = ({ screenplayId, screenName }: { screenplayId?: string, screenName?: string }) => {
  const editor = useMemo(() => withHistory(withReact(createEditor())), []);
  const [activeBlockType, setActiveBlockType] = useState<BlockType>('general');
  // not using controlled value; we will load into editor imperatively when available
  // Dropdown state
  const [dropdownPos, setDropdownPos] = useState<{ top: number; left: number } | null>(null);
  const [dropdownVisible, setDropdownVisible] = useState(false);
  // Block type dropdown state
  const [blockDropdownPos, setBlockDropdownPos] = useState<{ top: number; left: number } | null>(null);
  const [blockDropdownVisible, setBlockDropdownVisible] = useState(false);
  const [blockDropdownIndex, setBlockDropdownIndex] = useState(0);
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

  const renderElement = useCallback((props: RenderElementProps) => {
    return <BlockRenderer {...props} />;
  }, []);

  // Local ScenePreview component (adapted from ScriptIntro) for import preview
  function ScenePreview({ scene, index }: { scene: any; index: number }) {
    const [expanded, setExpanded] = useState(false);

    const heading = scene.heading || '';
    const lines: string[] = Array.isArray(scene.lines) ? scene.lines : (scene.lines ? [scene.lines] : []);

    const headingRe = /^\s*(INT\.|EXT\.|INT\/EXT\.|EXT\.INT\.|INT|EXT)\b/i;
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
          Transforms.insertNodes(editor, nodes as any, { at: [0] });
          const end = Editor.end(editor, [0]);
          Transforms.select(editor, { anchor: end, focus: end });
          // initialize last-saved content snapshot so autosave doesn't fire immediately
          try {
            lastSavedContentRef.current = JSON.stringify(nodes);
            setLastSavedAt(Date.now());
          } catch (e) { /* ignore */ }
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
  const [syncDiffOpen, setSyncDiffOpen] = useState(false);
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

    // Handle Enter for logical block flow and empty block dropdown
    if (event.key === 'Enter') {
      const { selection } = editor;
      if (selection && Range.isCollapsed(selection)) {
        const [blockNode, blockPath] = Editor.above(editor, {
          match: n => SlateElement.isElement(n) && Editor.isBlock(editor, n),
        }) || [];
        if (blockNode && blockPath && SlateElement.isElement(blockNode)) {
          // If block is empty, show quick block selector
          const isEmpty = Editor.isEmpty(editor, blockNode);
          if (isEmpty) {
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
          let newBlock: CustomElement | null = null;
          if (blockNode.type === 'scene') {
            newBlock = { type: 'action', id: uuidv4(), children: [{ text: '' }] };
          } else if (blockNode.type === 'character') {
            newBlock = { type: 'dialogue', id: uuidv4(), children: [{ text: '' }] };
          } else if (blockNode.type === 'dialogue') {
            newBlock = { type: 'action', id: uuidv4(), children: [{ text: '' }] };
          } else if (blockNode.type === 'parenthetical') {
            newBlock = { type: 'dialogue', id: uuidv4(), children: [{ text: '' }] };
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
  }, [editor, blockDropdownVisible, blockDropdownIndex]);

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
      // Only save into the currently opened revision. Do NOT auto-create a new revision.
      if (!currentRevisionId) {
        setToast({ type: 'error', message: 'No revision open. Open a revision before saving.' });
        return null;
      }
    res = await updateRevision(currentRevisionId, '', content_json);
    setToast({ type: 'success', message: 'Screenplay saved' });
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
  }, [screenplayId, editor, currentRevisionId, updateRevision]);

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
          // parse failed on server – fall back to raw text
          scenes = null;
        }

        // Build a flat content string
        const fullContent = scenes && Array.isArray(scenes) && scenes.length
          ? (scenes as any[]).map((s: any) => (s.heading || '') + '\n' + ((s.lines || []).join('\n'))).join('\n\n')
          : text;

  // Build content_json using same heuristics as server-side builder
        const buildContentJsonFromText = (raw: string) => {
          const lines = (raw || '').replace(/\r/g, '').split('\n');
          const headingRe = /^\s*(INT\.|EXT\.|INT\/EXT\.|EXT\.INT\.|INT|EXT)\b/i;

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

  // Start sync flow: open confirmation overlay
  const beginSync = useCallback(async () => {
    // load the current screenplay row (last synced content)
    try {
      const sp: any = await getScreenplayById(screenplayId!);
      setPreviousSyncedContent(sp && sp.content_json ? sp.content_json : null);
    } catch (e) {
      setPreviousSyncedContent(null);
    }
    setSyncConfirmOpen(true);
  }, [screenplayId]);

  // when user confirms initial sync, open diff overlay showing previous vs current editor content
  const openSyncDiff = useCallback(() => {
    // use editor children as new content
    const newContent = editor.children as any[];
    setImportPreviewJson(newContent);
    setSyncConfirmOpen(false);
    setSyncDiffOpen(true);
  }, [editor]);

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
            const domRange = ReactEditor.toDOMRange(editor, selection);
            const rect = domRange.getBoundingClientRect();
            setDropdownPos({ top: rect.bottom + 4, left: rect.left });
            setDropdownVisible(true);
          }, 0);
        }
      }
    }
    if (!foundScene) setDropdownVisible(false);
  }, [editor]);

  // Insert heading at cursor
  const handleDropdownSelect = (heading: string) => {
    editor.insertText(heading + ' ');
    setDropdownVisible(false);
  };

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
          return (
            <div className="px-4 max-w-3xl m-auto relative flex items-center justify-center gap-2">
              
              <img src="/script/alert.svg" alt="Unsynced Changes" className="w-5 h-5" />
              <div className="font-semibold">Unsynced Changes:</div>
                <div className="text-black">This revision has not been synced to the project yet.</div>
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
    >

      <Slate
        editor={editor}
        initialValue={initialValue}
        onChange={(value) => {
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
        <div className="mx-auto w-full max-w-3xl px-4 sm:px-8 lg:px-20 ">
          <Editable
            renderElement={renderElement}
            onKeyDown={handleKeyDown}
            className="outline-none"
          />
          <SceneHeadingDropdown position={dropdownPos} visible={dropdownVisible} onSelect={handleDropdownSelect} />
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
        </div>
      </Slate>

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
    {/* Rename Modal */}
    {renameModal.open && (
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        <div className="absolute inset-0 bg-black/40" onClick={() => setRenameModal({ open: false, revisionId: undefined, name: '' })} />
        <div className="relative bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl">
          <h2 className="text-lg font-semibold flex items-center gap-3">
            <Image src="/s1.svg" alt="illustration" width={18} height={18} className="my-4 text-blue-500" />
            Rename Revision
          </h2>
          <label className="block text-sm text-gray-700 mt-4">Revision name</label>
          <input value={renameModal.name} onChange={(e) => setRenameModal(v => ({ ...v, name: e.target.value }))} placeholder="Enter revision name" className="mt-2 w-full px-4 py-3 rounded-xl border border-gray-200 placeholder:text-gray-300 outline-none" />
          <label className="block text-sm text-gray-700 mt-4">Color</label>
          <div className="mt-2 flex items-center gap-3">
            {/* palette: define a compact set of colors matching layout (can expand later) */}
            {[
              '#3B82F6', // blue
              '#34D399', // green
              '#F97316', // orange
              '#F43F5E', // red/pink
              '#A78BFA', // purple
              '#FBBF24', // yellow
              '#9CA3AF', // gray
            ].map(c => (
              <button key={c} onClick={() => setRenameColor(c)} className={`cursor-pointer w-8 h-8 rounded-full border ${renameColor === c ? 'ring-2 ring-offset-1 ring-blue-400' : ''}`} style={{ background: c }} aria-label={`Pick color ${c}`} />
            ))}
            <button onClick={() => setRenameColor(null)} className={`cursor-pointer ml-2 px-3 py-1 rounded border ${renameColor === null ? 'bg-gray-100' : ''}`}>Clear</button>
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <button onClick={() => setRenameModal({ open: false, revisionId: undefined, name: '' })} className="px-4 py-2 border rounded cursor-pointer">Cancel</button>
            <button onClick={confirmRename} className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 cursor-pointer">Save</button>
          </div>
        </div>
      </div>
    )}
    {/** Lock modal state (opens when EditorShell's lock button is clicked) */}
    {lockModalOpen && (
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        <div className="absolute inset-0 bg-black/40" onClick={() => setLockModalOpen(false)} />
        <div className="relative bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl">
          <div className="flex flex-col items-center text-center">
            <Image src={locked ? '/script/unlock.svg' : '/script/l.svg'} alt="lock-icon" width={56} height={56} />
            <h2 className="text-xl font-semibold mt-4">{locked ? 'Unlock your screenplay?' : 'Lock your screenplay?'}</h2>
            <p className="text-sm text-gray-600 mt-3">
              {locked
                ? 'Unlocking a script enables edits without triggering automatic scene renumbering or marking deleted scenes as \u201comitted\u201d.'
                : "Once your screenplay is finalised and you're ready to begin production planning, it's time to lock it. Locking a screenplay assigns scene numbers to each heading, ensuring that everyone on the production team works with the same clear point of reference."}
            </p>
            <div className="mt-6 w-full">
              <button onClick={() => { setLocked(!locked); setLockModalOpen(false); setToast({ type: 'success', message: locked ? 'Screenplay unlocked' : 'Screenplay locked' }); setTimeout(() => setToast(null), 2600); }} className="w-full px-6 py-3 bg-blue-500 text-white rounded hover:bg-blue-600 cursor-pointer">Apply Now</button>
            </div>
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
            Import — Name & Color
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
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        <div className="absolute inset-0 bg-black/40" onClick={() => setSyncConfirmOpen(false)} />
        <div className="relative bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl">
          <div className="flex flex-col items-center text-center">
            <Image src="/script/sy.svg" alt="sync" width={48} height={48} />
            <h2 className="text-xl font-semibold mt-4">Ready to Sync?</h2>
            <p className="text-sm text-gray-600 mt-3">If you’re done with a screenplay and ready to start production planning, it’s time to sync it to your project. Syncing a script turns it into a “shooting script,” and updates your project on various pages.</p>
            <div className="mt-6 w-full flex justify-end gap-3">
              <button onClick={() => setSyncConfirmOpen(false)} className="px-4 py-2 border rounded cursor-pointer">Cancel</button>
              <button onClick={() => openSyncDiff()} className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 cursor-pointer">Continue</button>
            </div>
          </div>
        </div>
      </div>
    )}

    {/* Sync Diff Modal (previous vs new) */}
    {syncDiffOpen && (
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-8">
        {/* backdrop (non-dismissable) */}
        <div className="absolute inset-0 bg-black/30" />
        <div className="relative bg-white rounded-lg max-w-6xl w-full mx-6 overflow-hidden transition-all duration-300" style={{ maxHeight: 'calc(100vh - 64px)' }}>
          <div className="p-6 border-b flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Sync Script</h3>
              <p className="text-sm text-gray-500">Review scenes — click a scene to expand and compare contents.</p>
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
    </>
  );
=======
'use client';

import React, { useCallback, useMemo, useState, useEffect } from 'react';
import { createEditor, Descendant, BaseEditor, Element as SlateElement, Editor, Range, Transforms, Path } from 'slate';
import { Slate, Editable, withReact, RenderElementProps, ReactEditor, useSlateStatic } from 'slate-react';
import { withHistory, HistoryEditor } from 'slate-history';
import Image from 'next/image';
import { ChevronsRight } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { EditorShell } from './EditorShell';

function escapeHtml(str: string) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
import { getScreenplayById, saveScreenplay, getScreenplayRevisions, renameRevision, duplicateRevision, removeRevision, updateRevision, parseFountain, createRevision } from '@/lib/screenplay/screenplay';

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
    children: [{ text: '' }],  // Empty text node—keeps it visually blank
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

const BlockRenderer = ({ attributes, children, element }: RenderElementProps) => {
  const editor = useSlateStatic();
  const baseStyle = { fontFamily: SCRIPT_FONT };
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
          } else {
            // Not between two scenes - assign next integer
            const maxInteger = sceneNodes.reduce((max, sn) => {
              const label = sn.node.sceneLabel || '';
              const num = parseInt(label.match(/^\d+/)?.[0] || '0');
              return Math.max(max, num);
            }, 0);
            newLabel = `${maxInteger + 1}`;
          }

          // Persist the label
          const path = ReactEditor.findPath(editor, node);
          Transforms.setNodes(editor, { sceneLabel: newLabel } as any, { at: path });
        }
      }

      // Get the label for this element
      const sceneLabel = (element as any).sceneLabel || '';

      return (
        <div {...attributes} className="relative flex items-start mt-8 mb-4 tracking-wider" style={{ minHeight: 32, ...baseStyle }}>
          {/* Left scene number */}
          <span className="absolute left-[-48px] top-0 text-black w-12 text-right select-none font-bold" contentEditable={false} aria-hidden tabIndex={-1} role="presentation" style={{ ...baseStyle, fontWeight: 700, pointerEvents: 'none' }}>
            {sceneLabel}
          </span>
          {/* Scene text */}
          <div className="flex-1 uppercase font-bold text-black px-2" style={{ minHeight: 32 }}>
            {children}
          </div>
          {/* Right scene number */}
          <span className="absolute right-[-48px] top-0 text-black w-12 text-left select-none font-bold" contentEditable={false} aria-hidden tabIndex={-1} role="presentation" style={{ ...baseStyle, fontWeight: 700, pointerEvents: 'none' }}>
            {sceneLabel}
          </span>
        </div>
      );
    }
    case 'action':
      return (
        <div
          {...attributes}
          className="mb-4 px-6 sm:px-16 flex items-start"
          style={{ ...baseStyle }}
        >
          <span contentEditable={false} className="select-none mr-1 mt-1 flex-shrink-0">
            <ChevronsRight size={16} className="text-gray-500" />
          </span>
          <span className="flex-1">{children}</span>
        </div>
      );
    case 'character':
      return (
        <div
          {...attributes}
          className="uppercase text-center mb-1 mt-4 font-medium tracking-wide w-full"
          style={{ ...baseStyle }}
        >
          {children}
        </div>
      );
    case 'parenthetical':
      return (
        <div
          {...attributes}
          className="text-sm text-center mb-1 italic relative mx-auto max-w-md"
          style={{ ...baseStyle }}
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
      return (
        <div
          {...attributes}
          className="text-left mb-4 px-6 sm:px-24"
          style={{ ...baseStyle }}
        >
          {children}
        </div>
      );
    case 'transition':
      return (
        <div
          {...attributes}
          className="uppercase text-right mb-4 mt-4 font-medium tracking-wide px-6 sm:px-16"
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
          className="mb-4 px-6 sm:px-16"
          style={{ ...baseStyle }}
        >
          {children}
        </div>
      );
  }
};

const SCENE_HEADINGS = ['INT.', 'EXT.', 'INT/EXT.', 'EXT.INT'];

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

function SceneHeadingDropdown({
  position,
  onSelect,
  visible
}: {
  position: { top: number; left: number } | null;
  onSelect: (heading: string) => void;
  visible: boolean;
}) {
  if (!visible || !position) return null;
  return (
    <div style={{ position: 'fixed', top: position.top, left: position.left, zIndex: 1000 }}
      className="bg-white border border-gray-200 rounded shadow-md px-2 py-1 flex space-x-2 animate-fade-in">
      {SCENE_HEADINGS.map(h => (
        <button key={h} className="px-2 py-1 hover:bg-blue-50 rounded text-xs font-mono" onMouseDown={e => { e.preventDefault(); onSelect(h); }}>{h}</button>
      ))}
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
            className={`block w-full text-left px-2 py-1 rounded text-sm cursor-pointer ${highlighted ? 'bg-blue-100 text-blue-900' : 'hover:bg-gray-50'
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
            className={`block w-full text-left px-2 py-1 rounded text-sm cursor-pointer font-mono ${highlighted ? 'bg-blue-100 text-blue-900' : 'hover:bg-gray-50'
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

export const ScreenplayEditor = ({ screenplayId, screenName }: { screenplayId?: string, screenName?: string }) => {
  const editor = useMemo(() => withHistory(withReact(createEditor())), []);
  const [activeBlockType, setActiveBlockType] = useState<BlockType>('general');
  // not using controlled value; we will load into editor imperatively when available
  // Dropdown state
  const [dropdownPos, setDropdownPos] = useState<{ top: number; left: number } | null>(null);
  const [dropdownVisible, setDropdownVisible] = useState(false);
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

  const renderElement = useCallback((props: RenderElementProps) => {
    return <BlockRenderer {...props} />;
  }, []);

  // Local ScenePreview component (adapted from ScriptIntro) for import preview
  function ScenePreview({ scene, index }: { scene: any; index: number }) {
    const [expanded, setExpanded] = useState(false);

    const heading = scene.heading || '';
    const lines: string[] = Array.isArray(scene.lines) ? scene.lines : (scene.lines ? [scene.lines] : []);

    const headingRe = /^\s*(INT\.|EXT\.|INT\/EXT\.|EXT\.INT\.|INT|EXT)\b/i;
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
      if (i > 0 && (types[i - 1] === 'character' || types[i - 1] === 'parenthetical')) { types.push('dialogue'); continue; }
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
              {lines.map((ln, i) => renderLine(ln, i, types[i - 1]))}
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
  const [syncDiffOpen, setSyncDiffOpen] = useState(false);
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
        if (prevKeys[i] === newKeys[j]) dp[i][j] = dp[i + 1][j + 1] + 1;
        else dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }

    // Backtrack to get matched pairs
    const pairs: Array<{ prevIndex: number; newIndex: number }> = [];
    let i = 0, j = 0;
    while (i < m && j < n) {
      if (prevKeys[i] === newKeys[j]) { pairs.push({ prevIndex: i, newIndex: j }); i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) i++; else j++;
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
        if (a[i] === b[j]) dp[i][j] = dp[i + 1][j + 1] + 1;
        else dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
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
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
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
          let newBlock: CustomElement | null = null;
          if (blockNode.type === 'scene') {
            newBlock = { type: 'action', id: uuidv4(), children: [{ text: '' }] };
          } else if (blockNode.type === 'character') {
            newBlock = { type: 'dialogue', id: uuidv4(), children: [{ text: '' }] };
          } else if (blockNode.type === 'dialogue') {
            newBlock = { type: 'action', id: uuidv4(), children: [{ text: '' }] };
          } else if (blockNode.type === 'parenthetical') {
            newBlock = { type: 'dialogue', id: uuidv4(), children: [{ text: '' }] };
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
  }, [editor, blockDropdownVisible, blockDropdownIndex, transitionDropdownVisible, transitionFilteredList, transitionDropdownIndex, currentTransitionBlockPath, characterDropdownVisible, characterFilteredList, characterDropdownIndex]);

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
          const newRevision = await createRevision(screenplayId, '', content_json, 'Initial');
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
          // parse failed on server – fall back to raw text
          scenes = null;
        }

        // Build a flat content string
        const fullContent = scenes && Array.isArray(scenes) && scenes.length
          ? (scenes as any[]).map((s: any) => (s.heading || '') + '\n' + ((s.lines || []).join('\n'))).join('\n\n')
          : text;

        // Build content_json using same heuristics as server-side builder
        const buildContentJsonFromText = (raw: string) => {
          const lines = (raw || '').replace(/\r/g, '').split('\n');
          const headingRe = /^\s*(INT\.|EXT\.|INT\/EXT\.|EXT\.INT\.|INT|EXT)\b/i;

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

  // Start sync flow: duplicate current revision and sync that to project
  const beginSync = useCallback(async () => {
    if (!currentRevisionId || !screenplayId) {
      setToast({ type: 'error', message: 'Open a revision before syncing the project' });
      setTimeout(() => setToast(null), 2600);
      return;
    }

    setIsSaving(true);
    try {
      // First, save the current revision with latest content
      const newContent = editor.children as any[];
      await updateRevision(currentRevisionId, '', newContent);

      // Then duplicate the revision
      const duplicatedRev: any = await duplicateRevision(currentRevisionId);
      if (!duplicatedRev || !duplicatedRev.id) {
        throw new Error('Failed to duplicate revision');
      }

      // Load the new revision
      const revRows: any = await getScreenplayRevisions(screenplayId);
      setRevisions(revRows || []);
      const newRev = (revRows || []).find((r: any) => r.id === duplicatedRev.id);
      if (newRev) {
        await loadRevision(newRev);
      }

      // Now load screenplay content for diff
      try {
        const sp: any = await getScreenplayById(screenplayId);
        setPreviousSyncedContent(sp && sp.content_json ? sp.content_json : null);
      } catch (e) {
        setPreviousSyncedContent(null);
      }

      setSyncConfirmOpen(true);
    } catch (e) {
      console.error('Failed to duplicate revision before sync', e);
      setToast({ type: 'error', message: 'Failed to duplicate revision for sync' });
      setTimeout(() => setToast(null), 2600);
    } finally {
      setIsSaving(false);
    }
  }, [currentRevisionId, screenplayId, editor, loadRevision]);

  // when user confirms initial sync, open diff overlay showing previous vs current editor content
  const openSyncDiff = useCallback(() => {
    // use editor children as new content
    const newContent = editor.children as any[];
    setImportPreviewJson(newContent);
    setSyncConfirmOpen(false);
    setSyncDiffOpen(true);
  }, [editor]);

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
            const domRange = ReactEditor.toDOMRange(editor, selection);
            const rect = domRange.getBoundingClientRect();
            setDropdownPos({ top: rect.bottom + 4, left: rect.left });
            setDropdownVisible(true);
          }, 0);
        }
      }
    }
    if (!foundScene) setDropdownVisible(false);
  }, [editor]);

  // Insert heading at cursor
  const handleDropdownSelect = (heading: string) => {
    editor.insertText(heading + ' ');
    setDropdownVisible(false);
  };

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
            return (
              <div className="px-4 max-w-3xl m-auto relative flex items-center justify-center gap-2">

                <img src="/script/alert.svg" alt="Unsynced Changes" className="w-5 h-5" />
                <div className="font-semibold">Unsynced Changes:</div>
                <div className="text-black">This revision has not been synced to the project yet.</div>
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
      >

        <Slate
          editor={editor}
          initialValue={initialValue}
          onChange={(value) => {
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

                // Only show dropdown if there are existing character names (from OTHER blocks) and user is typing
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
                // Don't show transition dropdown for character blocks
                setTransitionDropdownVisible(false);
              } else if (blockNode && SlateElement.isElement(blockNode) && blockNode.type === 'transition') {
                // Hide character dropdown
                setCharacterDropdownVisible(false);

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
          <div className="mx-auto w-full max-w-3xl px-4 sm:px-8 lg:px-20 ">
            <Editable
              renderElement={renderElement}
              onKeyDown={handleKeyDown}
              className="outline-none"
            />
            <SceneHeadingDropdown position={dropdownPos} visible={dropdownVisible} onSelect={handleDropdownSelect} />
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
      {/* Rename Modal */}
      {renameModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setRenameModal({ open: false, revisionId: undefined, name: '' })} />
          <div className="relative bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl">
            <h2 className="text-lg font-semibold flex items-center gap-3">
              <Image src="/s1.svg" alt="illustration" width={18} height={18} className="my-4 text-blue-500" />
              Rename Revision
            </h2>
            <label className="block text-sm text-gray-700 mt-4">Revision name</label>
            <input value={renameModal.name} onChange={(e) => setRenameModal(v => ({ ...v, name: e.target.value }))} placeholder="Enter revision name" className="mt-2 w-full px-4 py-3 rounded-xl border border-gray-200 placeholder:text-gray-300 outline-none" />
            <label className="block text-sm text-gray-700 mt-4">Color</label>
            <div className="mt-2 flex items-center gap-3">
              {/* palette: define a compact set of colors matching layout (can expand later) */}
              {[
                '#3B82F6', // blue
                '#34D399', // green
                '#F97316', // orange
                '#F43F5E', // red/pink
                '#A78BFA', // purple
                '#FBBF24', // yellow
                '#9CA3AF', // gray
              ].map(c => (
                <button key={c} onClick={() => setRenameColor(c)} className={`cursor-pointer w-8 h-8 rounded-full border ${renameColor === c ? 'ring-2 ring-offset-1 ring-blue-400' : ''}`} style={{ background: c }} aria-label={`Pick color ${c}`} />
              ))}
              <button onClick={() => setRenameColor(null)} className={`cursor-pointer ml-2 px-3 py-1 rounded border ${renameColor === null ? 'bg-gray-100' : ''}`}>Clear</button>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setRenameModal({ open: false, revisionId: undefined, name: '' })} className="px-4 py-2 border rounded cursor-pointer">Cancel</button>
              <button onClick={confirmRename} className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 cursor-pointer">Save</button>
            </div>
          </div>
        </div>
      )}
      {/** Lock modal state (opens when EditorShell's lock button is clicked) */}
      {lockModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setLockModalOpen(false)} />
          <div className="relative bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl">
            <div className="flex flex-col items-center text-center">
              <Image src={locked ? '/script/unlock.svg' : '/script/l.svg'} alt="lock-icon" width={56} height={56} />
              <h2 className="text-xl font-semibold mt-4">{locked ? 'Unlock your screenplay?' : 'Lock your screenplay?'}</h2>
              <p className="text-sm text-gray-600 mt-3">
                {locked
                  ? 'Unlocking a script enables edits without triggering automatic scene renumbering or marking deleted scenes as \u201comitted\u201d.'
                  : "Once your screenplay is finalised and you're ready to begin production planning, it's time to lock it. Locking a screenplay assigns scene numbers to each heading, ensuring that everyone on the production team works with the same clear point of reference."}
              </p>
              <div className="mt-6 w-full">
                <button onClick={() => { setLocked(!locked); setLockModalOpen(false); setToast({ type: 'success', message: locked ? 'Screenplay unlocked' : 'Screenplay locked' }); setTimeout(() => setToast(null), 2600); }} className="w-full px-6 py-3 bg-blue-500 text-white rounded hover:bg-blue-600 cursor-pointer">Apply Now</button>
              </div>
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
              Import — Name & Color
            </h2>
            <label className="block text-sm text-gray-700 mt-4">Revision name</label>
            <input value={importRevisionName} onChange={(e) => setImportRevisionName(e.target.value)} className="mt-2 w-full px-4 py-3 rounded-xl border border-gray-200 outline-none" />
            <label className="block text-sm text-gray-700 mt-4">Color</label>
            <div className="mt-2 flex items-center gap-3">
              {['#3B82F6', '#34D399', '#F97316', '#F43F5E', '#A78BFA', '#FBBF24', '#9CA3AF'].map(c => (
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
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setSyncConfirmOpen(false)} />
          <div className="relative bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl">
            <div className="flex flex-col items-center text-center">
              <Image src="/script/sy.svg" alt="sync" width={48} height={48} />
              <h2 className="text-xl font-semibold mt-4">Ready to Sync?</h2>
              <p className="text-sm text-gray-600 mt-3">If you’re done with a screenplay and ready to start production planning, it’s time to sync it to your project. Syncing a script turns it into a “shooting script,” and updates your project on various pages.</p>
              <div className="mt-6 w-full flex justify-end gap-3">
                <button onClick={() => setSyncConfirmOpen(false)} className="px-4 py-2 border rounded cursor-pointer">Cancel</button>
                <button onClick={() => openSyncDiff()} className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 cursor-pointer">Continue</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sync Diff Modal (previous vs new) */}
      {syncDiffOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-8">
          {/* backdrop (non-dismissable) */}
          <div className="absolute inset-0 bg-black/30" />
          <div className="relative bg-white rounded-lg max-w-6xl w-full mx-6 overflow-hidden transition-all duration-300" style={{ maxHeight: 'calc(100vh - 64px)' }}>
            <div className="p-6 border-b flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">Sync Script</h3>
                <p className="text-sm text-gray-500">Review scenes — click a scene to expand and compare contents.</p>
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
    </>
  );
>>>>>>> cc7682561553bfc90e7a756a5270438bf6014eb6
};