"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Monitor, X } from "lucide-react";

const DISMISS_KEY = "bonfire.admin.desktop-hint.dismissed";
/** Set in Step5Review when redirecting to /admin after launch */
export const ADMIN_DESKTOP_HINT_SESSION_KEY = "bonfire.admin.showDesktopHint";

function useIsBelowLg() {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const sync = () => setNarrow(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return narrow;
}

/**
 * After launching from the wizard, shows once on the dashboard at viewports below `lg`
 * until dismissed. Persists dismissal in localStorage.
 */
export function AdminDesktopHintOverlay() {
  const [open, setOpen] = useState(false);
  const belowLg = useIsBelowLg();
  const primaryRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!belowLg) {
      setOpen(false);
      return;
    }
    try {
      if (window.localStorage.getItem(DISMISS_KEY)) return;
      if (window.sessionStorage.getItem(ADMIN_DESKTOP_HINT_SESSION_KEY) !== "1") return;
      setOpen(true);
    } catch {
      /* ignore */
    }
  }, [belowLg]);

  const dismiss = useCallback(() => {
    try {
      window.localStorage.setItem(DISMISS_KEY, "1");
      window.sessionStorage.removeItem(ADMIN_DESKTOP_HINT_SESSION_KEY);
    } catch {
      /* ignore */
    }
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => primaryRef.current?.focus(), 50);
    return () => {
      document.body.style.overflow = prev;
      window.clearTimeout(t);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, dismiss]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-end justify-center p-0 sm:items-center sm:p-6">
      <button
        type="button"
        aria-label="Dismiss desktop hint"
        className="absolute inset-0 bg-black/45 backdrop-blur-[2px] motion-safe:animate-fade-in motion-reduce:animate-none"
        onClick={dismiss}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-desktop-hint-title"
        aria-describedby="admin-desktop-hint-desc"
        className="relative z-[111] w-full max-w-md motion-safe:animate-fade-up motion-reduce:animate-none overflow-hidden rounded-t-3xl border border-border-primary border-b-0 bg-white shadow-modal sm:rounded-3xl sm:border-b"
      >
        <div className="relative flex items-start gap-3 border-b border-border-primary bg-gray-lightest/80 px-5 py-4 sm:px-6">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-cypress/15 text-cypress">
            <Monitor size={22} strokeWidth={2} aria-hidden />
          </div>
          <div className="min-w-0 flex-1 pt-0.5">
            <h2 id="admin-desktop-hint-title" className="text-base font-bold text-text-primary">
              Best on a desktop browser
            </h2>
            <p id="admin-desktop-hint-desc" className="mt-1 text-sm leading-relaxed text-text-secondary">
              The admin portal is designed for larger screens. For the full experience, open this
              page on a computer when you can.
            </p>
          </div>
          <button
            type="button"
            onClick={dismiss}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-white hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cypress focus-visible:ring-offset-2"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-5 pb-5 pt-4 sm:px-6 sm:pb-6">
          <button
            ref={primaryRef}
            type="button"
            onClick={dismiss}
            className="btn-primary w-full py-3 text-base"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
