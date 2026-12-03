'use client';

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export function Modal({ isOpen, onClose, children }: ModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      // Save current focus
      previousActiveElement.current = document.activeElement as HTMLElement;

      // Add event listener
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';

      // Focus trap - focus first focusable element in modal
      setTimeout(() => {
        if (modalRef.current) {
          const focusableElements = modalRef.current.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
          );
          if (focusableElements.length > 0) {
            (focusableElements[0] as HTMLElement).focus();
          }
        }
      }, 100);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';

      // Restore focus when modal closes
      if (previousActiveElement.current && previousActiveElement.current.focus) {
        previousActiveElement.current.focus();
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Rendered into <body> so no page layer (like the bottom bar with + and the
  // theme switch) can sit on top of it.
  return createPortal(
    // The overlay scrolls, and the inner wrapper is at least screen height and
    // centres the panel. A panel taller than the screen (Settings on a phone)
    // then starts at the top and scrolls, instead of being centred with its
    // top pushed off-screen out of reach.
    <div
      className="fixed inset-0 z-[100] overflow-y-auto overscroll-contain bg-black/30"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div className="flex min-h-full items-center justify-center p-4">
        <div
          ref={modalRef}
          // Same frosted glass as the + menu and project dropdown
          className="text-foreground rounded-3xl p-6 max-w-md w-full border border-glass-border bg-glass-popover backdrop-blur-xl backdrop-saturate-150 shadow-[inset_0_1px_0_var(--glass-highlight),0_24px_60px_-16px_var(--glass-shadow)]"
          onClick={(e) => e.stopPropagation()}
        >
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
}
