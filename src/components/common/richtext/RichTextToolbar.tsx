"use client";

import { useState } from "react";
import type { Editor } from "@tiptap/react";
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  List,
  ListOrdered,
  Link as LinkIcon,
  Image as ImageIcon,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  ChevronDown,
} from "lucide-react";
import { PROJECT_COLORS } from "@/lib/constants/projectColors";

const COLOR_NAME_BY_VALUE: Record<string, string> = Object.fromEntries(
  PROJECT_COLORS.map((c) => [c.value.toLowerCase(), c.name]),
);

interface RichTextToolbarProps {
  editor: Editor | null;
  disabled?: boolean;
  /** Overrides the container padding so hosts can align it to their own gutter. */
  className?: string;
  /** Kept for the editor's page line-height (not exposed as a control). */
  lineHeight?: string;
  onLineHeightChange?: (value: string) => void;
}

/**
 * The single rich-text toolbar used across the app (Docs, Scene Notes and the
 * note modals): text-style (Tt) + colour (A) dropdowns, B/I/U/S, lists,
 * alignment, link, image - every control wired to the TipTap editor.
 */
export function RichTextToolbar({ editor, disabled, className }: RichTextToolbarProps) {
  const [urlModal, setUrlModal] = useState<{
    kind: "link" | "image";
    value: string;
  } | null>(null);

  if (!editor) return null;

  const openLink = () => {
    const previous = (editor.getAttributes("link").href as string) ?? "";
    setUrlModal({ kind: "link", value: previous });
  };

  const submitUrl = (raw: string) => {
    const url = raw.trim();
    if (!urlModal) return;
    if (urlModal.kind === "link") {
      if (!url) {
        editor.chain().focus().extendMarkRange("link").unsetLink().run();
      } else {
        editor
          .chain()
          .focus()
          .extendMarkRange("link")
          .setLink({ href: url })
          .run();
      }
    } else if (url) {
      editor.chain().focus().setImage({ src: url }).run();
    }
    setUrlModal(null);
  };

  return (
    <div
      className={`flex items-center gap-0.5 border-b border-gray-200 bg-white ${
        className ?? "px-3 py-2"
      } ${disabled ? "pointer-events-none opacity-50" : ""}`}
    >
      <TextStyleDropdown editor={editor} />
      <ColorDropdown editor={editor} />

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

      <Divider />

      <ToggleBtn label="Bullet list" active={editor.isActive("bulletList")} onClick={() => editor.chain().focus().toggleBulletList().run()}>
        <List size={16} />
      </ToggleBtn>
      <ToggleBtn label="Numbered list" active={editor.isActive("orderedList")} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
        <ListOrdered size={16} />
      </ToggleBtn>

      <Divider />

      <ToggleBtn label="Align left" active={editor.isActive({ textAlign: "left" })} onClick={() => editor.chain().focus().setTextAlign("left").run()}>
        <AlignLeft size={16} />
      </ToggleBtn>
      <ToggleBtn label="Align center" active={editor.isActive({ textAlign: "center" })} onClick={() => editor.chain().focus().setTextAlign("center").run()}>
        <AlignCenter size={16} />
      </ToggleBtn>
      <ToggleBtn label="Align right" active={editor.isActive({ textAlign: "right" })} onClick={() => editor.chain().focus().setTextAlign("right").run()}>
        <AlignRight size={16} />
      </ToggleBtn>
      <ToggleBtn label="Justify" active={editor.isActive({ textAlign: "justify" })} onClick={() => editor.chain().focus().setTextAlign("justify").run()}>
        <AlignJustify size={16} />
      </ToggleBtn>

      <Divider />

      <ToggleBtn label="Link" active={editor.isActive("link")} onClick={openLink}>
        <LinkIcon size={16} />
      </ToggleBtn>
      <ToggleBtn label="Image" active={false} onClick={() => setUrlModal({ kind: "image", value: "" })}>
        <ImageIcon size={16} />
      </ToggleBtn>

      {urlModal && (
        <UrlModal
          kind={urlModal.kind}
          initial={urlModal.value}
          onCancel={() => setUrlModal(null)}
          onConfirm={submitUrl}
        />
      )}
    </div>
  );
}

// ── Link / Image URL modal (design-system, replaces window.prompt) ──────────

