'use client';

import React, { useCallback } from 'react';
import { saveSceneNote } from '@/lib/breakdown/breakdown';
import { RichTextModal } from '@/components/common/RichTextModal';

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
  const handleSave = useCallback(async (content: string) => {
    await saveSceneNote(breakdownId, content);
    onSaved(breakdownId, content);
  }, [breakdownId, onSaved]);

  return (
    <RichTextModal
      title="Scene Notes"
      subtitle={sceneLabel}
      initialValue={initialNote ?? ''}
      placeholder="Enter notes for this scene..."
      onClose={onClose}
      onSave={handleSave}
      onAutoSave={handleSave}
    />
  );
}
