'use client';

import React, { useRef } from 'react';
import { ChevronsRight } from 'lucide-react';
import type { CustomElement, BreakdownTag } from '@/types/breakdown';

const SCRIPT_FONT = '"Courier Prime", Courier, monospace';

const snapToGrapheme = (text: string, index: number, direction: 'start' | 'end'): number => {
  if (typeof Intl === 'undefined' || !('Segmenter' in Intl)) return index;
  const segmenter = new (Intl as any).Segmenter();
  for (const seg of segmenter.segment(text)) {
    const segEnd = seg.index + seg.segment.length;
    if (direction === 'start' && seg.index <= index && index < segEnd) return seg.index;
    if (direction === 'end' && seg.index < index && index <= segEnd) return segEnd;
  }
  return index;
};

const renderTextWithHighlights = (
  text: string,
  blockStart: number,
  tagHighlights: BreakdownTag[]
) => {
  const blockEnd = blockStart + text.length;
  const sorted = tagHighlights
    .filter(h => {
      if (h.anchorStart === null || h.anchorEnd === null) return false;
      return h.anchorStart < blockEnd && h.anchorEnd > blockStart;
    })
    .sort((a, b) => (a.anchorStart || 0) - (b.anchorStart || 0));

  if (sorted.length === 0) return text;

  const parts: React.ReactElement[] = [];
  let lastIndex = 0;

  sorted.forEach((highlight, idx) => {
    const start = snapToGrapheme(text, Math.max(0, (highlight.anchorStart || 0) - blockStart), 'start');
    const end = snapToGrapheme(text, Math.min(text.length, (highlight.anchorEnd || 0) - blockStart), 'end');

    if (start >= text.length || end <= 0 || end <= lastIndex) return;

    if (start > lastIndex) {
      parts.push(<span key={`text-${idx}`}>{text.slice(lastIndex, start)}</span>);
    }

    const highlightColor = highlight.elementColor || '#4f46e5';
    const adjustedStart = Math.max(start, lastIndex);

    parts.push(
      <span
        key={`mark-${idx}`}
        style={{
          color: '#000000',
          fontWeight: 600,
          cursor: 'pointer',
          border: `1.5px solid ${highlightColor}`,
          borderRadius: '3px',
          padding: '0 2px',
          // lineHeight: '1.2',
          backgroundColor: `${highlightColor}18`,
        }}
        title={highlight.elementName || ''}
      >
        {text.slice(adjustedStart, end)}
      </span>
    );

    lastIndex = end;
  });

  if (lastIndex < text.length) {
    parts.push(<span key="text-end">{text.slice(lastIndex)}</span>);
  }

  return <>{parts}</>;
};

export const BlockRenderer = ({
  element,
  tagHighlights,
  blockStartIndex,
  onTextSelect,
}: {
  element: CustomElement;
  tagHighlights: BreakdownTag[];
  blockStartIndex: number;
  onTextSelect: (start: number, end: number, text: string, rect: DOMRect) => void;
}) => {
  const baseStyle = { fontFamily: SCRIPT_FONT, color: '#000'};
  const blockRef = useRef<HTMLDivElement>(null);

  const handleMouseUp = () => {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) return;

    const selectedText = selection.toString().trim();
    if (!selectedText) return;

    const range = selection.getRangeAt(0);
    if (!blockRef.current) return;

    const preSelectionRange = range.cloneRange();
    preSelectionRange.selectNodeContents(blockRef.current);
    preSelectionRange.setEnd(range.startContainer, range.startOffset);
    const startOffset = preSelectionRange.toString().length;

    const start = blockStartIndex + startOffset;
    const end = start + selectedText.length;
    const rect = range.getBoundingClientRect();
    onTextSelect(start, end, selectedText, rect);
  };

  const text = element.children.map(c => c.text).join('\n');
  const highlighted = renderTextWithHighlights(text, blockStartIndex, tagHighlights);

  switch (element.type) {
    case 'scene':
      return (
        <div
          ref={blockRef}
          onMouseUp={handleMouseUp}
          className="relative flex items-start mt-8 mb-4 tracking-wider"
          style={{ minHeight: 32, lineHeight: '1.6', ...baseStyle }}
        >
          <span className="absolute left-[-48px] top-0 text-black font-mono w-12 text-right select-none">
            {element.sceneLabel || ''}
          </span>
          <div className="flex-1 uppercase font-bold text-black px-2" style={{ minHeight: 32 }}>
            {highlighted}
          </div>
          <span className="absolute right-[-48px] top-0 text-black font-mono w-12 text-left select-none">
            {element.sceneLabel || ''}
          </span>
        </div>
      );

    case 'action':
      return (
        <div ref={blockRef} onMouseUp={handleMouseUp} className="mb-4 flex items-start" style={baseStyle}>
          <span className="select-none mr-1 -ml-4 mt-0 flex-shrink-0 relative" style={{ pointerEvents: 'none' }}>
            <ChevronsRight size={16} color="#000000" />
          </span>
          <span className="flex-1 px-1">{highlighted}</span>
        </div>
      );

    case 'character':
      return (
        <div
          ref={blockRef}
          onMouseUp={handleMouseUp}
          className="uppercase text-center mb-1 mt-4 font-medium tracking-wide w-full"
          style={baseStyle}
        >
          {highlighted}
        </div>
      );

    case 'parenthetical':
      return (
        <div
          ref={blockRef}
          onMouseUp={handleMouseUp}
          className="text-sm text-center mb-1 italic relative mx-auto max-w-md"
          style={baseStyle}
        >
          <span className="select-none inline">(</span>
          <span style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', display: 'inline' }}>
            {highlighted}
          </span>
          <span className="select-none inline">)</span>
        </div>
      );

    case 'dialogue':
      return (
        <div ref={blockRef} onMouseUp={handleMouseUp} className="text-left mb-4 px-8 sm:px-28" style={baseStyle}>
          {highlighted}
        </div>
      );

    case 'transition':
      return (
        <div
          ref={blockRef}
          onMouseUp={handleMouseUp}
          className="uppercase text-right mb-4 mt-4 font-medium tracking-wide px-6 sm:px-16"
          style={baseStyle}
        >
          {highlighted}
        </div>
      );

    case 'general':
    default:
      return (
        <div ref={blockRef} onMouseUp={handleMouseUp} className="mb-4 px-2" style={baseStyle}>
          {highlighted}
        </div>
      );
  }
};
