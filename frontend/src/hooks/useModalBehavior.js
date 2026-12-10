import { useEffect, useRef } from 'react';

let openModalCount = 0;
let previousBodyOverflow = '';

export function useModalBehavior({
  isOpen,
  onClose,
  containerRef,
  closeOnEscape = true,
  lockScroll = true,
  autoFocus = true,
}) {
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen || !lockScroll) return;

    if (openModalCount === 0) {
      previousBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    openModalCount += 1;

    return () => {
      openModalCount = Math.max(0, openModalCount - 1);
      if (openModalCount === 0) {
        document.body.style.overflow = previousBodyOverflow;
      }
    };
  }, [isOpen, lockScroll]);

  useEffect(() => {
    if (!isOpen || !closeOnEscape) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current?.();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, closeOnEscape]);

  useEffect(() => {
    if (!isOpen || !autoFocus) return;

    const timer = setTimeout(() => {
      const container = containerRef?.current;
      if (!container) return;

      const focusTarget = container.querySelector(
        'input:not([type="hidden"]):not([disabled]):not([readonly]), select:not([disabled]), textarea:not([disabled])'
      );
      if (focusTarget && typeof focusTarget.focus === 'function') {
        focusTarget.focus();
      }
    }, 30);

    return () => clearTimeout(timer);
  }, [isOpen, autoFocus, containerRef]);
}
