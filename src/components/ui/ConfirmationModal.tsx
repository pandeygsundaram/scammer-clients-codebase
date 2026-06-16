/**
 * components/ui/ConfirmationModal.tsx
 * Reusable confirmation modal with customizable icon, title, message, and actions
 * Design matches the "Delete Ad Format" modal exactly
 */

import React from 'react';
import { X, Trash2, AlertTriangle, Info } from 'lucide-react';

export type ModalVariant = 'danger' | 'warning' | 'info';

export interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: ModalVariant;
  icon?: React.ReactNode;
  isLoading?: boolean;
}

export default function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Delete Item',
  cancelText = 'Cancel',
  variant = 'danger',
  icon,
  isLoading = false,
}: ConfirmationModalProps) {
  if (!isOpen) return null;

  // Variant-based styling
  const variantStyles = {
    danger: {
      iconBg: 'bg-red-50',
      iconColor: 'text-red-500',
      buttonBg: 'bg-red-400 hover:bg-red-500',
      defaultIcon: <Trash2 className="w-5 h-5" strokeWidth={2.5} />,
    },
    warning: {
      iconBg: 'bg-amber-50',
      iconColor: 'text-amber-500',
      buttonBg: 'bg-amber-400 hover:bg-amber-500',
      defaultIcon: <AlertTriangle className="w-7 h-7" strokeWidth={2.5} />,
    },
    info: {
      iconBg: 'bg-blue-50',
      iconColor: 'text-blue-500',
      buttonBg: 'bg-blue-400 hover:bg-blue-500',
      defaultIcon: <Info className="w-7 h-7" strokeWidth={2.5} />,
    },
  };

  const styles = variantStyles[variant];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-[2px] px-4">
      <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-visible animate-in fade-in zoom-in-95 duration-200">
        {/* Close Button - Top Right */}
        <button
          onClick={onClose}
          className="absolute top-7 right-7 text-zinc-400 hover:text-zinc-600 transition-colors z-10"
          disabled={isLoading}
        >
          <X className="w-7 h-7" strokeWidth={2} />
        </button>

        {/* Content */}
        <div className="px-10 pt-10 pb-6">
          {/* Icon + Title Row */}
          <div className="flex items-center gap-4 mb-2">
            <div className={`shrink-0 w-[44px] h-[44px] rounded-full ${styles.iconBg} flex items-center justify-center ${styles.iconColor}`}>
              {icon || styles.defaultIcon}
            </div>
            <h3 className="text-[20px] font-bold text-zinc-900 leading-tight">{title}</h3>
          </div>

          {/* Message - Below icon, aligned with text */}
          <div className="ml-[62px] mb-6">
            <p className="text-[14px] text-zinc-500 leading-relaxed">{message}</p>
          </div>

          {/* Actions - Centered */}
          <div className="flex items-center justify-end gap-4">
            <button
              onClick={onClose}
              disabled={isLoading}
              className="h-10 px-4 py-2 rounded-[14px] text-[14px] font-medium text-zinc-700 bg-white border-2 border-zinc-200 hover:bg-zinc-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-[0px_1px_2px_-1px_rgba(0,0,0,0.1),0px_1px_3px_0px_rgba(0,0,0,0.1)]"
            >
              {cancelText}
            </button>
            <button
              onClick={onConfirm}
              disabled={isLoading}
              className={`h-10 px-4 py-3 rounded-[14px] text-[14px] font-semibold text-white ${styles.buttonBg} transition-colors flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm`}
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Processing...
                </>
              ) : (
                <>
                  {icon || styles.defaultIcon}
                  {confirmText}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
