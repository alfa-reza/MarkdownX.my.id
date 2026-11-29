interface ConfirmDialogProps {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181715]/50 backdrop-blur-[1px] p-4 no-print"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-xl bg-[#F7F6F2] dark:bg-[#201F1C] border border-[#E4E1D8] dark:border-[#32302B] shadow-2xl p-5"
      >
        <h2
          id="confirm-dialog-title"
          className="text-base font-semibold text-[#1E1D1B] dark:text-[#ECEAE4] mb-1.5"
        >
          {title}
        </h2>
        <p className="text-sm text-[#5C5850] dark:text-[#A6A197] leading-relaxed mb-5">
          {message}
        </p>
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 min-h-[40px] rounded-lg border border-[#DCD8CD] dark:border-[#35332E] text-sm font-medium text-[#3D3B37] dark:text-[#D5D1C8] hover:bg-[#ECE9E1] dark:hover:bg-[#2B2A26] transition-colors cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 min-h-[40px] rounded-lg bg-[#8E3B35] hover:bg-[#7A322D] text-[#FAF8F5] text-sm font-medium transition-colors cursor-pointer"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
