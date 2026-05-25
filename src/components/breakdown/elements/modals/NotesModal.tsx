'use client';

import { useRef, useState, useCallback } from 'react';
import { Bold, Italic, Underline, Strikethrough, List, ListOrdered, AlignLeft, AlignRight, Link, Image, ChevronDown, FolderOpen, Maximize2, X, Clock } from 'lucide-react';

const TEXT_STYLES = ['Title', 'Heading', 'Subheading', 'Body', 'Monostyled'] as const;
type TextStyle = typeof TEXT_STYLES[number];

const TEXT_COLORS = [
  '#000000', '#6b7280', '#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6',
  '#6366f1', '#8b5cf6', '#ec4899', '#be123c', '#92400e',
];

interface NotesModalProps {
  elementName: string;
  value: string;
  onChange: (value: string) => void;
  onSave: () => void;
  onClose: () => void;
}

export function NotesModal({ elementName, value: initialValue, onChange, onSave, onClose }: NotesModalProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [saved, setSaved] = useState(false);
  const [textStyle, setTextStyle] = useState<TextStyle>('Body');
  const [showStyleMenu, setShowStyleMenu] = useState(false);
  const [activeColor, setActiveColor] = useState('#3b82f6');
  const [showColorMenu, setShowColorMenu] = useState(false);
  const [lastEdited] = useState('2m ago');
  const [expanded, setExpanded] = useState(false);
  const linkInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const exec = useCallback((cmd: string, value?: string) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, value);
  }, []);

  const applyTextStyle = (style: TextStyle) => {
    setTextStyle(style);
    setShowStyleMenu(false);
    editorRef.current?.focus();
    switch (style) {
      case 'Title':       document.execCommand('formatBlock', false, 'h1'); break;
      case 'Heading':     document.execCommand('formatBlock', false, 'h2'); break;
      case 'Subheading':  document.execCommand('formatBlock', false, 'h3'); break;
      case 'Body':        document.execCommand('formatBlock', false, 'p'); break;
      case 'Monostyled':  document.execCommand('formatBlock', false, 'pre'); break;
    }
  };

  const applyColor = (color: string) => {
    setActiveColor(color);
    setShowColorMenu(false);
    exec('foreColor', color);
  };

  const handleLink = () => {
    const url = window.prompt('Enter URL');
    if (url) exec('createLink', url);
  };

  const handleImage = () => {
    const url = window.prompt('Enter image URL');
    if (url) exec('insertImage', url);
  };

  const handleInput = () => {
    setSaved(false);
    onChange(editorRef.current?.innerHTML ?? '');
  };

  const handleSave = () => {
    setSaved(true);
    onSave();
  };

  const colorName: Record<string, string> = {
    '#3b82f6': 'Blue',
    '#000000': 'Black',
    '#6b7280': 'Gray',
    '#ef4444': 'Red',
    '#f97316': 'Orange',
    '#eab308': 'Yellow',
    '#22c55e': 'Green',
    '#6366f1': 'Indigo',
    '#8b5cf6': 'Purple',
    '#ec4899': 'Pink',
    '#be123c': 'Rose',
    '#92400e': 'Brown',
  };

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50" onMouseDown={onClose}>
      <div
        className={`bg-white rounded-2xl shadow-2xl flex flex-col transition-all ${expanded ? 'w-[90vw] h-[90vh]' : 'w-[500px] max-h-[560px]'}`}
        onMouseDown={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
            <FolderOpen className="w-4 h-4 text-gray-500" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider leading-none mb-0.5">Detail Note</p>
            <p className="text-base font-bold text-gray-900 truncate">{elementName}</p>
          </div>
          {saved && (
            <span className="flex items-center gap-1 text-xs text-gray-400 shrink-0">
              <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
              Saved
            </span>
          )}
          <button onClick={() => setExpanded(v => !v)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 transition-colors">
            <Maximize2 className="w-4 h-4" />
          </button>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="flex items-center gap-0.5 px-4 py-2 border-b border-gray-100 shrink-0 flex-wrap">
          {/* Text style */}
          <div className="relative">
            <button
              onClick={() => { setShowStyleMenu(v => !v); setShowColorMenu(false); }}
              className="flex items-center gap-1 px-2 py-1.5 rounded hover:bg-gray-100 text-sm font-medium text-gray-700 transition-colors"
            >
              <span className="font-bold text-gray-800">T</span>
              <ChevronDown className="w-3 h-3 text-gray-400" />
            </button>
            {showStyleMenu && (
              <div className="absolute left-0 top-full mt-1 z-30 bg-white border border-gray-200 rounded-xl shadow-lg py-1 w-36">
                {TEXT_STYLES.map(s => (
                  <button
                    key={s}
                    onClick={() => applyTextStyle(s)}
                    className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 flex items-center justify-between ${textStyle === s ? 'text-blue-600 font-semibold' : 'text-gray-700'}`}
                  >
                    {s}
                    {textStyle === s && <svg className="w-3.5 h-3.5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Divider */}
          <div className="w-px h-5 bg-gray-200 mx-1" />

          {/* Color picker */}
          <div className="relative">
            <button
              onClick={() => { setShowColorMenu(v => !v); setShowStyleMenu(false); }}
              className="flex items-center gap-1.5 px-2 py-1.5 rounded hover:bg-gray-100 transition-colors"
            >
              <span className="font-bold text-sm" style={{ color: activeColor, textDecoration: 'underline', textDecorationColor: activeColor }}>A</span>
              <span className="text-sm text-gray-700">{colorName[activeColor] ?? 'Color'}</span>
              <ChevronDown className="w-3 h-3 text-gray-400" />
            </button>
            {showColorMenu && (
              <div className="absolute left-0 top-full mt-1 z-30 bg-white border border-gray-200 rounded-xl shadow-lg p-3 w-48">
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Text Color</p>
                <div className="grid grid-cols-6 gap-1.5">
                  {TEXT_COLORS.map(c => (
                    <button
                      key={c}
                      onClick={() => applyColor(c)}
                      className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 ${activeColor === c ? 'border-gray-400 scale-110' : 'border-transparent'}`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Divider */}
          <div className="w-px h-5 bg-gray-200 mx-1" />

          {/* Format buttons */}
          {[
            { icon: <Bold className="w-4 h-4" />, cmd: 'bold' },
            { icon: <Italic className="w-4 h-4" />, cmd: 'italic' },
            { icon: <Underline className="w-4 h-4" />, cmd: 'underline' },
            { icon: <Strikethrough className="w-4 h-4" />, cmd: 'strikeThrough' },
          ].map(({ icon, cmd }) => (
            <button key={cmd} onMouseDown={e => { e.preventDefault(); exec(cmd); }} className="p-1.5 rounded hover:bg-gray-100 text-gray-600 transition-colors">
              {icon}
            </button>
          ))}

          <div className="w-px h-5 bg-gray-200 mx-1" />

          {/* List buttons */}
          <button onMouseDown={e => { e.preventDefault(); exec('insertUnorderedList'); }} className="p-1.5 rounded hover:bg-gray-100 text-gray-600 transition-colors">
            <List className="w-4 h-4" />
          </button>
          <button onMouseDown={e => { e.preventDefault(); exec('insertOrderedList'); }} className="p-1.5 rounded hover:bg-gray-100 text-gray-600 transition-colors">
            <ListOrdered className="w-4 h-4" />
          </button>

          <div className="w-px h-5 bg-gray-200 mx-1" />

          {/* Alignment */}
          <button onMouseDown={e => { e.preventDefault(); exec('justifyLeft'); }} className="p-1.5 rounded hover:bg-gray-100 text-gray-600 transition-colors">
            <AlignLeft className="w-4 h-4" />
          </button>
          <button onMouseDown={e => { e.preventDefault(); exec('justifyRight'); }} className="p-1.5 rounded hover:bg-gray-100 text-gray-600 transition-colors">
            <AlignRight className="w-4 h-4" />
          </button>

          <div className="w-px h-5 bg-gray-200 mx-1" />

          {/* Link & Image */}
          <button onMouseDown={e => { e.preventDefault(); handleLink(); }} className="p-1.5 rounded hover:bg-gray-100 text-gray-600 transition-colors">
            <Link className="w-4 h-4" />
          </button>
          <button onMouseDown={e => { e.preventDefault(); handleImage(); }} className="p-1.5 rounded hover:bg-gray-100 text-gray-600 transition-colors">
            <Image className="w-4 h-4" />
          </button>

          <input ref={linkInputRef} type="hidden" />
          <input ref={imageInputRef} type="hidden" />
        </div>

        {/* Editor area */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onInput={handleInput}
            className="min-h-[160px] outline-none text-sm text-gray-700 leading-relaxed [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:mb-2 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mb-1.5 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:mb-1 [&_pre]:font-mono [&_pre]:bg-gray-50 [&_pre]:p-2 [&_pre]:rounded [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:text-blue-500 [&_a]:underline [&_img]:max-w-full [&_img]:rounded"
            dangerouslySetInnerHTML={initialValue ? { __html: initialValue.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/on\w+="[^"]*"/gi, '') } : undefined}
            data-placeholder="Enter production notes, requirements, and updates here..."
            style={{ caretColor: '#374151' }}
          />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100 shrink-0">
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <Clock className="w-3.5 h-3.5" />
            <span>Last edited {lastEdited} ago by Sarah</span>
          </div>
          <div className="flex gap-2">
            <button onClick={onClose} className="px-4 py-1.5 text-sm font-medium border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600 transition-colors">Cancel</button>
            <button onClick={handleSave} className="px-5 py-1.5 text-sm font-semibold bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">Done</button>
          </div>
        </div>
      </div>

      {/* Placeholder style */}
      <style>{`
        [contenteditable]:empty:before {
          content: attr(data-placeholder);
          color: #9ca3af;
          pointer-events: none;
        }
      `}</style>
    </div>
  );
}
