'use client';

import React from 'react';
import { IoTrash } from 'react-icons/io5';
import { Button } from '@/components/ui/button';

export type OmitConfirmDialogProps = {
  visible: boolean;
  count: number;
  onClose: () => void;
  onConfirm: () => void;
};

export default function OmitConfirmDialog({ visible, count, onClose, onConfirm }: OmitConfirmDialogProps) {
  if (!visible) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-start justify-end z-50">
      <div className="absolute inset-0" onClick={onClose} />
      <div className="relative bg-white rounded-2xl p-10 w-full max-w-[704px] mx-2 sm:mx-4 mt-[162px] shadow-xl text-center">
        <div className="flex items-center justify-center mb-5">
          <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center">
            <IoTrash className="text-red-500 text-2xl" />
          </div>
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-4">Omit Scenes</h3>
        <p className="text-sm text-gray-600 mb-6 leading-relaxed">
          When a scene is omitted, a label is added to its heading to indicate it has been cut from production.
          You can remove this label at any time to restore the scene.
          <br /><br />
          For smooth coordination, keep your screenplay updated.
        </p>
        <div className="flex flex-col gap-3 mb-6 text-left">
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="radio" name="omit-option" value="update" className="w-4 h-4 accent-blue-600" />
            <span className="text-sm text-gray-700">Update screenplay</span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="radio" name="omit-option" value="no-update" className="w-4 h-4 accent-blue-600" />
            <span className="text-sm text-gray-700">Don&apos;t update screenplay</span>
          </label>
        </div>
        <Button variant="brand" className="w-full" size="lg" onClick={onConfirm}>
          {count > 1 ? `Omit ${count} Scenes` : 'Omit Scene'}
        </Button>
      </div>
    </div>
  );
}
