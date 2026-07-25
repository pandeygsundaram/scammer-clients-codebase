'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { X, History, Maximize2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { RichTextEditor } from '@/components/breakdown/tagger/RichTextEditor';
import { SaveIndicator } from '@/components/common/SaveIndicator';

interface RichTextModalProps {
  title: string;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  initialValue: string;
  placeholder?: string;
  /** Footer history line. Pass a real value when the caller knows it. */
  lastEditedLabel?: string;
  onClose: () => void;
  onSave: (value: string) => Promise<void> | void;
  onAutoSave?: (value: string) => Promise<void> | void;
}

export function RichTextModal({
  title,
  subtitle,
  icon,
  initialValue,
  placeholder = 'Enter notes here...',
  lastEditedLabel = 'Last edited just now',
  onClose,
  onSave,
  onAutoSave,
}: RichTextModalProps) {
  const [value, setValue] = useState(initialValue);
  const [saving, setSaving] = useState(false);
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [showSaved, setShowSaved] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const autoSaveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savedIndicatorTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleAutoSave = useCallback(async (content: string) => {
    if (!onAutoSave) return;
    setIsAutoSaving(true);
    try {
      await onAutoSave(content);
      setIsAutoSaving(false);
      setShowSaved(true);

      if (savedIndicatorTimeoutRef.current) clearTimeout(savedIndicatorTimeoutRef.current);
      savedIndicatorTimeoutRef.current = setTimeout(() => {
        setShowSaved(false);
      }, 3000);
    } catch (error) {
      console.error('Auto-save failed:', error);
      setIsAutoSaving(false);
    }
  }, [onAutoSave]);

  const handleChange = useCallback((newValue: string) => {
    setValue(newValue);

    if (onAutoSave) {
      if (autoSaveTimeoutRef.current) clearTimeout(autoSaveTimeoutRef.current);
      setIsAutoSaving(true);
      setShowSaved(false);
      autoSaveTimeoutRef.current = setTimeout(() => {
        handleAutoSave(newValue);
      }, 1500);
    }
  }, [handleAutoSave, onAutoSave]);

  const handleSave = useCallback(async () => {
    if (autoSaveTimeoutRef.current) clearTimeout(autoSaveTimeoutRef.current);
    if (savedIndicatorTimeoutRef.current) clearTimeout(savedIndicatorTimeoutRef.current);
    setSaving(true);
    try {
      await onSave(value);
      onClose();
    } finally {
      setSaving(false);
    }
  }, [value, onSave, onClose]);

  useEffect(() => {
    return () => {
      if (autoSaveTimeoutRef.current) clearTimeout(autoSaveTimeoutRef.current);
      if (savedIndicatorTimeoutRef.current) clearTimeout(savedIndicatorTimeoutRef.current);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onMouseDown={onClose}>
      <div
        className={`bg-white rounded-2xl shadow-2xl flex flex-col relative transition-all ${expanded ? 'w-[90vw] h-[90vh]' : 'w-[820px] max-w-[calc(100vw-2rem)] max-h-[80vh] mx-4'}`}
        onMouseDown={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-4 shrink-0">
          <div className="flex items-center gap-3.5 min-w-0">
            {icon && (
              <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center shrink-0">
                {icon}
              </div>
            )}
            <div className="flex-1 min-w-0">
              {subtitle && <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-[0.08em] leading-none mb-1">{subtitle}</p>}
              <h2 className="text-xl font-bold text-gray-900 truncate leading-tight">{title}</h2>
            </div>
          </div>
          <div className="flex items-center gap-3 ml-4 shrink-0">
            <SaveIndicator isSaving={isAutoSaving} showSaved={showSaved} />
            <div className="w-px h-5 bg-gray-200 mx-1" />
            <button type="button" onClick={() => setExpanded(v => !v)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 transition-colors" aria-label={expanded ? "Collapse modal" : "Expand modal"}>
              <Maximize2 className="w-4 h-4" />
            </button>
            <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 transition-colors" aria-label="Close modal">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Editor */}
        <div className="flex-1 overflow-y-auto">
          <RichTextEditor
            value={value}
            onChange={handleChange}
            placeholder={placeholder}
            rows={expanded ? 20 : 8}
            toolbarClassName="mx-8 py-2.5"
            editorClassName={`pt-5 pr-8 pb-4 pl-8 outline-none ${expanded ? 'min-h-[60vh]' : 'min-h-[326px]'}`}
          />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 shrink-0">
          <div className="flex items-center gap-2 text-xs italic text-gray-500">
            <History className="w-4 h-4 not-italic" />
            <span>{lastEditedLabel}</span>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="brand" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : 'Done'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}