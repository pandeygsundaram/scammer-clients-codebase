'use client';

import React from 'react';
import { Button } from '@/components/ui/button';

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

export default function ScenePreviewModal({ open, onClose, heading, sceneNumber, nodes }: ScenePreviewModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-6">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="relative bg-white rounded-lg max-w-5xl w-full mx-6 h-[calc(100vh-48px)] overflow-hidden flex flex-col">
        <div className="p-6 border-b flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">
              {heading}
              {sceneNumber ? <span className="text-sm text-gray-500"> — Scene {sceneNumber}</span> : null}
            </h3>
            <div className="text-sm text-gray-500">Scene preview (read-only)</div>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>Close</Button>
        </div>
        <div className="p-6 flex-1 overflow-auto">
          {nodes.length > 0 ? (
            <div className="max-w-full break-words box-border">
              {nodes.map((n, idx) => {
                const text = (n.children || []).map(c => c.text).join('\n');
                if (n.type === 'scene') {
                  return (
                    <div key={`${n.id ?? 'node'}-${idx}`} className="relative flex items-start mt-8 mb-4 tracking-wider" style={{ minHeight: 32 }}>
                      <div className="scene-text px-8" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{text}</div>
                    </div>
                  );
                }
                if (n.type === 'character') {
                  return <div key={`${n.id ?? 'node'}-${idx}`} className="uppercase text-center mb-1 mt-4 font-medium tracking-wide w-full">{text}</div>;
                }
                if (n.type === 'parenthetical') {
                  return <div key={`${n.id ?? 'node'}-${idx}`} className="text-sm text-center mb-1 italic relative mx-auto max-w-md">({text})</div>;
                }
                if (n.type === 'dialogue') {
                  return <div key={`${n.id ?? 'node'}-${idx}`} className="text-left mb-4 px-6 sm:px-24">{text}</div>;
                }
                if (n.type === 'transition') {
                  return <div key={`${n.id ?? 'node'}-${idx}`} className="uppercase text-right mb-4 mt-4 font-medium tracking-wide px-6 sm:px-16">{text}</div>;
                }
                return <div key={`${n.id ?? 'node'}-${idx}`} className="mb-4 px-6 sm:px-16">{text}</div>;
              })}
            </div>
          ) : (
            <div className="text-sm text-gray-500">No preview available</div>
          )}
        </div>
      </div>
    </div>
  );
}
