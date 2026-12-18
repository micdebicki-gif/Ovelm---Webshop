import { useEffect, useRef } from 'react';

const FOCUSABLE =
  'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled])';

/** Otwarte okna w kolejności otwierania; ostatnie jest na wierzchu. */
const stack: HTMLElement[] = [];

function focusInside(container: HTMLElement) {
  const target =
    container.querySelector<HTMLElement>('[data-autofocus]') ??
    container.querySelector<HTMLElement>(FOCUSABLE);
  target?.focus();
}

/** Fokus w oknie, blokada przewijania tła, Esc zamyka tylko okno na wierzchu. */
export function useModal(isOpen: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const container = ref.current;
    if (!isOpen || !container) return;

    const previous = document.activeElement as HTMLElement | null;
    stack.push(container);
    document.body.style.overflow = 'hidden';
    focusInside(container);

    const handleKey = (event: KeyboardEvent) => {
      if (stack[stack.length - 1] !== container) return;
      if (event.key === 'Escape') {
        event.stopImmediatePropagation();
        closeRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
      const items = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      const outside = !container.contains(active);
      if (event.shiftKey && (outside || active === first)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (outside || active === last)) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      window.removeEventListener('keydown', handleKey);
      stack.splice(stack.indexOf(container), 1);
      const top = stack[stack.length - 1];
      if (top) {
        if (!top.contains(document.activeElement)) focusInside(top);
        return;
      }
      document.body.style.overflow = '';
      if (previous?.isConnected) previous.focus();
    };
  }, [isOpen]);

  return ref;
}
