'use client';

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

interface NotesModalProps {
  elementName: string;
  value: string;
  onChange: (value: string) => void;
  onSave: () => void;
  onClose: () => void;
}

export function NotesModal({ elementName, value, onChange, onSave, onClose }: NotesModalProps) {
  return (
    <div className="fixed inset-0 bg-[#ffffffc6] flex items-center justify-center z-50">
      <div className="rounded-lg shadow-lg p-6 max-w-md mx-4 bg-white">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Edit Notes</h3>
        <div className="mb-4">
          <p className="text-sm text-gray-600 mb-3">
            Element: <span className="font-semibold">{elementName}</span>
          </p>
          <Label htmlFor="notes-input" className="sr-only">Notes</Label>
          <Textarea
            id="notes-input"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Escape') onClose(); }}
            placeholder="Add notes for this element..."
            rows={4}
            className="resize-none"
          />
        </div>
        <div className="flex gap-3 justify-end">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="brand" onClick={onSave}>Save</Button>
        </div>
      </div>
    </div>
  );
}
