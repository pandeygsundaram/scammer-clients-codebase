"use client";

import { useState } from "react";
import type { Editor } from "@tiptap/react";
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  Code,
  Eraser,
  List,
  ListOrdered,
  Link as LinkIcon,
  Image as ImageIcon,
  Code2,
  Quote,
  Minus,
  Plus,
  ChevronDown,
} from "lucide-react";

const FONT_FAMILIES = [
  "Arial",
  "Georgia",
  "Courier New",
  "Times New Roman",
  "Verdana",
];

const LINE_HEIGHTS = ["1", "1.15", "1.5", "2"];

interface DocsToolbarProps {
  editor: Editor | null;
  disabled?: boolean;
  lineHeight: string;
  onLineHeightChange: (value: string) => void;
}

export function DocsToolbar({
  editor,
  disabled,
  lineHeight,
  onLineHeightChange,
}: DocsToolbarProps) {
  const [fontSize, setFontSize] = useState(16);

  if (!editor) return null;

  const applyFontSize = (size: number) => {
    const clamped = Math.max(8, Math.min(96, size));
    setFontSize(clamped);
    editor.chain().focus().setFontSize(`${clamped}px`).run();
  };

  const promptLink = () => {
    const previous = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Enter URL", previous ?? "https://");
    if (url === null) return;
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: url })
      .run();
  };

  const promptImage = () => {
    const url = window.prompt("Image URL", "https://");
    if (url) editor.chain().focus().setImage({ src: url }).run();
  };

  return (
    <div
      className={`flex flex-wrap items-center gap-1 border-b border-gray-200 bg-white px-3 py-2 ${
        disabled ? "pointer-events-none opacity-50" : ""
      }`}
    >
      {/* Font family */}
      <Select
        value={editor.getAttributes("textStyle").fontFamily ?? "Arial"}
        onChange={(v) => editor.chain().focus().setFontFamily(v).run()}
        options={FONT_FAMILIES}
        width="w-28"
      />

      <Divider />

      {/* Font size stepper */}
      <div className="flex items-center rounded-md border border-gray-200">
        <IconBtn label="Decrease font size" onClick={() => applyFontSize(fontSize - 1)}>
          <Minus size={14} />
        </IconBtn>
        <input
          aria-label="Font size"
          className="w-9 border-x border-gray-200 bg-transparent text-center text-sm outline-none"
          value={fontSize}
          onChange={(e) => {
            const n = Number(e.target.value);
            if (!Number.isNaN(n)) setFontSize(n);
          }}
          onBlur={(e) => applyFontSize(Number(e.target.value) || fontSize)}
        />
        <IconBtn label="Increase font size" onClick={() => applyFontSize(fontSize + 1)}>
          <Plus size={14} />
        </IconBtn>
      </div>

      <Divider />

      {/* Line height */}
      <Select
        value={lineHeight}
        onChange={onLineHeightChange}
        options={LINE_HEIGHTS}
        width="w-16"
      />

      {/* Text color */}
      <label className="relative ml-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-md hover:bg-gray-100">
        <span className="text-sm font-semibold">A</span>
        <span
          className="absolute bottom-1 h-1 w-4 rounded"
          style={{
            backgroundColor:
              (editor.getAttributes("textStyle").color as string) ?? "#111827",
          }}
        />
        <input
          type="color"
          className="absolute inset-0 cursor-pointer opacity-0"
          value={(editor.getAttributes("textStyle").color as string) ?? "#111827"}
          onChange={(e) => editor.chain().focus().setColor(e.target.value).run()}
        />
      </label>

      <Divider />

      <ToggleBtn label="Bold" active={editor.isActive("bold")} onClick={() => editor.chain().focus().toggleBold().run()}>
        <Bold size={16} />
      </ToggleBtn>
      <ToggleBtn label="Italic" active={editor.isActive("italic")} onClick={() => editor.chain().focus().toggleItalic().run()}>
        <Italic size={16} />
      </ToggleBtn>
      <ToggleBtn label="Underline" active={editor.isActive("underline")} onClick={() => editor.chain().focus().toggleUnderline().run()}>
        <UnderlineIcon size={16} />
      </ToggleBtn>
      <ToggleBtn label="Strikethrough" active={editor.isActive("strike")} onClick={() => editor.chain().focus().toggleStrike().run()}>
        <Strikethrough size={16} />
      </ToggleBtn>
      <ToggleBtn label="Inline code" active={editor.isActive("code")} onClick={() => editor.chain().focus().toggleCode().run()}>
        <Code size={16} />
      </ToggleBtn>
      <ToggleBtn
        label="Clear formatting"
        active={false}
        onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
      >
        <Eraser size={16} />
      </ToggleBtn>

      <Divider />

      <ToggleBtn label="Bullet list" active={editor.isActive("bulletList")} onClick={() => editor.chain().focus().toggleBulletList().run()}>
        <List size={16} />
      </ToggleBtn>
      <ToggleBtn label="Numbered list" active={editor.isActive("orderedList")} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
        <ListOrdered size={16} />
      </ToggleBtn>
      <ToggleBtn label="Link" active={editor.isActive("link")} onClick={promptLink}>
        <LinkIcon size={16} />
      </ToggleBtn>
      <ToggleBtn label="Image" active={false} onClick={promptImage}>
        <ImageIcon size={16} />
      </ToggleBtn>
      <ToggleBtn label="Code block" active={editor.isActive("codeBlock")} onClick={() => editor.chain().focus().toggleCodeBlock().run()}>
        <Code2 size={16} />
      </ToggleBtn>
      <ToggleBtn label="Quote" active={editor.isActive("blockquote")} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
        <Quote size={16} />
      </ToggleBtn>
      <ToggleBtn label="Horizontal rule" active={false} onClick={() => editor.chain().focus().setHorizontalRule().run()}>
        <Minus size={16} />
      </ToggleBtn>
    </div>
  );
}

function Select({
  value,
  onChange,
  options,
  width,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  width: string;
}) {
  return (
    <div className={`relative ${width}`}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none rounded-md border border-gray-200 bg-white py-1 pl-2 pr-6 text-sm outline-none hover:bg-gray-50"
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      <ChevronDown
        size={14}
        className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 text-gray-400"
      />
    </div>
  );
}

function IconBtn({
  children,
  onClick,
  label,
}: {
  children: React.ReactNode;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="flex h-8 w-7 items-center justify-center text-gray-600 hover:bg-gray-100"
    >
      {children}
    </button>
  );
}

function ToggleBtn({
  children,
  onClick,
  active,
  label,
}: {
  children: React.ReactNode;
  onClick: () => void;
  active: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`flex h-8 w-8 items-center justify-center rounded-md transition ${
        active ? "bg-blue-100 text-blue-600" : "text-gray-600 hover:bg-gray-100"
      }`}
    >
      {children}
    </button>
  );
}

function Divider() {
  return <span className="mx-1 h-5 w-px bg-gray-200" />;
}
