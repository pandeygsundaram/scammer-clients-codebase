'use client';

import React from 'react';
import { Textarea } from '@/components/ui/textarea';

type SceneNotesProps = {
  value: string;
  saving: boolean;
  onChange: (value: string) => void;
  onBlur: () => void;
};

export const SceneNotes = ({ value, saving, onChange, onBlur }: SceneNotesProps) => (
  <div className="border-t border-gray-200 bg-gray-50 p-4">
    <div className="max-w-[900px] mx-auto">
      <label htmlFor="scene-notes-textarea" className="block text-sm font-medium mb-2">Scene Notes</label>
      <Textarea
        id="scene-notes-textarea"
        value={value}
        onChange={e => onChange(e.target.value)}
        onBlur={onBlur}
        placeholder="Add notes about this scene..."
        className="px-4 py-3"
        rows={3}
      />
      {saving && <p className="text-xs text-gray-500 mt-1">Saving...</p>}
    </div>
  </div>
);
