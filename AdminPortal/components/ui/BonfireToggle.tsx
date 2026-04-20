"use client";

import type { MouseEvent } from "react";

interface BonfireToggleProps {
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
  label?: string;
}

/**
 * Toggle following the Bonfire Design System spec (node 5:7043).
 * Outer control is a ≥44px tap target; inner track stays 58×32px.
 * Stops propagation so parent row `onClick` handlers do not double-toggle.
 */
export function BonfireToggle({ checked, onChange, disabled = false, label }: BonfireToggleProps) {
  function handleActivate(e: MouseEvent<HTMLButtonElement>) {
    e.stopPropagation();
    if (disabled) return;
    onChange(!checked);
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={handleActivate}
      className={`flex h-11 min-h-[44px] w-11 min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-xl border-0 bg-transparent p-0 touch-manipulation transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cypress focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40`}
    >
      <span
        className={`relative flex h-8 w-[58px] shrink-0 items-center rounded-xl p-1 transition-colors duration-200 ${
          checked ? "bg-cypress/20" : "bg-gray-light"
        }`}
        aria-hidden
      >
        <span
          className={`pointer-events-none absolute top-1 h-6 w-6 rounded-[10px] transition-all duration-200 shadow-[0px_0px_2px_0px_rgba(44,19,7,0.04),0px_4px_12px_0px_rgba(44,19,7,0.05)] ${
            checked ? "left-[30px] bg-cypress" : "left-1 bg-[#b5b2b0]"
          }`}
        />
      </span>
    </button>
  );
}
