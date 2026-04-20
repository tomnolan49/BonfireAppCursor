"use client";

import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

export type ToastKind = "success" | "error" | "info";

export function ToastBanner({
  kind,
  title,
  message,
  onDismiss,
}: {
  kind: ToastKind;
  title: string;
  message?: string;
  onDismiss: () => void;
}) {
  const styles: Record<ToastKind, string> = {
    success: "border-cypress/25 bg-cypress/5 text-text-primary",
    error: "border-bonfire/30 bg-bonfire/5 text-text-primary",
    info: "border-border-primary bg-gray-lightest text-text-primary",
  };
  const Icon =
    kind === "success" ? CheckCircle2 : kind === "error" ? AlertCircle : Info;
  const iconClass =
    kind === "success" ? "text-cypress" : kind === "error" ? "text-bonfire" : "text-text-secondary";

  return (
    <div
      role="status"
      className={`flex gap-3 rounded-xl border px-4 py-3 shadow-sm ${styles[kind]}`}
    >
      <Icon size={18} className={`mt-0.5 flex-shrink-0 ${iconClass}`} aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{title}</p>
        {message ? <p className="mt-0.5 text-xs text-text-secondary leading-relaxed">{message}</p> : null}
      </div>
      <button
        type="button"
        onClick={onDismiss}
        className="flex-shrink-0 rounded-lg p-1 text-text-secondary hover:bg-white/60 hover:text-text-primary"
        aria-label="Dismiss"
      >
        <X size={16} />
      </button>
    </div>
  );
}
