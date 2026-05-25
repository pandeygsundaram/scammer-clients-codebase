'use client';

import React, { useState } from 'react';
import { X, Clock } from 'lucide-react';
import { RichTextEditor } from '@/components/breakdown/tagger/RichTextEditor';
import { saveSceneNote } from '@/lib/breakdown/breakdown';

interface BreakdownNotesModalProps {
  breakdownId: string;
  sceneLabel: string | null | undefined;
  initialNote: string | null | undefined;
  onClose: () => void;
  onSaved: (breakdownId: string, note: string) => void;
}

export default function BreakdownNotesModal({
  breakdownId,
  sceneLabel,
  initialNote,
  onClose,
  onSaved,
}: BreakdownNotesModalProps) {
  const [note, setNote] = useState(initialNote ?? '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveSceneNote(breakdownId, note);
      onSaved(breakdownId, note);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onMouseDown={onClose}>
      <div
        className="bg-white rounded-2xl shadow-2xl w-[660px] mx-4 relative flex flex-col max-h-[80vh]"
        onMouseDown={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between px-6 py-5 shrink-0">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Scene Notes</h2>
            {sceneLabel && <p className="text-sm text-gray-400 mt-0.5 uppercase tracking-wide">{sceneLabel}</p>}
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 transition-colors mt-0.5">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Editor */}
        <div className="flex-1 overflow-y-auto px-6 pb-4">
          <RichTextEditor
            value={note}
            onChange={setNote}
            placeholder="Enter notes for this scene..."
            rows={8}
          />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 shrink-0">
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <Clock className="w-3.5 h-3.5" />
            <span>Last edited just now</span>
          </div>
          <div className="flex gap-2">
            <button onClick={onClose} className="px-5 py-2 text-sm font-medium border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-600 transition-colors">
              Cancel
            </button>
            <button onClick={handleSave} disabled={saving} className="px-6 py-2 text-sm font-semibold bg-blue-500 text-white rounded-xl hover:bg-blue-600 disabled:opacity-60 transition-colors">
              {saving ? 'Saving...' : 'Save Notes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
