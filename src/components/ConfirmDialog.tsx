import type { ReactNode } from "react";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  children: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "default" | "destructive";
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel = "Yes",
  cancelLabel = "Cancel",
  variant = "default",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;

  return (
    <div className="dialog-overlay" onClick={onCancel} aria-hidden="true">
      <div
        className="dialog-window"
        role="alertdialog"
        aria-labelledby="dialog-title"
        aria-modal="true"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="dialog-titlebar">
          <span id="dialog-title">{title}</span>
          <button
            aria-label="Close"
            className="dialog-close"
            onClick={onCancel}
            type="button"
          >
            ✕
          </button>
        </div>
        <div className="dialog-body">{children}</div>
        <div className="dialog-actions">
          <button
            className={`dialog-btn${variant === "destructive" ? " dialog-btn--destructive" : " dialog-btn--primary"}`}
            onClick={onConfirm}
            type="button"
          >
            {confirmLabel}
          </button>
          <button className="dialog-btn" onClick={onCancel} type="button">
            {cancelLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
