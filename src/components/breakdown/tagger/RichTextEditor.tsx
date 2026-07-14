'use client';

import React, { useCallback, useMemo, useState } from 'react';
import { createEditor, Descendant, Editor, Element as SlateElement, Transforms, Text } from 'slate';
import { Slate, Editable, withReact, RenderLeafProps, RenderElementProps, RenderPlaceholderProps, useSlate, useSlateStatic } from 'slate-react';
import { withHistory } from 'slate-history';
import { Bold, Italic, Underline, Strikethrough, List, ListOrdered, AlignLeft, AlignCenter, AlignRight, Link, Image, ChevronDown } from 'lucide-react';
import { TEXT_COLORS, COLOR_NAMES } from '@/lib/textEditorColors';

// ── Types ──────────────────────────────────────────────────────────────────────

type MarkFormat = 'bold' | 'italic' | 'underline' | 'strikethrough';
type BlockFormat = 'paragraph' | 'bulleted-list' | 'numbered-list' | 'list-item' | 'heading-one' | 'heading-two' | 'heading-three' | 'code';
type AlignValue = 'left' | 'center' | 'right';

type CustomText = {
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  color?: string;
};

type CustomElement = {
  type: BlockFormat;
  align?: AlignValue;
  children: CustomText[] | CustomElement[];
};

declare module 'slate' {
  interface CustomTypes {
    Element: CustomElement;
    Text: CustomText;
  }
}

const TEXT_STYLE_LABELS: Record<string, string> = {
  paragraph: 'Body',
  'heading-one': 'Title',
  'heading-two': 'Heading',
  'heading-three': 'Subheading',
  code: 'Monostyled',
};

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
      className={`p-1.5 rounded hover:bg-gray-100 transition-colors ${active ? 'bg-gray-200 text-gray-900' : 'text-gray-500'}`}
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
      className={`p-1.5 rounded hover:bg-gray-100 transition-colors ${active ? 'bg-gray-200 text-gray-900' : 'text-gray-500'}`}
    >
      <Icon size={14} />
    </button>
  );
}

