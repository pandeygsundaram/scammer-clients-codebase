'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  User, Users, Package, Shirt, Car, Music, Zap, Star, Camera, Film,
  Mic, Scissors, MapPin, Clock, DollarSign, Flame, Shield, Wrench, Tag, Dog,
  LucideIcon,
} from 'lucide-react';

type ModalMode = 'edit' | 'add' | 'delete';
type ModalTarget = 'element' | 'category';

export const CATEGORY_ICON_MAP: Record<string, LucideIcon> = {
  User, Users, Package, Shirt, Car, Music, Zap, Star, Camera, Film,
  Mic, Scissors, MapPin, Clock, DollarSign, Flame, Shield, Wrench, Tag, Dog,
};

interface ElementCategoryModalProps {
  mode: ModalMode;
  target: ModalTarget;
  inputValue: string;
  onInputChange: (value: string) => void;
  categoryColor: string;
  onColorChange: (color: string) => void;
  categoryIcon?: string | null;
  onIconChange?: (icon: string | null) => void;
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
  categoryIcon,
  onIconChange,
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
            {(target === 'category' || (target === 'element' && mode === 'add')) && (mode === 'add' || mode === 'edit') && (
              <div className="mb-6 space-y-4">
                {mode === 'add' && target === 'category' && (
                  <div>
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
                <div>
                  <Label className="mb-2">Category Icon <span className="text-gray-400 font-normal">(optional)</span></Label>
                  <div className="grid grid-cols-10 gap-1 mt-1">
                    {Object.entries(CATEGORY_ICON_MAP).map(([name, Icon]) => (
                      <button
                        key={name}
                        type="button"
                        title={name}
                        onClick={() => onIconChange?.(categoryIcon === name ? null : name)}
                        className={`p-1.5 rounded hover:bg-gray-100 transition-colors ${categoryIcon === name ? 'ring-2 ring-offset-1 ring-blue-500 bg-blue-50' : ''}`}
                      >
                        <Icon size={16} style={{ color: categoryColor || '#4b5563' }} />
                      </button>
                    ))}
                  </div>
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
