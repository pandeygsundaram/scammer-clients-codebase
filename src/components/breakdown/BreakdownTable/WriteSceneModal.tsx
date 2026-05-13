'use client';

import React, { useMemo, useCallback, useState } from 'react';
import { createEditor, Descendant, Transforms, Editor, Element as SlateElement } from 'slate';
import { Slate, Editable, withReact, RenderElementProps, useSlate } from 'slate-react';
import { withHistory } from 'slate-history';
import Image from 'next/image';
import { X, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { v4 as uuidv4 } from 'uuid';

type BlockType = 'scene' | 'action' | 'character' | 'parenthetical' | 'dialogue' | 'transition' | 'general';

const BLOCK_TYPES: BlockType[] = ['scene', 'action', 'character', 'parenthetical', 'dialogue', 'transition', 'general'];
const SCRIPT_FONT = '"Courier Prime", Courier, monospace';

declare module 'slate' {
  interface CustomTypes {
    Element: { type: BlockType; id: string; sceneLabel?: string; children: { text: string }[] };
    Text: { text: string };
  }
}

// ── Block renderer ────────────────────────────────────────────────────────────

function SceneBlock({ attributes, children, element, sceneNumber }: RenderElementProps & { sceneNumber: number }) {
  const label = (element as any).sceneLabel || String(sceneNumber);
  return (
    <div className="relative flex items-start mt-8 mb-4 tracking-wider" style={{ fontFamily: SCRIPT_FONT, lineHeight: 1 }}>
      <span className="absolute left-[-48px] top-0 text-black font-mono w-12 text-right select-none text-sm">{label}</span>
      <div {...attributes} className="flex-1 uppercase font-bold text-black px-2 min-h-[32px]">{children}</div>
      <span className="absolute right-[-48px] top-0 text-black font-mono w-12 text-left select-none text-sm">{label}</span>
    </div>
  );
}

function ElementRenderer({ attributes, children, element, sceneNumber }: RenderElementProps & { sceneNumber: number }) {
  const base = { fontFamily: SCRIPT_FONT, lineHeight: '1' as const };
  switch (element.type) {
    case 'scene':
      return <SceneBlock attributes={attributes} children={children} element={element} sceneNumber={sceneNumber} />;
    case 'action':
      return (
        <div {...attributes} className="mb-4 flex items-start" style={base}>
          <span className="select-none mr-1 -ml-4 flex-shrink-0 text-gray-400">»</span>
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
        <div {...attributes} className="text-sm text-center mb-1 italic mx-auto max-w-md" style={base}>
          <span className="select-none">(</span>{children}<span className="select-none">)</span>
        </div>
      );
    case 'dialogue':
      return (
        <div {...attributes} className="text-left mb-4 px-8 sm:px-28" style={base}>{children}</div>
      );
    case 'transition':
      return (
        <div {...attributes} className="uppercase text-right mb-4 mt-4 font-medium tracking-wide px-6 sm:px-16" style={base}>
          {children}
        </div>
      );
    default:
      return <div {...attributes} className="mb-4 px-2" style={base}>{children}</div>;
  }
}

// ── Toolbar button ─────────────────────────────────────────────────────────────

function ToolbarButton({ type, active, onClick }: { type: BlockType; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative flex items-center justify-center p-1.5 cursor-pointer rounded-lg transition-colors duration-150 ${active ? 'bg-blue-50' : 'hover:bg-gray-100'}`}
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

// ── Block type toggle helper ──────────────────────────────────────────────────

function setBlockType(editor: Editor, type: BlockType) {
  Transforms.setNodes(editor, { type } as Partial<SlateElement>);
}

function getActiveBlockType(editor: Editor): BlockType {
  const [match] = Editor.nodes(editor, {
    match: n => !Editor.isEditor(n) && SlateElement.isElement(n),
  });
  if (match) return (match[0] as any).type as BlockType;
  return 'general';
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

  const initialValue: Descendant[] = useMemo(() => [
    { type: 'scene', id: uuidv4(), sceneLabel: String(sceneNumber), children: [{ text: '' }] } as any,
  ], [sceneNumber]);

  const renderElement = useCallback(
    (props: RenderElementProps) => <ElementRenderer {...props} sceneNumber={sceneNumber} />,
    [sceneNumber]
  );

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
                }}
              />
            ))}
          </div>

          <button onClick={onClose} className="p-1.5 rounded hover:bg-gray-100 text-gray-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Editor area */}
        <div className="flex-1 overflow-y-auto bg-[#eef0f3]">
          <div className="flex justify-center py-8 px-16">
            <div className="bg-white w-full max-w-[680px] min-h-[500px] px-14 py-10 shadow-sm">
              <Slate
                editor={editor}
                initialValue={initialValue}
                onChange={() => setActiveType(getActiveBlockType(editor))}
              >
                <Editable
                  renderElement={renderElement}
                  placeholder="Enter scene content"
                  className="outline-none min-h-[400px]"
                  style={{ fontFamily: SCRIPT_FONT }}
                  onKeyDown={(e) => {
                    if (e.altKey) {
                      const map: Record<string, BlockType> = {
                        s: 'scene', a: 'action', c: 'character',
                        p: 'parenthetical', d: 'dialogue', t: 'transition', g: 'general',
                      };
                      const type = map[e.key.toLowerCase()];
                      if (type) {
                        e.preventDefault();
                        setBlockType(editor, type);
                        setActiveType(type);
                      }
                    }
                  }}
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
