import { useRef } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { useModalBehavior } from '../../hooks/useModalBehavior';

export default function ConfirmModal({
  open,
  title = 'Xác nhận thao tác',
  message,
  confirmText = 'Xác nhận',
  cancelText = 'Hủy bỏ',
  variant = 'danger',
  onConfirm,
  onCancel,
}) {
  const modalRef = useRef(null);

  useModalBehavior({
    isOpen: open,
    onClose: onCancel,
    containerRef: modalRef,
    autoFocus: false,
  });

  if (!open) return null;

  const btnStyle =
    variant === 'danger'
      ? 'bg-rose-600 hover:bg-rose-700 text-white'
      : 'bg-[#043947] hover:bg-[#032c37] text-white';

  return (
    <div
      onClick={onCancel}
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div
        ref={modalRef}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl dark:bg-slate-900 sm:rounded-2xl"
      >
        <div className="shrink-0 border-b border-slate-100 px-5 pb-3 pt-2.5 dark:border-slate-800 sm:px-6 sm:pt-5">
          <div className="mx-auto mb-2.5 h-1.5 w-10 rounded-full bg-slate-200 dark:bg-slate-700 sm:hidden" />
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 sm:text-lg">
                {title}
              </h3>
            </div>
            <button
              type="button"
              onClick={onCancel}
              aria-label="Đóng"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 sm:min-h-0 sm:min-w-0 sm:p-1"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4 sm:px-6">
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{message}</p>
        </div>

        <div className="flex shrink-0 justify-end gap-2.5 border-t border-slate-100 bg-white/95 px-5 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] dark:border-slate-800 dark:bg-slate-900/95 sm:px-6 sm:py-4">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 sm:min-h-0"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`min-h-[44px] rounded-full px-5 py-2 text-sm font-medium shadow-sm sm:min-h-0 ${btnStyle}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
