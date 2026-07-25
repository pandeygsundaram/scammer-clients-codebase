'use client';

import React, { useEffect, useState } from 'react';
import { X, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';

type Option = { id: string; name: string };

/** Shared shell: title row with icon, underlined fields, Cancel / Save footer. */
function ModalShell({
  title,
  onClose,
  children,
  submitLabel,
  onSubmit,
  submitting,
  canSubmit,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  submitLabel: string;
  onSubmit: () => void;
  submitting: boolean;
  canSubmit: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onMouseDown={onClose}>
      <div
        className="bg-white rounded-2xl shadow-2xl w-[520px] max-w-[calc(100vw-2rem)] p-8"
        onMouseDown={e => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-3">
            <Users className="w-5 h-5 text-gray-900" />
            <h2 className="text-xl font-bold text-gray-900">{title}</h2>
          </div>
          <button onClick={onClose} className="p-1 rounded text-gray-400 hover:bg-gray-100" aria-label="Close">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6">{children}</div>

        <div className="flex justify-end gap-2 mt-8">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button variant="brand" onClick={onSubmit} disabled={submitting || !canSubmit}>
            {submitting ? 'Saving...' : submitLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">{children}</p>;
}

const underlineInput =
  'w-full border-0 border-b border-gray-300 pb-2 text-sm outline-none bg-transparent focus:border-blue-500 transition-colors placeholder:text-gray-400';

/** Read-only id the backend will assign, shown for reference. */
function IdField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <FieldLabel>{label}</FieldLabel>
      <p className="text-sm font-bold text-gray-900 border-b border-gray-300 pb-2">{value}</p>
    </div>
  );
}

/**
 * Add a parent row: a Department for crew, a Rental Agency for rental. Both are
 * top-level elements in their category, which the backend numbers DPT##/AGY##.
 *
 * `options` are suggestions (master department list / agency listing). When
 * `allowFreeText` the name can also be typed, which rental needs since an
 * agency may not be in the directory yet.
 */
export function AddGroupParentModal({
  title,
  idLabel,
  nextId,
  fieldLabel,
  submitLabel,
  options,
  existingNames,
  allowFreeText = false,
  onClose,
  onSave,
}: {
  title: string;
  idLabel: string;
  nextId: string;
  fieldLabel: string;
  submitLabel: string;
  options: Option[];
  existingNames: string[];
  allowFreeText?: boolean;
  onClose: () => void;
  onSave: (name: string) => Promise<void>;
}) {
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);

  const taken = new Set(existingNames.map(n => n.toLowerCase()));
  const available = options.filter(o => !taken.has(o.name.toLowerCase()));

  const submit = async () => {
    if (!name.trim()) return;
    setSaving(true);
    try {
      await onSave(name.trim());
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell
      title={title}
      onClose={onClose}
      submitLabel={submitLabel}
      onSubmit={submit}
      submitting={saving}
      canSubmit={!!name.trim()}
    >
      <IdField label={idLabel} value={nextId} />

      <div>
        <FieldLabel>{fieldLabel}</FieldLabel>
        {allowFreeText ? (
          <>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') submit(); }}
              list="group-parent-suggestions"
              placeholder={`Select or type a ${fieldLabel.toLowerCase()}`}
              className={underlineInput}
              autoFocus
            />
            <datalist id="group-parent-suggestions">
              {available.map(o => <option key={o.id} value={o.name} />)}
            </datalist>
          </>
        ) : (
          <select
            value={name}
            onChange={e => setName(e.target.value)}
            className={`${underlineInput} ${name ? 'text-gray-900' : 'text-gray-400'}`}
          >
            <option value="">Select {fieldLabel}</option>
            {available.map(o => <option key={o.id} value={o.name}>{o.name}</option>)}
          </select>
        )}
        {!allowFreeText && available.length === 0 && (
          <p className="text-xs text-gray-400 mt-2">Everything from the list is already on this project.</p>
        )}
      </div>
    </ModalShell>
  );
}

/**
 * Add a child row: a Crew Member under a Department, or a piece of Equipment
 * under an Agency. The element name carries the role / equipment name.
 */
export function AddGroupChildModal({
  title,
  idLabel,
  nextId,
  parentLabel,
  nameLabel,
  namePlaceholder,
  submitLabel,
  parents,
  defaultParentId,
  nameSuggestions = [],
  withQuantity = false,
  categoryOptions = [],
  onClose,
  onSave,
}: {
  title: string;
  idLabel: string;
  nextId: string;
  parentLabel: string;
  nameLabel: string;
  namePlaceholder: string;
  submitLabel: string;
  parents: Option[];
  defaultParentId?: string | null;
  nameSuggestions?: string[];
  withQuantity?: boolean;
  /** Rental equipment carries a Camera / Sound / G&E style badge. */
  categoryOptions?: string[];
  onClose: () => void;
  onSave: (parentId: string, name: string, quantity: number, subCategory: string) => Promise<void>;
}) {
  const [parentId, setParentId] = useState(defaultParentId ?? '');
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [subCategory, setSubCategory] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (defaultParentId) setParentId(defaultParentId);
  }, [defaultParentId]);

  const qty = Math.max(1, Number(quantity) || 1);

  const submit = async () => {
    if (!parentId || !name.trim()) return;
    setSaving(true);
    try {
      await onSave(parentId, name.trim(), qty, subCategory.trim());
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell
      title={title}
      onClose={onClose}
      submitLabel={submitLabel}
      onSubmit={submit}
      submitting={saving}
      canSubmit={!!parentId && !!name.trim()}
    >
      <IdField label={idLabel} value={nextId} />

      <div>
        <FieldLabel>{parentLabel}</FieldLabel>
        <select
          value={parentId}
          onChange={e => setParentId(e.target.value)}
          className={`${underlineInput} ${parentId ? 'text-gray-900' : 'text-gray-400'}`}
        >
          <option value="">Select {parentLabel}</option>
          {parents.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        {parents.length === 0 && (
          <p className="text-xs text-gray-400 mt-2">Add a {parentLabel.toLowerCase()} first.</p>
        )}
      </div>

      <div>
        <FieldLabel>{nameLabel}</FieldLabel>
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') submit(); }}
          list="group-child-suggestions"
          placeholder={namePlaceholder}
          className={underlineInput}
          autoFocus
        />
        <datalist id="group-child-suggestions">
          {nameSuggestions.map(s => <option key={s} value={s} />)}
        </datalist>
      </div>

      {categoryOptions.length > 0 && (
        <div>
          <FieldLabel>Category</FieldLabel>
          <input
            value={subCategory}
            onChange={e => setSubCategory(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') submit(); }}
            list="group-child-categories"
            placeholder="e.g., Camera, Sound, G&E"
            className={underlineInput}
          />
          <datalist id="group-child-categories">
            {categoryOptions.map(c => <option key={c} value={c} />)}
          </datalist>
        </div>
      )}

      {withQuantity && (
        <div>
          <FieldLabel>Quantity</FieldLabel>
          <input
            type="number"
            min={1}
            value={quantity}
            onChange={e => setQuantity(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') submit(); }}
            className={underlineInput}
          />
        </div>
      )}
    </ModalShell>
  );
}
