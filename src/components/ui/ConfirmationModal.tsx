/**
 * components/ui/ConfirmationModal.tsx
 * Reusable confirmation modal with customizable icon, title, message, and actions
 * Built as a thin wrapper around Radix Dialog for full a11y support
 * Includes error handling for onConfirm failures
 */

import React, { useState } from 'react';
import { Trash2, AlertTriangle, Info, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export type ModalVariant = 'danger' | 'warning' | 'info';

export interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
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
  const [internalLoading, setInternalLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Variant-based styling
  const variantStyles = {
    danger: {
      iconBg: 'bg-red-50',
      iconColor: 'text-red-500',
      buttonBg: 'bg-red-400 hover:bg-red-500 disabled:bg-red-300',
      defaultIcon: <Trash2 className="w-5 h-5" strokeWidth={2.5} />,
    },
    warning: {
      iconBg: 'bg-amber-50',
      iconColor: 'text-amber-500',
      buttonBg: 'bg-amber-400 hover:bg-amber-500 disabled:bg-amber-300',
      defaultIcon: <AlertTriangle className="w-7 h-7" strokeWidth={2.5} />,
    },
    info: {
      iconBg: 'bg-blue-50',
      iconColor: 'text-blue-500',
      buttonBg: 'bg-blue-400 hover:bg-blue-500 disabled:bg-blue-300',
      defaultIcon: <Info className="w-7 h-7" strokeWidth={2.5} />,
    },
  };

  const styles = variantStyles[variant];
  const loading = isLoading || internalLoading;

  // Handle confirm with error handling
  const handleConfirm = async () => {
    setError(null);
    setInternalLoading(true);

    try {
      await Promise.resolve(onConfirm());
    } catch (err) {
      console.error('ConfirmationModal: onConfirm failed:', err);
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
      setInternalLoading(false);
      return; // Keep modal open on error
    }

    setInternalLoading(false);
    // Only close on success (parent's onConfirm should handle success and call onClose if needed)
  };

  // Handle close - clear error state
  const handleClose = () => {
    if (!loading) {
      setError(null);
      onClose();
    }
  };

  // Handle open change from Radix Dialog
  const handleOpenChange = (open: boolean) => {
    if (!open) {
      handleClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent 
        className="sm:max-w-lg p-0 gap-0 rounded-3xl overflow-visible"
        // Prevent closing on escape or backdrop click when loading
        onEscapeKeyDown={(e) => loading && e.preventDefault()}
        onPointerDownOutside={(e) => loading && e.preventDefault()}
        onInteractOutside={(e) => loading && e.preventDefault()}
      >
        {/* Content */}
        <div className="px-10 pt-10 pb-6">
          {/* Icon + Title Row */}
          <DialogHeader className="text-left mb-2">
            <div className="flex items-center gap-4">
              <div 
                className={`shrink-0 w-[44px] h-[44px] rounded-full ${styles.iconBg} flex items-center justify-center ${styles.iconColor}`} 
                aria-hidden="true"
              >
                {icon || styles.defaultIcon}
              </div>
              <DialogTitle className="text-[20px] font-bold text-zinc-900 leading-tight">
                {title}
              </DialogTitle>
            </div>
          </DialogHeader>

          {/* Message - Below icon, aligned with text */}
          <div className="ml-[62px] mb-4">
            <DialogDescription className="text-[14px] text-zinc-500 leading-relaxed">
              {message}
            </DialogDescription>
          </div>

          {/* Error Display */}
          {error && (
            <div className="ml-[62px] mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600 font-medium">
                {error}
              </p>
            </div>
          )}

          {/* Actions - Right aligned */}
          <DialogFooter className="sm:justify-end gap-4">
            <button
              onClick={handleClose}
              disabled={loading}
              className="h-10 px-4 py-2 rounded-[14px] text-[14px] font-medium text-zinc-700 bg-white border-2 border-zinc-200 hover:bg-zinc-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-[0px_1px_2px_-1px_rgba(0,0,0,0.1),0px_1px_3px_0px_rgba(0,0,0,0.1)]"
              aria-label={`Cancel ${title.toLowerCase()}`}
            >
              {cancelText}
            </button>
            <button
              onClick={handleConfirm}
              disabled={loading}
              className={`h-10 px-4 py-3 rounded-[14px] text-[14px] font-semibold text-white ${styles.buttonBg} transition-colors flex items-center gap-3 disabled:cursor-not-allowed shadow-sm`}
              aria-label={`Confirm ${title.toLowerCase()}`}
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <span aria-hidden="true">{icon || styles.defaultIcon}</span>
                  <span>{confirmText}</span>
                </>
              )}
            </button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}
