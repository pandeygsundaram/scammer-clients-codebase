'use client';

import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
        className="bg-white rounded-2xl shadow-2xl w-[560px] mx-4 relative overflow-hidden"
        onMouseDown={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-base font-bold text-gray-900">Scene Notes</h2>
            {sceneLabel && <p className="text-xs text-gray-400 mt-0.5 uppercase">{sceneLabel}</p>}
          </div>
          <button onClick={onClose} className="p-1 rounded hover:bg-gray-100 text-gray-400">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Editor */}
        <div className="px-6 py-4">
          <RichTextEditor
            value={note}
            onChange={setNote}
            placeholder="Enter notes for this scene..."
            rows={6}
          />
        </div>

        {/* Footer */}
        <div className="flex gap-3 px-6 py-4 border-t border-gray-100">
          <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button variant="brand" className="flex-1" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save Notes'}
          </Button>
        </div>
      </div>
    </div>
  );
}
