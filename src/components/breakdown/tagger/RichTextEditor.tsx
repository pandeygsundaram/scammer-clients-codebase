'use client';

import React, { useCallback, useMemo } from 'react';
import { createEditor, Descendant, Editor, Element as SlateElement, Transforms, Text } from 'slate';
import { Slate, Editable, withReact, RenderLeafProps, RenderElementProps, useSlate } from 'slate-react';
import { withHistory } from 'slate-history';
import { Bold, Italic, Underline, Highlighter, List, ListOrdered } from 'lucide-react';

// ── Types ──────────────────────────────────────────────────────────────────────

type MarkFormat = 'bold' | 'italic' | 'underline' | 'highlight';
type BlockFormat = 'paragraph' | 'bulleted-list' | 'numbered-list' | 'list-item';

type CustomText = {
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  highlight?: boolean;
};

type CustomElement = {
  type: BlockFormat;
  children: CustomText[] | CustomElement[];
};

declare module 'slate' {
  interface CustomTypes {
    Element: CustomElement;
    Text: CustomText;
  }
}

// ── Serialization ──────────────────────────────────────────────────────────────

function deserialize(value: unknown): Descendant[] {
  const str = typeof value === 'string' ? value : '';
  if (!str.trim()) {
    return [{ type: 'paragraph', children: [{ text: '' }] }];
  }
  return str.split('\n').map((line) => ({
    type: 'paragraph' as const,
    children: [{ text: line }],
  }));
}

function serialize(nodes: Descendant[]): string {
  return nodes
    .map((node) => {
      if (Text.isText(node)) return node.text;
      const el = node as CustomElement;
      if (el.type === 'bulleted-list' || el.type === 'numbered-list') {
        return (el.children as CustomElement[])
          .map((item) => item.children.map((c) => (c as CustomText).text).join(''))
          .join('\n');
      }
      return (el.children as CustomText[]).map((c) => c.text ?? '').join('');
    })
    .join('\n');
}

// ── Helpers ────────────────────────────────────────────────────────────────────

function isMarkActive(editor: Editor, format: MarkFormat): boolean {
  const marks = Editor.marks(editor);
  return marks ? marks[format] === true : false;
}

function toggleMark(editor: Editor, format: MarkFormat) {
  if (isMarkActive(editor, format)) {
    Editor.removeMark(editor, format);
  } else {
    Editor.addMark(editor, format, true);
  }
}

const LIST_TYPES: BlockFormat[] = ['bulleted-list', 'numbered-list'];

function isBlockActive(editor: Editor, format: BlockFormat): boolean {
  const [match] = Editor.nodes(editor, {
    match: (n) => !Editor.isEditor(n) && SlateElement.isElement(n) && n.type === format,
  });
  return !!match;
}

function toggleBlock(editor: Editor, format: BlockFormat) {
  const isActive = isBlockActive(editor, format);
  const isList = LIST_TYPES.includes(format);

  Transforms.unwrapNodes(editor, {
    match: (n) =>
      !Editor.isEditor(n) &&
      SlateElement.isElement(n) &&
      LIST_TYPES.includes(n.type as BlockFormat),
    split: true,
  });

  Transforms.setNodes<SlateElement>(editor, {
    type: isActive ? 'paragraph' : isList ? 'list-item' : format,
  });

  if (!isActive && isList) {
    Transforms.wrapNodes(editor, { type: format, children: [] });
  }
}

// ── Toolbar ────────────────────────────────────────────────────────────────────

function MarkButton({ format, icon: Icon }: { format: MarkFormat; icon: React.ElementType }) {
  const editor = useSlate();
  const active = isMarkActive(editor, format);
  return (
    <button
      type="button"
      onMouseDown={(e) => { e.preventDefault(); toggleMark(editor, format); }}
      className={`p-1 rounded hover:bg-gray-100 transition-colors ${active ? 'bg-gray-200 text-gray-900' : 'text-gray-500'}`}
    >
      <Icon size={14} />
    </button>
  );
}

