'use client';

import React from 'react';
import { X } from 'lucide-react';

const SCRIPT_FONT = '"Courier Prime", Courier, monospace';

export type SceneNode = {
  type: string;
  id?: string;
  sceneLabel?: string;
  children?: Array<{ text: string }>;
};

export type ScenePreviewModalProps = {
  open: boolean;
  onClose: () => void;
  heading: string;
  sceneNumber: number | null;
  nodes: SceneNode[];
  characters: string[];
};

function getText(node: SceneNode): string {
  return (node.children || []).map(c => c.text).join('\n');
}

// Mirrors the Script Writing editor's renderElement (ScreenplayEditor.tsx) so
// the breakdown preview reads exactly like the script: bold scene headings and
// ch-based indents that map to true industry proportions.
function SceneBlock({ node, hideSceneLabel }: { node: SceneNode; hideSceneLabel?: boolean }) {
  const baseStyle = { fontFamily: SCRIPT_FONT, color: '#000', lineHeight: '1' } as React.CSSProperties;
  const text = getText(node);

  switch (node.type) {
    case 'scene': {
      const label = node.sceneLabel || '';
      return (
        <div className="relative flex items-start mt-8 mb-4 tracking-wider" style={{ minHeight: 32, ...baseStyle }}>
          {!hideSceneLabel && (
            <>
              <span className="absolute left-[-48px] top-0 text-black w-12 text-right select-none font-bold" style={{ ...baseStyle, fontWeight: 700 }}>{label}</span>
              <span className="absolute right-[-48px] top-0 text-black w-12 text-left select-none font-bold" style={{ ...baseStyle, fontWeight: 700 }}>{label}</span>
            </>
          )}
          <div className="flex-1 uppercase font-bold text-black px-2" style={{ minHeight: 32, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
            {text}
          </div>
        </div>
      );
    }

    case 'character':
      return (
        <div className="uppercase mt-3 mb-0.5 tracking-wide" style={{ ...baseStyle, paddingLeft: '22ch' }}>{text}</div>
      );

    case 'parenthetical':
      return (
        <div className="mb-0.5" style={{ ...baseStyle, paddingLeft: '16ch', paddingRight: '20ch', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>({text})</div>
      );

    case 'dialogue':
      return (
        <div className="text-left mb-3 whitespace-pre-wrap" style={{ ...baseStyle, paddingLeft: '10ch', paddingRight: '16ch' }}>{text}</div>
      );

    case 'transition':
      return (
        <div className="uppercase text-right mb-3 mt-2 tracking-wide" style={{ ...baseStyle }}>{text}</div>
      );

    // action, general and anything unrecognised sit at the left margin.
    default:
      return (
        <div className="mb-3 whitespace-pre-wrap" style={{ ...baseStyle }}>{text}</div>
      );
  }
}

export default function ScenePreviewModal({ open, onClose, heading, sceneNumber, nodes }: ScenePreviewModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" onMouseDown={onClose}>
      <div className="absolute inset-0 bg-black/40" />
      <div
        className="relative bg-white rounded-2xl w-[720px] h-[85vh] flex flex-col shadow-2xl"
        onMouseDown={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-7 py-4 border-b border-gray-100 shrink-0">
          <div>
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Scene Preview</p>
            <h3 className="text-base font-bold text-gray-900 uppercase tracking-wide">
              {heading || 'Untitled Scene'}
              {sceneNumber != null && (
                <span className="ml-2 text-sm font-normal text-gray-400 normal-case">Scene {sceneNumber}</span>
              )}
            </h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Screenplay content */}
        <div className="flex-1 overflow-y-auto px-10 py-6 bg-white">
          {/* Paper effect */}
          {/* Same fixed-width screenplay "page" column as the editor: width in ch
              so the ch-based element indents keep true industry proportions. */}
          <div
            className="mx-auto bg-white text-[13px] sm:text-[15px] md:text-[16px] leading-tight box-border"
            style={{ width: '62ch', maxWidth: '100%', fontFamily: SCRIPT_FONT }}
          >
            {nodes.length > 0 ? (
              nodes.map((node, idx) => <SceneBlock key={`${node.id ?? 'node'}-${idx}`} node={node} hideSceneLabel />)
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                <p className="text-sm">No scene content available</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