function UrlModal({
  kind,
  initial,
  onCancel,
  onConfirm,
}: {
  kind: "link" | "image";
  initial: string;
  onCancel: () => void;
  onConfirm: (url: string) => void;
}) {
  const [value, setValue] = useState(initial);
  const isLink = kind === "link";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onCancel} />
      <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <h2 className="text-lg font-semibold text-gray-900">
          {isLink ? "Add link" : "Add image"}
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          {isLink
            ? "Paste the URL to link the selected text."
            : "Paste the image URL to insert it."}
        </p>
        <input
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") onConfirm(value);
            if (e.key === "Escape") onCancel();
          }}
          placeholder="https://"
          className="mt-4 w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-500"
        />
        <div className="mt-5 flex items-center justify-end gap-3">
          {isLink && initial ? (
            <button
              type="button"
              onClick={() => onConfirm("")}
              className="mr-auto text-sm font-medium text-red-500 hover:text-red-600"
            >
              Remove link
            </button>
          ) : null}
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-900 transition-colors hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(value)}
            className="rounded-xl bg-blue-500 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-600"
          >
            {isLink ? "Apply" : "Insert"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Text style (Tt) dropdown ────────────────────────────────────────────────

const TEXT_STYLES: {
  label: string;
  isActive: (e: Editor) => boolean;
  apply: (e: Editor) => void;
}[] = [
  {
    label: "Title",
    isActive: (e) => e.isActive("heading", { level: 1 }),
    apply: (e) => e.chain().focus().setHeading({ level: 1 }).run(),
  },
  {
    label: "Heading",
    isActive: (e) => e.isActive("heading", { level: 2 }),
    apply: (e) => e.chain().focus().setHeading({ level: 2 }).run(),
  },
  {
    label: "Subheading",
    isActive: (e) => e.isActive("heading", { level: 3 }),
    apply: (e) => e.chain().focus().setHeading({ level: 3 }).run(),
  },
  {
    label: "Body",
    isActive: (e) =>
      e.isActive("paragraph") && !e.isActive("codeBlock"),
    apply: (e) => e.chain().focus().setParagraph().run(),
  },
  {
    label: "Monostyled",
    isActive: (e) => e.isActive("codeBlock"),
    apply: (e) => e.chain().focus().setCodeBlock().run(),
  },
];

function TextStyleDropdown({ editor }: { editor: Editor }) {
  const [open, setOpen] = useState(false);
  const current = TEXT_STYLES.find((s) => s.isActive(editor))?.label ?? "Body";

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        aria-label="Text style"
        title="Text style"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1 rounded px-2 py-1 transition-colors hover:bg-gray-100"
      >
        <span className="text-sm font-bold text-gray-700">Tt</span>
        <ChevronDown className="h-3 w-3 text-gray-400" />
      </button>
      {open && (
        <Dropdown onClose={() => setOpen(false)} width="w-40">
          {TEXT_STYLES.map((s) => {
            const active = s.label === current;
            return (
              <button
                key={s.label}
                type="button"
                onClick={() => {
                  s.apply(editor);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between px-4 py-2 text-left text-sm hover:bg-gray-50 ${
                  active ? "font-semibold text-blue-600" : "text-gray-700"
                }`}
              >
                {s.label}
                {active && <Check />}
              </button>
            );
          })}
        </Dropdown>
      )}
    </div>
  );
}

// ── Colour (A) dropdown ─────────────────────────────────────────────────────

function ColorDropdown({ editor }: { editor: Editor }) {
  const [open, setOpen] = useState(false);
  const current =
    (editor.getAttributes("textStyle").color as string | undefined) ?? "";
  const name = current
    ? (COLOR_NAME_BY_VALUE[current.toLowerCase()] ?? "Color")
    : "Color";
  const swatch = current || "#111827";

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        aria-label="Text colour"
        title="Text colour"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1 rounded px-2 py-1 transition-colors hover:bg-gray-100"
      >
        <span
          className="text-sm font-bold"
          style={{
            color: swatch,
            textDecoration: "underline",
            textDecorationColor: swatch,
          }}
        >
          A
        </span>
        <span className="text-xs text-gray-600">{name}</span>
        <ChevronDown className="h-3 w-3 text-gray-400" />
      </button>
      {open && (
        <Dropdown onClose={() => setOpen(false)} width="w-48" className="p-3">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-gray-400">
            Text Color
          </p>
          <div className="grid grid-cols-5 gap-2">
            {PROJECT_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-label={c.name}
                title={c.name}
                onClick={() => {
                  editor.chain().focus().setColor(c.value).run();
                  setOpen(false);
                }}
                className={`h-6 w-6 rounded-full border-2 transition-transform hover:scale-110 ${
                  current.toLowerCase() === c.value.toLowerCase()
                    ? "scale-110 border-gray-400"
                    : "border-transparent"
                }`}
                style={{ backgroundColor: c.value }}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              editor.chain().focus().unsetColor().run();
              setOpen(false);
            }}
            className="mt-3 w-full rounded-lg border border-gray-200 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50"
          >
            Default color
          </button>
        </Dropdown>
      )}
    </div>
  );
}

// ── Shared bits ─────────────────────────────────────────────────────────────

function Dropdown({
  children,
  onClose,
  width,
  className = "py-1",
}: {
  children: React.ReactNode;
  onClose: () => void;
  width: string;
  className?: string;
}) {
  return (
    <>
      <div className="fixed inset-0 z-20" onClick={onClose} />
      <div
        className={`absolute left-0 top-full z-30 mt-1 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg ${width} ${className}`}
      >
        {children}
      </div>
    </>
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
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition ${
        active ? "bg-blue-100 text-blue-600" : "text-gray-600 hover:bg-gray-100"
      }`}
    >
      {children}
    </button>
  );
}

function Divider() {
  return <span className="mx-1 h-5 w-px shrink-0 bg-gray-200" />;
}

function Check() {
  return (
    <svg
      className="h-3.5 w-3.5 text-blue-500"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2.5}
        d="M5 13l4 4L19 7"
      />
    </svg>
  );
}