function BlockButton({ format, icon: Icon }: { format: BlockFormat; icon: React.ElementType }) {
  const editor = useSlate();
  const active = isBlockActive(editor, format);
  return (
    <button
      type="button"
      onMouseDown={(e) => { e.preventDefault(); toggleBlock(editor, format); }}
      className={`p-1 rounded hover:bg-gray-100 transition-colors ${active ? 'bg-gray-200 text-gray-900' : 'text-gray-500'}`}
    >
      <Icon size={14} />
    </button>
  );
}

function Toolbar() {
  return (
    <div className="flex gap-0.5 px-2 py-1 border-b border-gray-200 bg-gray-100">
      <MarkButton format="bold" icon={Bold} />
      <MarkButton format="italic" icon={Italic} />
      <MarkButton format="underline" icon={Underline} />
      <MarkButton format="highlight" icon={Highlighter} />
      <div className="w-px bg-gray-200 mx-1" />
      <BlockButton format="bulleted-list" icon={List} />
      <BlockButton format="numbered-list" icon={ListOrdered} />
    </div>
  );
}

// ── Leaf & Element renderers ───────────────────────────────────────────────────

function Leaf({ attributes, children, leaf }: RenderLeafProps) {
  if (leaf.bold) children = <strong>{children}</strong>;
  if (leaf.italic) children = <em>{children}</em>;
  if (leaf.underline) children = <u>{children}</u>;
  if (leaf.highlight) children = <mark className="bg-yellow-200 rounded-sm px-0.5">{children}</mark>;
  return <span {...attributes}>{children}</span>;
}

function Element({ attributes, children, element }: RenderElementProps) {
  switch (element.type) {
    case 'bulleted-list':
      return <ul {...attributes} className="list-disc pl-5 space-y-0.5">{children}</ul>;
    case 'numbered-list':
      return <ol {...attributes} className="list-decimal pl-5 space-y-0.5">{children}</ol>;
    case 'list-item':
      return <li {...attributes}>{children}</li>;
    default:
      return <p {...attributes} className="min-h-[1.25rem]">{children}</p>;
  }
}

// ── Main component ─────────────────────────────────────────────────────────────

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  className?: string;
  rows?: number;
}

export function RichTextEditor({ value, onChange, onBlur, placeholder, className = '', rows = 3 }: RichTextEditorProps) {
  const editor = useMemo(() => withHistory(withReact(createEditor())), []);

  const initialValue = useMemo(() => deserialize(value), []);

  const renderLeaf = useCallback((props: RenderLeafProps) => <Leaf {...props} />, []);
  const renderElement = useCallback((props: RenderElementProps) => <Element {...props} />, []);

  const minHeight = `${rows * 1.75}rem`;

  return (
    <Slate
      editor={editor}
      initialValue={initialValue}
      onChange={(nodes) => {
          const isAstChange = editor.operations.some(op => op.type !== 'set_selection');
          if (isAstChange) onChange(serialize(nodes));
        }}
    >
      <div className={`border border-input bg-white rounded-md text-sm overflow-hidden focus-within:ring-1 focus-within:ring-ring ${className}`}>
        <Toolbar />
        <Editable
          renderLeaf={renderLeaf}
          renderElement={renderElement}
          placeholder={placeholder}
          onBlur={onBlur}
          style={{ minHeight }}
          className="px-4 py-3 outline-none"
          onKeyDown={(e) => {
            if (e.ctrlKey || e.metaKey) {
              if (e.key === 'b') { e.preventDefault(); toggleMark(editor, 'bold'); }
              if (e.key === 'i') { e.preventDefault(); toggleMark(editor, 'italic'); }
              if (e.key === 'u') { e.preventDefault(); toggleMark(editor, 'underline'); }
            }
          }}
        />
      </div>
    </Slate>
  );
}
