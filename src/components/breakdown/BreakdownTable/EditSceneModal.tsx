'use client';

import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface EditSceneModalProps {
  sceneNumber: number;
  sceneLabel: string | null;
  description: string | null;
  pages: string | null;
  onClose: () => void;
  onSave: (data: { scene_label: string; description: string; pages: string }) => Promise<void>;
}

export default function EditSceneModal({ sceneNumber, sceneLabel, description, pages, onClose, onSave }: EditSceneModalProps) {
  const [label, setLabel] = useState(sceneLabel ?? '');
  const [desc, setDesc] = useState(description ?? '');
  const [pg, setPg] = useState(pages ?? '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave({ scene_label: label, description: desc, pages: pg });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onMouseDown={onClose}>
      <div
        className="bg-white rounded-2xl shadow-2xl w-[480px] mx-4 p-6 relative"
        onMouseDown={e => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 right-4 p-1 rounded hover:bg-gray-100 text-gray-400">
          <X className="w-4 h-4" />
        </button>

        <h2 className="text-lg font-bold text-gray-900 mb-1">Edit Scene {sceneNumber}</h2>
        <p className="text-sm text-gray-500 mb-5">Update the details for this scene.</p>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">Scene Setting</label>
            <input
              type="text"
              value={label}
              onChange={e => setLabel(e.target.value)}
              placeholder="e.g. INT. COFFEE SHOP - DAY"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-300"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">Description</label>
            <textarea
              value={desc}
              onChange={e => setDesc(e.target.value)}
              placeholder="Brief scene description..."
              rows={3}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-300 resize-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">Pages</label>
            <input
              type="text"
              value={pg}
              onChange={e => setPg(e.target.value)}
              placeholder="e.g. 1 1/8"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-300"
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <Button variant="outline" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button variant="brand" className="flex-1" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>
    </div>
  );
}
