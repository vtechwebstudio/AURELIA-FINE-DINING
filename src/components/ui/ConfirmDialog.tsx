'use client';

import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'default' | 'danger';
  loading?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

/**
 * Accessible confirmation modal built on the native HTML <dialog> element.
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'default',
  loading = false,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="aurelia-dialog max-w-md"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-desc"
      onCancel={(event) => {
        event.preventDefault();
        if (!loading) onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current && !loading) {
          onClose();
        }
      }}
    >
      <div className="border border-gold/35 bg-white p-7 text-charcoal shadow-editorial sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <h2
            id="confirm-dialog-title"
            className="font-serif text-3xl font-normal text-charcoal"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="p-1 text-charcoal/50 transition-colors hover:text-charcoal disabled:opacity-40"
            aria-label="Close dialog"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p
          id="confirm-dialog-desc"
          className="mt-4 text-sm leading-relaxed text-charcoal/75"
        >
          {description}
        </p>

        <div className="mt-8 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="btn-outline-dark px-5 py-2.5 text-[0.7rem]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={cn(
              'inline-flex items-center justify-center border px-6 py-2.5 text-[0.7rem] font-medium uppercase tracking-[0.18em] transition-colors disabled:cursor-not-allowed disabled:opacity-60',
              variant === 'danger'
                ? 'border-rose-800 bg-rose-800 text-white hover:bg-rose-900'
                : 'border-gold bg-gold text-charcoal hover:bg-gold-light',
            )}
          >
            {loading ? 'Updating…' : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
