"use client";

interface StepIndicatorProps {
  steps: string[];
  current: number; // 0-indexed
}

export function StepIndicator({ steps, current }: StepIndicatorProps) {
  return (
    <div className="flex items-center gap-0">
      {steps.map((step, i) => (
        <div key={i} className="flex items-center">
          <div className="flex flex-col items-center gap-1">
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                i < current
                  ? "bg-cypress text-white"
                  : i === current
                  ? "bg-cypress text-white ring-4 ring-cypress/20"
                  : "bg-gray-light text-text-secondary"
              }`}
            >
              {i < current ? (
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M2 6L5 9L10 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : (
                i + 1
              )}
            </div>
            <span
              className={`text-xs font-medium whitespace-nowrap hidden sm:block ${
                i <= current ? "text-text-primary" : "text-text-secondary"
              }`}
            >
              {step}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div
              className={`w-8 sm:w-12 h-px mb-4 mx-1 transition-all duration-500 ${
                i < current ? "bg-cypress" : "bg-gray-light"
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
}
