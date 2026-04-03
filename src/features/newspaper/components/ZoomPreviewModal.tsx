// components/newspaper/ZoomPreviewModal.tsx
'use client';

import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { createPortal } from 'react-dom';

interface ZoomPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}

export function ZoomPreviewModal({
  isOpen,
  onClose,
  children,
  title,
  subtitle,
}: ZoomPreviewModalProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Lock scroll
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  // Escape key — capture phase, before Radix sees it
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopImmediatePropagation(); onClose(); }
    };
    window.addEventListener('keydown', onKey, { capture: true });
    return () => window.removeEventListener('keydown', onKey, { capture: true });
  }, [isOpen, onClose]);

  // Attach ALL native listeners after mount, capture phase
  useEffect(() => {
    if (!isOpen || !containerRef.current) return;
    const container = containerRef.current;

    const backdrop = container.querySelector<HTMLElement>('[data-zoom-backdrop]');
    const closeBtn = container.querySelector<HTMLElement>('[data-zoom-close]');

    const closeHandler = (e: Event) => {
      e.stopPropagation();
      e.stopImmediatePropagation();
      e.preventDefault();
      onClose();
    };

    backdrop?.addEventListener('pointerdown', closeHandler, { capture: true });
    closeBtn?.addEventListener('pointerdown', closeHandler, { capture: true });
    closeBtn?.addEventListener('click', closeHandler, { capture: true });

    return () => {
      backdrop?.removeEventListener('pointerdown', closeHandler, { capture: true });
      closeBtn?.removeEventListener('pointerdown', closeHandler, { capture: true });
      closeBtn?.removeEventListener('click', closeHandler, { capture: true });
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    // Outermost wrapper — also catches any missed clicks
    <div
      ref={containerRef}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2147483647, // max possible z-index
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'Poppins, sans-serif',
      }}
    >
      {/* Backdrop */}
      <div
        data-zoom-backdrop
        style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(4px)',
          cursor: 'pointer',
        }}
      />

      {/* Card */}
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          background: '#fff',
          borderRadius: '16px',
          boxShadow: '0 25px 60px rgba(0,0,0,0.35)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          width: '90vw',
          maxWidth: '780px',
          maxHeight: '90vh',
        }}
      >
        {/* Header */}
        <div style={{
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 20px',
          borderBottom: '1px solid #f1f5f9',
          background: '#f8fafc',
        }}>
          <div>
            {title && (
              <p style={{ margin: 0, fontSize: '14px', fontWeight: 600, color: '#0f172a' }}>{title}</p>
            )}
            {subtitle && (
              <p style={{ margin: 0, fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>{subtitle}</p>
            )}
          </div>
          {/* Close button — data attr for native listener targeting */}
          <button
            data-zoom-close
            type="button"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              border: 'none',
              background: 'transparent',
              cursor: 'pointer',
              color: '#64748b',
              transition: 'background 0.15s',
              flexShrink: 0,
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = '#e2e8f0'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = 'transparent'; }}
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        {/* Preview area */}
        <div style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '3rem',
          minHeight: '400px',
          background: 'linear-gradient(to bottom, #f8fafc, #fff)',
          overflow: 'hidden',
        }}>
          <div style={{ transform: 'scale(2)', transformOrigin: 'center' }}>
            {children}
          </div>
        </div>

        {/* Footer */}
        <div style={{
          flexShrink: 0,
          padding: '8px 20px',
          borderTop: '1px solid #f1f5f9',
          background: '#f8fafc',
          textAlign: 'center',
        }}>
          <span style={{ fontSize: '11px', color: '#94a3b8' }}>Click outside or press Esc to close</span>
        </div>
      </div>
    </div>,
    document.body
  );
}
