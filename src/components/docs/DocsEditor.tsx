"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import { Loader2, Search, ChevronsRight } from "lucide-react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { TextStyle } from "@tiptap/extension-text-style";
import { Color } from "@tiptap/extension-color";
import { FontFamily } from "@tiptap/extension-font-family";
import TiptapImage from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import { FontSize } from "./fontSize";
import { TextAlign } from "@/components/common/richtext/textAlign";
import { RichTextToolbar } from "@/components/common/richtext/RichTextToolbar";

interface DocsEditorProps {
  /** Document id - switching it resets the editor content. Null = no doc. */
  docId: string | null;
  /** Initial HTML content for the document. */
  content: string;
  editable: boolean;
  loading?: boolean;
  /** Fired (with HTML) whenever the document changes. */
  onChange: (html: string) => void;
  /** Folder-structure sidebar (overlays the page; hidden when collapsed). */
  sidebar: ReactNode;
  /** Document chrome (name + action icons) - the second strip. */
  header: ReactNode;
  /** Shown in the page area when no document is selected. */
  emptyState: ReactNode;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  search: string;
  onSearchChange: (value: string) => void;
}

/**
 * Editor region for the Docs workspace. Mirrors the Screenwrite layout:
 * a toolbar strip (toggle + search + formatting), a document-name strip, and
 * a centered document "page". The folder sidebar overlays the page area, so
 * opening/closing it never reflows or recenters the page.
 */
export function DocsEditor({
  docId,
  content,
  editable,
  loading,
  onChange,
  sidebar,
  header,
  emptyState,
  collapsed,
  onToggleCollapsed,
  search,
  onSearchChange,
}: DocsEditorProps) {
  const [lineHeight, setLineHeight] = useState("1.5");

  const editor = useEditor({
    immediatelyRender: false,
    editable,
    extensions: [
      StarterKit.configure({
        link: {
          openOnClick: false,
          HTMLAttributes: { class: "text-blue-600 underline" },
        },
      }),
      TextStyle,
      FontSize,
      TextAlign,
      Color,
      FontFamily,
      TiptapImage.configure({ HTMLAttributes: { class: "max-w-full rounded" } }),
      Placeholder.configure({ placeholder: "Start writing your document…" }),
    ],
    content: content || "",
    editorProps: {
      attributes: {
        class: "richtext-content max-w-none min-h-full flex-1 focus:outline-none",
      },
    },
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });

  // Reset content when the active document changes.
  useEffect(() => {
    if (!editor) return;
    const next = content || "";
    if (editor.getHTML() !== next) {
      editor.commands.setContent(next, { emitUpdate: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [docId, editor]);

  // Keep editability in sync with the lock toggle / selection.
  useEffect(() => {
    editor?.setEditable(editable);
  }, [editable, editor]);

  return (
    <div className="flex h-full flex-col bg-[#f6f7fb]">
      {/* Strip 1 - toggle + search + formatting toolbar */}
      <div className="flex items-center gap-3 border-b border-gray-200 bg-white px-3 py-2">
        <button
          type="button"
          aria-label={collapsed ? "Show folders" : "Hide folders"}
          aria-pressed={!collapsed}
          onClick={onToggleCollapsed}
          className="shrink-0 cursor-pointer rounded-md p-1 transition-colors duration-200 hover:bg-gray-100"
        >
          <Image src="/script/toggle.svg" alt="Toggle folders" width={20} height={20} />
        </button>

        <div className="flex w-44 shrink-0 items-center gap-2 rounded-lg bg-gray-100 px-3 py-1.5 sm:w-56">
          <Search size={15} className="shrink-0 text-gray-400" />
          <input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search"
            className="min-w-0 flex-1 bg-transparent text-sm text-gray-700 placeholder:text-gray-400 outline-none"
          />
        </div>

        <span className="h-6 w-px shrink-0 bg-gray-200" />

        {/* No overflow clip here - the toolbar's Tt / colour dropdowns are
            absolutely positioned and were being cut off by an earlier
            `overflow-x-auto`. The toolbar wraps instead. */}
        <div className="min-w-0 flex-1">
          <RichTextToolbar
            editor={editor}
            disabled={!editable}
            lineHeight={lineHeight}
            onLineHeightChange={setLineHeight}
          />
        </div>
      </div>

      {/* Body - the document column always spans the full width and stays
          centered. The folder sidebar OVERLAYS the left gutter (absolute), so
          opening/closing it never reflows or recenters the page. */}
      <div className="relative flex min-h-0 flex-1">
        {collapsed ? (
          // Collapsed: a thin left rail stays in place with an expand arrow, so
          // the folder structure is always one click away (never fully gone).
          <div className="flex w-10 shrink-0 flex-col items-center border-r border-gray-200 bg-white pt-3">
            <button
              type="button"
              aria-label="Show folders"
              onClick={onToggleCollapsed}
              className="rounded-md p-1.5 text-gray-500 transition-colors hover:bg-gray-100"
            >
              <ChevronsRight size={18} />
            </button>
          </div>
        ) : (
          <div className="absolute inset-y-0 left-0 z-20">{sidebar}</div>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Strip 2 - document name + actions, aligned to the page width so
              the name sits at the page's left edge and the actions at its right. */}
          <div className="shrink-0 px-2 pt-1 sm:px-4">
            <div className="mx-auto w-full max-w-[820px]">{header}</div>
          </div>

          {loading ? (
            <div className="flex flex-1 items-center justify-center text-gray-400">
              <Loader2 className="animate-spin" />
            </div>
          ) : docId ? (
            <div className="flex-1 overflow-auto px-2 pb-8 pt-2 sm:px-4">
              <div
                className="mx-auto flex min-h-[calc(100vh-210px)] w-full max-w-[820px] flex-col rounded-sm bg-white px-8 py-12 shadow-sm sm:px-16 sm:py-16"
                style={{ lineHeight }}
              >
                <EditorContent
                  editor={editor}
                  className="flex flex-1 flex-col [&>div]:flex-1"
                />
              </div>
            </div>
          ) : (
            <div className="flex flex-1 items-center justify-center">
              {emptyState}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
