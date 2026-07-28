'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { FolderOpen } from 'lucide-react';
import { saveSceneNote, getSceneNoteMeta } from '@/lib/breakdown/breakdown';
import { RichTextModal } from '@/components/common/RichTextModal';

/** "just now", "2m ago", "3h ago", "5d ago" - matches the design's phrasing. */
function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '';
  const seconds = Math.max(0, Math.round((Date.now() - then) / 1000));
  if (seconds < 60) return 'just now';
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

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
  const [lastEdited, setLastEdited] = useState<{ at: string | null; by: string | null }>({ at: null, by: null });

  useEffect(() => {
    let active = true;
    getSceneNoteMeta(breakdownId)
      .then((meta) => { if (active) setLastEdited({ at: meta.updatedAt, by: meta.updatedBy }); })
      .catch(() => { /* the history line just stays on its default */ });
    return () => { active = false; };
  }, [breakdownId]);

  const handleSave = useCallback(async (content: string) => {
    await saveSceneNote(breakdownId, content);
    onSaved(breakdownId, content);
    setLastEdited({ at: new Date().toISOString(), by: null });
  }, [breakdownId, onSaved]);

  const lastEditedLabel = lastEdited.at
    ? `Last edited ${relativeTime(lastEdited.at)}${lastEdited.by ? ` by ${lastEdited.by}` : ''}`
    : 'No edits yet';

  // Plain scene numbers are zero-padded per the design ("01"); suffixed labels
  // like "1A" are shown as they are.
  const label = (sceneLabel ?? '').trim();
  const displayLabel = /^\d+$/.test(label) ? label.padStart(2, '0') : label;

  return (
    <RichTextModal
      title="Breakdown Notes"
      subtitle={displayLabel ? <>Scene No.&nbsp;&nbsp;<span className="text-gray-600">{displayLabel}</span></> : null}
      icon={<FolderOpen className="w-5 h-5 text-gray-500" />}
      initialValue={initialNote ?? ''}
      placeholder="Enter production notes, requirements, and updates here..."
      lastEditedLabel={lastEditedLabel}
      onClose={onClose}
      onSave={handleSave}
      onAutoSave={handleSave}
    />
  );
}
