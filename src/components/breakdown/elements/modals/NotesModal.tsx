'use client';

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
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Escape') onClose(); }}
            placeholder="Add notes for this element..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            rows={4}
          />
        </div>
        <div className="flex gap-3 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onSave}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
