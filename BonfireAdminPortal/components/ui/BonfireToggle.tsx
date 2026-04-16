"use client";

interface BonfireToggleProps {
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
  label?: string;
}

/**
 * Toggle following the Bonfire Design System spec (node 5:7043).
 * Container: 58×32px, rounded-xl, p-1
 * Knob:      24×24px, rounded-[10px], shadow card
 * OFF — container: gray-light (#e9e5e2), knob: #b5b2b0, position left
 * ON  — container: cypress/20,          knob: cypress,   position right
 */
export function BonfireToggle({ checked, onChange, disabled = false, label }: BonfireToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative w-[58px] h-8 rounded-xl p-1 flex-shrink-0 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cypress focus-visible:ring-offset-2 ${
        checked ? "bg-cypress/20" : "bg-gray-light"
      } ${disabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}`}
    >
      {/* Knob */}
      <span
        className={`absolute top-1 w-6 h-6 rounded-[10px] transition-all duration-200 shadow-[0px_0px_2px_0px_rgba(44,19,7,0.04),0px_4px_12px_0px_rgba(44,19,7,0.05)] ${
          checked
            ? "left-[30px] bg-cypress"
            : "left-1 bg-[#b5b2b0]"
        }`}
      />
    </button>
  );
}
