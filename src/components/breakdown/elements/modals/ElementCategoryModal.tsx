'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type ModalMode = 'edit' | 'add' | 'delete';
type ModalTarget = 'element' | 'category';

interface ElementCategoryModalProps {
  mode: ModalMode;
  target: ModalTarget;
  inputValue: string;
  onInputChange: (value: string) => void;
  categoryColor: string;
  onColorChange: (color: string) => void;
  onSubmit: () => void;
  onClose: () => void;
}

export function ElementCategoryModal({
  mode,
  target,
  inputValue,
  onInputChange,
  categoryColor,
  onColorChange,
  onSubmit,
  onClose,
}: ElementCategoryModalProps) {
  const title = {
    'edit-element': 'Edit Element Name',
    'edit-category': 'Edit Category Name',
    'add-element': 'Add New Element',
    'add-category': 'Add New Category',
    'delete-element': 'Delete',
    'delete-category': 'Delete',
  }[`${mode}-${target}`];

  return (
    <div className="fixed inset-0 bg-[#ffffffc6] flex items-center justify-center z-[100]">
      <div className="rounded-lg shadow-lg p-6 max-w-sm mx-4 bg-white">
        <h3 className="text-lg font-medium text-gray-900 mb-4">{title}</h3>

        {mode === 'delete' ? (
          <>
            <p className="text-sm text-gray-600 mb-6">
              Are you sure you want to delete <span className="font-semibold">{inputValue}</span>? This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-end">
              <Button variant="secondary" onClick={onClose}>Cancel</Button>
              <Button variant="destructive" onClick={onSubmit}>Delete</Button>
            </div>
          </>
        ) : (
          <>
            <Input
              value={inputValue}
              onChange={(e) => onInputChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') onSubmit();
                if (e.key === 'Escape') onClose();
              }}
              placeholder={target === 'element' ? 'Element name' : 'Category name'}
              className="mb-4"
              autoFocus
            />
            {target === 'category' && mode === 'add' && (
              <div className="mb-6">
                <Label className="mb-2">Category Color</Label>
                <div className="flex items-center gap-3 mt-1">
                  <input
                    type="color"
                    value={categoryColor}
                    onChange={(e) => onColorChange(e.target.value)}
                    className="w-16 h-10 rounded-lg cursor-pointer border-none"
                  />
                  <span className="text-sm text-gray-600">Selected: {categoryColor}</span>
                </div>
              </div>
            )}
            <div className="flex gap-3 justify-end">
              <Button variant="secondary" onClick={onClose}>Cancel</Button>
              <Button variant="brand" onClick={onSubmit}>
                {mode === 'edit' ? 'Save' : 'Add'}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
