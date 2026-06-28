'use client';

import React, { useMemo, useState } from 'react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import { ChevronLeft, ChevronRight, FileText } from 'lucide-react';

type ScriptNode = {
  id: string;
  type: 'scene' | 'action' | 'character' | 'dialogue' | 'parenthetical' | string;
  children: { text: string }[];
  sceneLabel?: string;
};

export type ScriptEntry = {
  breakdown_id: string;
  heading: string;
  nodes: ScriptNode[];
  characters?: string[];
};

interface SceneScriptModalProps {
  elementName: string;
  script: ScriptEntry[];
  onClose: () => void;
}

function renderNode(node: ScriptNode, idx: number) {
  const text = node.children.map(c => c.text).join('');
  if (!text.trim()) return null;

  switch (node.type) {
    case 'scene':
      return (
        <div key={idx} className="flex justify-between font-mono font-bold text-[15px] text-gray-900 mb-3 mt-1">
          <span>{node.sceneLabel ? `${node.sceneLabel} ${text}` : text}</span>
          {node.sceneLabel && <span>{node.sceneLabel}</span>}
        </div>
      );
    case 'action':
      return (
        <p key={idx} className="font-mono text-[14px] text-gray-800 leading-relaxed mb-3 whitespace-pre-wrap">
          {text}
        </p>
      );
    case 'character':
      return (
        <div key={idx} className="font-mono font-bold text-[14px] text-[#7B3FBE] text-center mb-0.5 mt-3 uppercase">
          {text}
        </div>
      );
    case 'parenthetical':
      return (
        <div key={idx} className="font-mono text-[13px] text-gray-600 text-center mb-0.5 italic">
          ({text})
        </div>
      );
    case 'dialogue':
      return (
        <p key={idx} className="font-mono text-[14px] text-gray-800 text-center mb-3 leading-relaxed max-w-[340px] mx-auto">
          {text}
        </p>
      );
    default:
      return (
        <p key={idx} className="font-mono text-[14px] text-gray-700 leading-relaxed mb-2">
          {text}
        </p>
      );
  }
}

export function SceneScriptModal({ elementName, script, onClose }: SceneScriptModalProps) {
  // Deduplicate by breakdown_id — same scene can appear multiple times (once per tag)
  const uniqueScenes = useMemo(() => {
    const seen = new Set<string>();
    return script.filter(s => {
      if (seen.has(s.breakdown_id)) return false;
      seen.add(s.breakdown_id);
      return true;
    });
  }, [script]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const scene = uniqueScenes[currentIndex];
  const total = uniqueScenes.length;

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="w-[680px] sm:max-w-[680px] max-h-[90vh] flex flex-col p-0 gap-0 rounded-2xl overflow-hidden bg-white">
        <VisuallyHidden><DialogTitle>View Scenes For Element</DialogTitle></VisuallyHidden>

        {/* Header */}
        <div className="flex flex-col items-center pt-10 pb-6 px-10 shrink-0 border-b border-gray-100">
          <div className="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center mb-4">
            <FileText className="w-7 h-7 text-blue-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-1">View Scenes For Element</h2>
          <p className="text-sm font-semibold text-gray-500 uppercase tracking-widest">{elementName}</p>
        </div>

        {/* Scene navigation */}
        {total > 1 && (
          <div className="flex items-center justify-between px-10 pt-4 pb-2 shrink-0">
            <button
              onClick={() => setCurrentIndex(i => Math.max(0, i - 1))}
              disabled={currentIndex === 0}
              className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-medium text-gray-500">
              Scene {currentIndex + 1} of {total}
            </span>
            <button
              onClick={() => setCurrentIndex(i => Math.min(total - 1, i + 1))}
              disabled={currentIndex === total - 1}
              className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Script body */}
        <div className="overflow-y-auto flex-1 px-16 py-6">
          {!scene ? (
            <p className="text-sm text-gray-400 text-center py-12 italic">No script content available.</p>
          ) : (
            <div>
              {scene.nodes.map((node, idx) => renderNode(node, idx))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
