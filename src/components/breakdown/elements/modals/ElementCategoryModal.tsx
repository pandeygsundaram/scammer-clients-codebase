'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Check } from 'lucide-react';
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

const CATEGORY_COLORS = [
  '#EF4444', '#F97316', '#EAB308', '#84CC16', '#22C55E',
  '#10B981', '#14B8A6', '#06B6D4', '#0EA5E9', '#3B82F6',
  '#6366F1', '#8B5CF6', '#A855F7', '#D946EF', '#EC4899',
  '#F43F5E', '#1E293B', '#475569', '#94A3B8', '#8B008B',
];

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
  showElementNumber?: boolean;
  elementNumber?: string;
  onElementNumberChange?: (value: string) => void;
  elementNumberPlaceholder?: string;
  elementNumberLabel?: string;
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
  showElementNumber,
  elementNumber,
  onElementNumberChange,
  elementNumberPlaceholder,
  elementNumberLabel,
}: ElementCategoryModalProps) {
  const title = {
    'edit-element': 'Edit Element',
    'edit-category': 'Edit Category',
    'add-element': 'Add Element',
    'add-category': 'Add Category',
    'delete-element': 'Delete',
    'delete-category': 'Delete',
  }[`${mode}-${target}`];

  return (
    <div className="fixed inset-0 bg-[#ffffffc6] flex items-center justify-center z-[100]">
      <div className="flex flex-col items-start w-[496px] rounded-2xl bg-white shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)] p-8 gap-6">

        {/* Header */}
        <div className="flex items-center gap-[0.875rem] self-stretch">
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        </div>

        {mode === 'delete' ? (
          <>
            <p className="text-sm text-gray-600">
              Are you sure you want to delete <span className="font-semibold">{inputValue}</span>? This action cannot be undone.
            </p>
            <div className="flex w-full justify-center gap-4">
              <Button variant="secondary" onClick={onClose} className="flex-1">Cancel</Button>
              <Button variant="destructive" onClick={onSubmit} className="flex-1">Delete</Button>
            </div>
          </>
        ) : (
          <>
            {/* ID field (Cast/Crew/Rental only) */}
            {showElementNumber && target === 'element' && (
              <div className="flex flex-col items-end gap-2 self-stretch">
                <div className="flex w-full flex-col items-start">
                  <Label className="text-xs font-bold uppercase tracking-widest text-gray-500">{elementNumberLabel ?? 'ID'}</Label>
                  <Input
                    value={elementNumber ?? ''}
                    onChange={(e) => onElementNumberChange?.(e.target.value)}
                    placeholder={elementNumberPlaceholder ?? 'e.g. C001'}
                    autoFocus
                    className="border-0 border-b border-gray-200 rounded-none shadow-none px-[0.125rem] pt-[0.875rem] pb-[0.375rem] focus-visible:ring-0"
                  />
                </div>
              </div>
            )}

            {/* Name field */}
            <div className="flex flex-col gap-2 self-stretch">
              <Label className="text-xs font-bold uppercase tracking-widest text-gray-500">
                {target === 'category' ? 'Category Name' : 'Elements Name'}
              </Label>
              <Input
                value={inputValue}
                onChange={(e) => onInputChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') onSubmit();
                  if (e.key === 'Escape') onClose();
                }}
                placeholder="E.g., Props, Cast, Extras"
                autoFocus={!showElementNumber}
                className="border-0 border-b border-gray-200 rounded-none shadow-none px-[0.125rem] pt-[0.875rem] pb-[0.375rem] focus-visible:ring-0"
              />
            </div>

            {/* Color Palette & Icon Library — categories only */}
            {target === 'category' && (
              <>
                <div className="flex flex-col gap-2 self-stretch">
                  <Label className="text-xs font-bold uppercase tracking-widest text-gray-500">Color Palette</Label>
                  <div className="grid grid-cols-10 gap-2">
                    {CATEGORY_COLORS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => onColorChange(color)}
                        className="w-9 h-9 rounded-full flex items-center justify-center transition-transform hover:scale-110 shrink-0"
                        style={{
                          backgroundColor: color,
                          outline: categoryColor === color ? `3px solid ${color}` : 'none',
                          outlineOffset: '2px',
                        }}
                      >
                        {categoryColor === color && <Check className="w-4 h-4 text-white" strokeWidth={3} />}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-2 self-stretch">
                  <Label className="text-xs font-bold uppercase tracking-widest text-gray-500">Icon Library</Label>
                  <div className="grid grid-cols-10 gap-1">
                    {Object.entries(CATEGORY_ICON_MAP).map(([name, Icon]) => (
                      <button
                        key={name}
                        type="button"
                        title={name}
                        onClick={() => onIconChange?.(categoryIcon === name ? null : name)}
                        className={`p-2 rounded hover:bg-gray-100 transition-colors ${categoryIcon === name ? 'ring-2 ring-offset-1 ring-blue-500 bg-blue-50' : ''}`}
                      >
                        <Icon size={18} style={{ color: categoryColor || '#4b5563' }} />
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Buttons */}
            <div className="flex w-full pt-2 justify-center items-start gap-4">
              <Button variant="secondary" onClick={onClose} className="flex-1">Cancel</Button>
              <Button variant="brand" onClick={onSubmit} className="flex-1">
                {mode === 'edit' ? 'Save' : 'Save Element'}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
