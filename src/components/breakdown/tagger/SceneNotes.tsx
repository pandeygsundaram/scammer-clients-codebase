'use client';

import React from 'react';

type SceneNotesProps = {
  value: string;
  saving: boolean;
  onChange: (value: string) => void;
  onBlur: () => void;
};

export const SceneNotes = ({ value, saving, onChange, onBlur }: SceneNotesProps) => (
  <div className="border-t border-gray-200 bg-gray-50 p-4">
    <div className="max-w-[900px] mx-auto">
      <label className="block text-sm font-medium mb-2">Scene Notes</label>
      <textarea
        value={value}
        onChange={e => onChange(e.target.value)}
        onBlur={onBlur}
        placeholder="Add notes about this scene..."
        className="w-full px-16 py-8 bg-white rounded-lg shadow-sm border border-gray-200 resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        rows={3}
      />
      {saving && <p className="text-xs text-gray-500 mt-1">Saving...</p>}
    </div>
  </div>
);