function ColorButton() {
  const editor = useSlateStatic();
  const [open, setOpen] = useState(false);
  const [activeColor, setActiveColor] = useState('#3b82f6');

  const applyColor = (color: string) => {
    setActiveColor(color);
    setOpen(false);
    Editor.addMark(editor, 'color', color);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onMouseDown={e => { e.preventDefault(); setOpen(v => !v); }}
        className="flex items-center gap-1 px-2 py-1 rounded hover:bg-gray-100 transition-colors"
      >
        <span className="font-bold text-sm" style={{ color: activeColor, textDecoration: 'underline', textDecorationColor: activeColor }}>A</span>
        <span className="text-xs text-gray-600">{COLOR_NAMES[activeColor] ?? 'Color'}</span>
        <ChevronDown className="w-3 h-3 text-gray-400" />
      </button>
      {open && (
        <div className="absolute left-0 top-full mt-1 z-30 bg-white border border-gray-200 rounded-xl shadow-lg p-3 w-44">
          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Text Color</p>
          <div className="grid grid-cols-6 gap-1.5">
            {TEXT_COLORS.map(c => (
              <button
                key={c}
                type="button"
                onMouseDown={e => { e.preventDefault(); applyColor(c); }}
                className={`w-5 h-5 rounded-full border-2 hover:scale-110 transition-transform ${activeColor === c ? 'border-gray-400 scale-110' : 'border-transparent'}`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function TextStyleButton() {
  const editor = useSlate();
  const [open, setOpen] = useState(false);

  const getCurrentStyle = (): string => {
    const [match] = Editor.nodes(editor, {
      match: n => !Editor.isEditor(n) && SlateElement.isElement(n),
    });
    if (match) return TEXT_STYLE_LABELS[(match[0] as CustomElement).type] ?? 'Body';
    return 'Body';
  };

  const applyStyle = (type: BlockFormat) => {
    setOpen(false);
    Transforms.unwrapNodes(editor, {
      match: n => !Editor.isEditor(n) && SlateElement.isElement(n) && LIST_TYPES.includes(n.type as BlockFormat),
      split: true,
    });
    Transforms.setNodes<SlateElement>(editor, { type });
  };

  const styles: Array<{ label: string; type: BlockFormat }> = [
    { label: 'Title', type: 'heading-one' },
    { label: 'Heading', type: 'heading-two' },
    { label: 'Subheading', type: 'heading-three' },
    { label: 'Body', type: 'paragraph' },
    { label: 'Monostyled', type: 'code' },
  ];

  return (
    <div className="relative">
      <button
        type="button"
        onMouseDown={e => { e.preventDefault(); setOpen(v => !v); }}
        className="flex items-center gap-1 px-2 py-1 rounded hover:bg-gray-100 transition-colors"
      >
        <span className="font-bold text-gray-700 text-sm">T</span>
        <ChevronDown className="w-3 h-3 text-gray-400" />
      </button>
      {open && (
        <div className="absolute left-0 top-full mt-1 z-30 bg-white border border-gray-200 rounded-xl shadow-lg py-1 w-36">
          {styles.map(s => {
            const current = getCurrentStyle();
            return (
              <button
                key={s.type}
                type="button"
                onMouseDown={e => { e.preventDefault(); applyStyle(s.type); }}
                className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 flex items-center justify-between ${current === s.label ? 'text-blue-600 font-semibold' : 'text-gray-700'}`}
              >
                {s.label}
                {current === s.label && (
                  <svg className="w-3.5 h-3.5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function AlignButton({ align, icon: Icon }: { align: AlignValue; icon: React.ElementType }) {
  const editor = useSlate();
  const isActive = (() => {
    const [match] = Editor.nodes(editor, {
      match: n => !Editor.isEditor(n) && SlateElement.isElement(n),
    });
    return match ? (match[0] as CustomElement).align === align : align === 'left';
  })();

  return (
    <button
      type="button"
      onMouseDown={e => { e.preventDefault(); Transforms.setNodes<SlateElement>(editor, { align }); }}
      className={`p-1.5 rounded hover:bg-gray-100 transition-colors ${isActive ? 'bg-gray-200 text-gray-900' : 'text-gray-500'}`}
    >
      <Icon size={14} />
    </button>
  );
}

function LinkButton() {
  const editor = useSlateStatic();
  return (
    <button
      type="button"
      onMouseDown={e => {
        e.preventDefault();
        const url = window.prompt('Enter URL');
        if (!url) return;
        const { selection } = editor;
        if (!selection) return;
        Transforms.wrapNodes(editor, { type: 'paragraph', children: [] } as unknown as SlateElement, { split: true });
        Editor.addMark(editor, 'color', '#3b82f6');
        Editor.addMark(editor, 'underline', true);
      }}
      className="p-1.5 rounded hover:bg-gray-100 text-gray-500 transition-colors"
    >
      <Link size={14} />
    </button>
  );
}

function ImageButton() {
  const editor = useSlateStatic();
  return (
    <button
      type="button"
      onMouseDown={e => {
        e.preventDefault();
        const url = window.prompt('Enter image URL');
        if (!url) return;
        Transforms.insertNodes(editor, { type: 'paragraph', children: [{ text: `[image: ${url}]` }] });
      }}
      className="p-1.5 rounded hover:bg-gray-100 text-gray-500 transition-colors"
    >
      <Image size={14} />
    </button>
  );
}

function Divider() {
  return <div className="w-px h-4 bg-gray-300 mx-0.5 self-center" />;
}

function Toolbar({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-1 border-b border-gray-200 bg-white flex-wrap ${className || 'px-3 py-1.5'}`}>
      <TextStyleButton />
      <ColorButton />
      <Divider />
      <MarkButton format="bold" icon={Bold} />
      <MarkButton format="italic" icon={Italic} />
      <MarkButton format="underline" icon={Underline} />
      <MarkButton format="strikethrough" icon={Strikethrough} />
      <Divider />
      <BlockButton format="bulleted-list" icon={List} />
      <BlockButton format="numbered-list" icon={ListOrdered} />
      <Divider />
      <AlignButton align="center" icon={AlignCenter} />
      <AlignButton align="left" icon={AlignLeft} />
      <AlignButton align="right" icon={AlignRight} />
      <Divider />
      <LinkButton />
      <ImageButton />
    </div>
  );
}

// ── Leaf & Element renderers ───────────────────────────────────────────────────

function Leaf({ attributes, children, leaf }: RenderLeafProps) {
  if (leaf.bold) children = <strong>{children}</strong>;
  if (leaf.italic) children = <em>{children}</em>;
  if (leaf.underline) children = <u>{children}</u>;
  if (leaf.strikethrough) children = <s>{children}</s>;
  return <span {...attributes} style={leaf.color ? { color: leaf.color } : undefined}>{children}</span>;
}

function Element({ attributes, children, element }: RenderElementProps) {
  const align = (element as CustomElement).align;
  const style = align ? { textAlign: align } : undefined;
  switch (element.type) {
    case 'heading-one':
      return <h1 {...attributes} style={style} className="text-2xl font-bold mb-1 min-h-[1.25rem]">{children}</h1>;
    case 'heading-two':
      return <h2 {...attributes} style={style} className="text-xl font-bold mb-1 min-h-[1.25rem]">{children}</h2>;
    case 'heading-three':
      return <h3 {...attributes} style={style} className="text-lg font-semibold mb-1 min-h-[1.25rem]">{children}</h3>;
    case 'code':
      return <pre {...attributes} style={style} className="font-mono bg-gray-50 rounded px-2 py-1 text-sm min-h-[1.25rem]">{children}</pre>;
    case 'bulleted-list':
      return <ul {...attributes} className="list-disc pl-5 space-y-0.5">{children}</ul>;
    case 'numbered-list':
      return <ol {...attributes} className="list-decimal pl-5 space-y-0.5">{children}</ol>;
    case 'list-item':
      return <li {...attributes} style={style}>{children}</li>;
    default:
      return <p {...attributes} style={style} className="min-h-[1.25rem]">{children}</p>;
  }
}

// ── Main component ─────────────────────────────────────────────────────────────

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  className?: string;
  toolbarClassName?: string;
  editorClassName?: string;
  rows?: number;
}

export function RichTextEditor({ value, onChange, onBlur, placeholder, className = '', toolbarClassName, editorClassName, rows = 3 }: RichTextEditorProps) {
  const editor = useMemo(() => withHistory(withReact(createEditor())), []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const initialValue = useMemo(() => deserialize(value), []); // intentionally no dep — Slate owns state after mount

  const renderLeaf = useCallback((props: RenderLeafProps) => <Leaf {...props} />, []);
  const renderElement = useCallback((props: RenderElementProps) => <Element {...props} />, []);
  const renderPlaceholder = useCallback(({ attributes, children }: RenderPlaceholderProps) => (
    <span
      {...attributes}
      style={{
        ...attributes.style,
        position: 'static',
        top: undefined,
        display: 'inline',
        width: 'auto',
        maxWidth: 'none',
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </span>
  ), []);

  const handleChange = useCallback((nodes: Descendant[]) => {
    const isAstChange = editor.operations.some(op => op.type !== 'set_selection');
    if (isAstChange) onChange(serialize(nodes));
  }, [editor, onChange]);

  const minHeight = `${rows * 1.75}rem`;

  return (
    <Slate
      editor={editor}
      initialValue={initialValue}
      onChange={handleChange}
    >
      <div className={`bg-white rounded-md text-sm overflow-hidden ${className}`}>
        <Toolbar className={toolbarClassName} />
        <Editable
          renderLeaf={renderLeaf}
          renderPlaceholder={renderPlaceholder}
          renderElement={renderElement}
          placeholder={placeholder}
          onBlur={onBlur}
          style={{ minHeight }}
          className={`relative ${editorClassName ?? 'px-4 py-2 outline-none'}`}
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
