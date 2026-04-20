"use client";

import { AlertTriangle } from "lucide-react";

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancel",
  variant = "danger",
  busy,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  variant?: "danger" | "primary";
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;

  const confirmClass =
    variant === "danger"
      ? "btn-primary bg-bonfire hover:brightness-95 border-0 text-white"
      : "btn-primary";

  return (
    <>
      <div className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-[2px]" onClick={busy ? undefined : onCancel} />
      <div
        className="fixed left-1/2 top-1/2 z-[70] w-[min(92vw,400px)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border-primary bg-white p-5 shadow-modal"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-desc"
      >
        <div className="flex gap-3">
          <div
            className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl ${
              variant === "danger" ? "bg-bonfire/10 text-bonfire" : "bg-cypress/10 text-cypress"
            }`}
          >
            <AlertTriangle size={20} />
          </div>
          <div className="min-w-0">
            <h2 id="confirm-title" className="text-base font-bold text-text-primary">
              {title}
            </h2>
            <p id="confirm-desc" className="mt-1 text-sm text-text-secondary leading-relaxed">
              {description}
            </p>
          </div>
        </div>
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" className="btn-secondary text-sm py-2.5 sm:min-w-[100px]" onClick={onCancel} disabled={busy}>
            {cancelLabel}
          </button>
          <button type="button" className={`text-sm py-2.5 sm:min-w-[100px] ${confirmClass}`} onClick={onConfirm} disabled={busy}>
            {busy ? "Please wait…" : confirmLabel}
          </button>
        </div>
      </div>
    </>
  );
}
