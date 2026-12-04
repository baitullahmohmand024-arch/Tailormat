import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel,
  destructive = false,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060C17]/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="tm-screen-enter w-full max-w-sm rounded-2xl bg-[#F8F7F3] dark:bg-[#101C30] border border-[#0B1424]/12 dark:border-white/12 p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                destructive
                  ? 'bg-red-500/12 border-red-500/25 text-red-600 dark:text-red-400'
                  : 'bg-[#D6A64B]/14 border-[#D6A64B]/30 text-[#9F7422] dark:text-[#D6A64B]'
              }`}
            >
              <AlertTriangle className="h-4.5 w-4.5" />
            </div>
            <h3
              id="confirm-dialog-title"
              className="text-base font-semibold tracking-tight text-[#0B1424] dark:text-[#F8F7F3]"
            >
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[38px] min-w-[38px] -m-1.5 flex items-center justify-center rounded-lg text-[#6B7688] dark:text-[#9BA8BA] hover:text-[#0B1424] dark:hover:text-[#F8F7F3] hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
            aria-label={cancelLabel}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3.5 text-sm leading-relaxed text-[#465164] dark:text-[#9BA8BA]">
          {message}
        </p>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#0B1424]/14 dark:border-white/14 bg-transparent text-sm font-medium text-[#0B1424] dark:text-[#F8F7F3] hover:bg-[#0B1424]/5 dark:hover:bg-white/5 active:scale-[0.985] transition whitespace-nowrap"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`min-h-[44px] px-5 py-2 rounded-xl text-sm font-semibold active:scale-[0.985] transition whitespace-nowrap ${
              destructive
                ? 'bg-red-600 text-white hover:bg-red-700'
                : 'bg-[#D6A64B] text-[#0B1424] hover:bg-[#E0B55E]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
