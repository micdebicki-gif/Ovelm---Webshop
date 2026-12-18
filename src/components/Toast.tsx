import { X } from 'lucide-react';
import { useEffect } from 'react';

export interface ToastData {
  id: number;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  kind?: 'cart' | 'undo';
}

interface ToastProps {
  toast: ToastData;
  onClose: () => void;
}

/** Na telefonie pod nagłówkiem (nie zasłania paska zakupu), na komputerze w lewym dolnym rogu. */
export function Toast({ toast, onClose }: ToastProps) {
  useEffect(() => {
    const timer = window.setTimeout(onClose, 5000);
    return () => window.clearTimeout(timer);
  }, [toast.id, onClose]);

  return (
    <div
      role="status"
      className="fixed z-[55] inset-x-4 top-20 sm:top-auto sm:bottom-6 sm:left-6 sm:right-auto sm:max-w-sm flex items-center gap-3 rounded-xl border border-white/15 bg-[#13131B] px-4 py-3 shadow-2xl"
    >
      <p className="flex-1 min-w-0 text-sm text-white truncate">{toast.message}</p>
      {toast.actionLabel && (
        <button
          type="button"
          onClick={() => {
            toast.onAction?.();
            onClose();
          }}
          className="shrink-0 text-sm font-medium text-violet-300 hover:text-white underline underline-offset-4"
        >
          {toast.actionLabel}
        </button>
      )}
      <button
        type="button"
        onClick={onClose}
        aria-label="Zamknij powiadomienie"
        className="shrink-0 p-1 text-zinc-400 hover:text-white rounded-md"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}
