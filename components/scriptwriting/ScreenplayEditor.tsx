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
import { getScreenplayById, saveScreenplay, getScreenplayRevisions, renameRevision, duplicateRevision, removeRevision, updateRevision } from '@/lib/screenplay/screenplay';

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
          <span className="absolute left-[-48px] top-0 text-gray-400 font-mono w-12 text-right select-none" contentEditable={false} aria-hidden tabIndex={-1} role="presentation" style={{ pointerEvents: 'none' }}>
            {sceneLabel}
          </span>
          {/* Scene text */}
          <div className="flex-1 uppercase font-bold text-black px-2" style={{ minHeight: 32 }}>
            {children}
          </div>
          {/* Right scene number */}
          <span className="absolute right-[-48px] top-0 text-gray-400 font-mono w-12 text-left select-none" contentEditable={false} aria-hidden tabIndex={-1} role="presentation" style={{ pointerEvents: 'none' }}>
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
function AutoSaveEffect({ lastEditAt, lastSavedAt, onAutoSave }: { lastEditAt: number | null; lastSavedAt: number | null; onAutoSave: () => Promise<void> | void }) {
  const timerRef = React.useRef<number | null>(null);
  React.useEffect(() => {
    // clear previous timer
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    // nothing to do
    if (!lastEditAt) return;
    // if already saved after last edit, skip
    if (lastSavedAt && lastSavedAt >= lastEditAt) return;

    // schedule autosave after 10s of inactivity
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
    }, 10000);

    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [lastEditAt, lastSavedAt, onAutoSave]);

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
        // open rename modal
        setRenameModal({ open: true, revisionId, name: '' });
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
  const [deleteModal, setDeleteModal] = useState<{ open: boolean; revisionId?: string }>({ open: false, revisionId: undefined });

  // Handlers for modal confirm actions
  const confirmRename = useCallback(async () => {
    if (!renameModal.revisionId) return;
    try {
      await renameRevision(renameModal.revisionId, renameModal.name || '');
    } catch (e) {
      console.error('Rename failed', e);
    } finally {
      setRenameModal({ open: false, revisionId: undefined, name: '' });
      // refresh list
      if (revisionsOpen && screenplayId) {
        setLoadingRevisions(true);
        try {
          const revs: any = await getScreenplayRevisions(screenplayId);
          setRevisions(revs || []);
        } finally { setLoadingRevisions(false); }
      }
    }
  }, [renameModal, revisionsOpen, screenplayId]);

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
    setToast({ type: 'success', message: 'Saved' });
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
    <EditorShell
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
          // Serialize editor content to HTML using our block formatting
          const nodes = editor.children as any[];
          const htmlParts: string[] = [];
          htmlParts.push('<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + (screenName || '') + '</title>');
          // basic styles similar to editor
          htmlParts.push('<style>body{font-family: "Courier Prime", Courier, monospace; padding:40px; color:#111} .scene{font-weight:700; text-transform:uppercase; margin:28px 0} .action{margin:12px 0; white-space:pre-wrap} .character{text-align:center; text-transform:uppercase; margin-top:12px; font-weight:600} .parenthetical{text-align:center; font-style:italic; color:#333} .dialogue{margin-left:40px; margin-right:40px} .transition{text-transform:uppercase; font-weight:600; margin:8px 0; text-align:right}</style>');
          htmlParts.push('</head><body>');

          if (opts.includeTitlePage) {
            htmlParts.push('<div style="text-align:center; margin-top:120px;"><h1>' + (screenName || '') + '</h1></div>');
          }

          // Use persisted scene labels from nodes
          for (let i = 0; i < nodes.length; i++) {
            const n = nodes[i];
            const t = n.type;
            const text = (n.children || []).map((c: any) => c.text).join('\n');
            if (t === 'scene') {
              const label = n.sceneLabel || '';
              htmlParts.push('<div class="scene"><span style="float:left; width:50px; text-align:right; color:#666; font-family:monospace;">' + escapeHtml(label) + '</span>' + escapeHtml(text) + '</div>');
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

          htmlParts.push('</body></html>');

          const finalHtml = htmlParts.join('\n');

          const win = window.open('', '_blank', 'width=900,height=1200');
          if (!win) throw new Error('Unable to open print window');
          win.document.open();
          win.document.write(finalHtml);
          win.document.close();
          // Wait a bit for styles to apply
          setTimeout(() => {
            try { win.focus(); win.print(); } catch (e) { console.error(e); }
          }, 500);
        } catch (e) {
          console.error('Download failed', e);
        }
      }}
      onRevisionAction={handleRevisionAction}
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
        <div className="mx-auto w-full max-w-3xl px-4 sm:px-8 lg:px-20">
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
          <div className="mt-6 flex justify-end gap-3">
            <button onClick={() => setRenameModal({ open: false, revisionId: undefined, name: '' })} className="px-4 py-2 border rounded">Cancel</button>
            <button onClick={confirmRename} className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">Save</button>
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
    {toast ? (
      <div className={`fixed right-6 top-46 z-50 px-6 py-2 rounded shadow-md ${toast.type === 'success' ? 'bg-blue-500 text-white' : 'bg-red-600 text-white'}`}>
        <Image src={toast.type === 'success' ? '/s5.svg' : '/script/sync.svg'} alt={toast.type} width={16} height={16} className="inline mr-2 mb-1" /> 
        {toast.message}
      </div>
    ) : null}
    </>
  );
};