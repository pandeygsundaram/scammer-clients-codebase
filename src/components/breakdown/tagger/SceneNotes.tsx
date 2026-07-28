'use client';

import React, { useEffect, useRef, useState } from 'react';
import { FolderOpen, Clock } from 'lucide-react';
import { RichTextEditor } from './RichTextEditor';

type SceneNotesProps = {
  value: string;
  saving: boolean;
  onChange: (value: string) => void;
  onBlur: () => void;
};

export const SceneNotes = ({ value, saving, onChange, onBlur }: SceneNotesProps) => {
  const [showSaved, setShowSaved] = useState(false);
  const savedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasSavedOnce = useRef(false);

  useEffect(() => {
    if (saving) {
      hasSavedOnce.current = true;
      return;
    }
    if (!hasSavedOnce.current) return;
    setShowSaved(true);
    if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    savedTimerRef.current = setTimeout(() => setShowSaved(false), 3000);
    return () => {
      if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    };
  }, [saving]);

  return (
    // Same surface colour as the scene page above it, so the two panels match.
    <div className="border-t border-gray-200 bg-white">
      <div className="max-w-[820px] mx-auto bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden mt-4 mb-4">

        {/* Header — pt-6 pr-8 pb-4 pl-8 */}
        <div className="flex items-center justify-between pt-6 pr-8 pb-4 pl-8">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
              <FolderOpen className="w-4 h-4 text-gray-600" />
            </div>
            <div>
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider leading-none mb-0.5">Detail Note</p>
              <h3 className="text-sm font-bold text-gray-900 leading-none">Scene Notes</h3>
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs">
            {(saving || showSaved) && (
              <span className="flex items-center gap-1.5 text-green-600 font-medium">
                <span className={`w-2 h-2 rounded-full bg-green-500 ${saving ? 'animate-pulse' : ''}`} />
                Auto Save
              </span>
            )}
            <span className="flex items-center gap-1.5 text-gray-400">
              <Clock className="w-3.5 h-3.5" />
              Last edited just now
            </span>
          </div>
        </div>

        {/* Editor — toolbar px-8, editor pt-3 pr-8 pb-4 pl-8 */}
        <RichTextEditor
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder="Enter production notes, requirements, and updates here..."
          rows={14}
          toolbarClassName="px-8 py-2 pb-1"
          editorClassName="pt-3 pr-8 pb-4 pl-8 outline-none min-h-[326px]"
        />
      </div>
    </div>
  );
};
