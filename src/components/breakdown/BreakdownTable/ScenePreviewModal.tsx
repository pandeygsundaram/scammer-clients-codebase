'use client';

import React from 'react';
import { X } from 'lucide-react';

export type SceneNode = {
  type: string;
  id?: string;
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
  return (node.children || []).map(c => c.text).join('');
}

function SceneBlock({ node, idx }: { node: SceneNode; idx: number }) {
  const text = getText(node);

  switch (node.type) {
    case 'scene':
      return (
        <div
          key={idx}
          className="font-bold uppercase tracking-widest text-sm mt-8 mb-2 text-gray-900"
        >
          {text}
        </div>
      );

    case 'action':
    case 'general':
      return (
        <div
          key={idx}
          className="text-sm mb-3 text-gray-800 leading-relaxed"
          style={{ fontFamily: 'Courier Prime, Courier New, monospace', whiteSpace: 'pre-wrap' }}
        >
          {text}
        </div>
      );

    case 'character':
      return (
        <div
          key={idx}
          className="uppercase text-sm font-semibold text-gray-900 mt-5 mb-0 text-center tracking-wide"
          style={{ fontFamily: 'Courier Prime, Courier New, monospace', marginLeft: '40%' }}
        >
          {text}
        </div>
      );

    case 'parenthetical':
      return (
        <div
          key={idx}
          className="text-sm italic text-gray-700 mb-0 text-center"
          style={{ fontFamily: 'Courier Prime, Courier New, monospace', marginLeft: '30%', marginRight: '30%' }}
        >
          ({text})
        </div>
      );

    case 'dialogue':
      return (
        <div
          key={idx}
          className="text-sm text-gray-800 mb-4 leading-relaxed"
          style={{ fontFamily: 'Courier Prime, Courier New, monospace', marginLeft: '25%', marginRight: '25%', whiteSpace: 'pre-wrap' }}
        >
          {text}
        </div>
      );

    case 'transition':
      return (
        <div
          key={idx}
          className="uppercase text-sm font-semibold text-gray-900 mt-5 mb-2 text-right tracking-wide"
        >
          {text}
        </div>
      );

    default:
      return text ? (
        <div
          key={idx}
          className="text-sm mb-3 text-gray-800 leading-relaxed"
          style={{ fontFamily: 'Courier Prime, Courier New, monospace', whiteSpace: 'pre-wrap' }}
        >
          {text}
        </div>
      ) : null;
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
          <div className="mx-auto max-w-xl bg-white">
            {nodes.length > 0 ? (
              nodes.map((node, idx) => <SceneBlock key={`${node.id ?? 'node'}-${idx}`} node={node} idx={idx} />)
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
