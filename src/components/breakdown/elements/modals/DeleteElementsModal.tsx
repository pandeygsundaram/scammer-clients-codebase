'use client';

import { Trash2, X } from 'lucide-react';

interface DeleteElementsModalProps {
  count: number;
  isDeleting: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function DeleteElementsModal({ count, isDeleting, onConfirm, onClose }: DeleteElementsModalProps) {
  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-[200]">
      <div className="bg-white rounded-2xl shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)] w-[400px] p-6 relative">

        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Icon + Title */}
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
            <Trash2 className="w-5 h-5 text-red-500" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">Delete Elements</h3>
        </div>

        {/* Body */}
        <p className="text-sm text-gray-500 mb-6 leading-relaxed">
          Are you sure you want to delete this{' '}
          <span className="font-semibold text-gray-700">
            {count > 1 ? `${count} Elements` : 'Element'}
          </span>?
          <br />
          All associated data will be permanently removed.
        </p>

        {/* Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            disabled={isDeleting}
            className="flex-1 h-10 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isDeleting}
            className="flex-1 h-10 rounded-xl bg-red-100 hover:bg-red-200 text-red-600 text-sm font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Trash2 className="w-4 h-4" />
            {isDeleting ? 'Deleting…' : 'Delete Elements'}
          </button>
        </div>
      </div>
    </div>
  );
}
