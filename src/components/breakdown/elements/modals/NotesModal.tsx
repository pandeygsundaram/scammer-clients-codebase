'use client';

import React, { useCallback } from 'react';
import { FolderOpen } from 'lucide-react';
import { RichTextModal } from '@/components/common/RichTextModal';

interface NotesModalProps {
  elementName: string;
  value: string;
  onChange: (value: string) => void;
  onSave: () => void;
  onClose: () => void;
}

export function NotesModal({ elementName, value: initialValue, onChange, onSave, onClose }: NotesModalProps) {
  const handleAutoSave = useCallback(async (content: string) => {
    onChange(content);
  }, [onChange]);

  const handleSave = useCallback(async (content: string) => {
    onChange(content);
    onSave();
  }, [onChange, onSave]);

  return (
    <RichTextModal
      title={elementName}
      subtitle="Detail Note"
      icon={<FolderOpen className="w-5 h-5 text-gray-500" />}
      initialValue={initialValue}
      placeholder="Enter production notes, requirements, and updates here..."
      onClose={onClose}
      onSave={handleSave}
      onAutoSave={handleAutoSave}
    />
  );
}