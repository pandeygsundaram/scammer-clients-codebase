'use client';

import React, { useEffect, useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import TiptapImage from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import { TextAlign } from '@/components/common/richtext/textAlign';
import { RichTextToolbar } from '@/components/common/richtext/RichTextToolbar';
import { textToHtml } from '@/lib/richText';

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

/**
 * Rich-text editor for scene / breakdown notes. Shares its toolbar, extension
 * set and content styles with the Docs editor, so formatting behaves the same
 * in both places.
 *
 * `value` is HTML. Legacy notes were stored as plain text, so anything that
 * doesn't look like HTML is converted on the way in (see `textToHtml`).
 */
export function RichTextEditor({
  value,
  onChange,
  onBlur,
  placeholder,
  className = '',
  toolbarClassName,
  editorClassName,
  rows = 3,
}: RichTextEditorProps) {
  // Tracks what this editor last emitted, so the value/editor sync effect below
  // can tell an external change from an echo of the user's own typing.
  const lastEmitted = useRef<string | null>(null);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        link: {
          openOnClick: false,
          HTMLAttributes: { class: 'text-blue-600 underline' },
        },
      }),
      TextStyle,
      TextAlign,
      Color,
      TiptapImage.configure({ HTMLAttributes: { class: 'max-w-full rounded' } }),
      Placeholder.configure({ placeholder: placeholder ?? '' }),
    ],
    content: textToHtml(value),
    editorProps: {
      attributes: {
        class: `richtext-content focus:outline-none ${editorClassName ?? 'px-4 py-2'}`,
      },
    },
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      lastEmitted.current = html;
      onChange(html);
    },
    onBlur: () => onBlur?.(),
  });

  // Pull in changes that came from outside (e.g. a different note was loaded).
  useEffect(() => {
    if (!editor) return;
    const next = textToHtml(value);
    if (next === lastEmitted.current || next === editor.getHTML()) return;
    editor.commands.setContent(next, { emitUpdate: false });
  }, [value, editor]);

  return (
    <div className={`bg-white rounded-md text-sm ${className}`}>
      <RichTextToolbar editor={editor} className={toolbarClassName} />
      <EditorContent
        editor={editor}
        style={{ minHeight: `${rows * 1.75}rem` }}
        className="[&>div]:min-h-full"
      />
    </div>
  );
}
