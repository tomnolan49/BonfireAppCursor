"use client";

interface StepIndicatorProps {
  steps: string[];
  current: number; // 0-indexed
}

/**
 * Equal-width step columns: each column is `flex-1` with [left line][circle][right line].
 * Lines use transparent outside the first/last column so spacing stays symmetric and
 * connectors between steps are one color per half (meeting at column boundaries).
 */
export function StepIndicator({ steps, current }: StepIndicatorProps) {
  const n = steps.length;

  return (
    <div className="w-full min-w-0 max-w-full">
      <div className="flex w-full">
        {steps.map((step, i) => (
          <div
            key={`step-${i}`}
            className="flex min-w-0 flex-1 flex-col items-center gap-y-1.5 sm:gap-y-2"
          >
            {/* Row 1: circle centered in equal column; dash halves meet at borders */}
            <div className="flex w-full items-center">
              <div
                className={`h-0.5 min-h-px flex-1 rounded-full ${
                  i === 0
                    ? "bg-transparent"
                    : i - 1 < current
                      ? "bg-cypress"
                      : "bg-gray-light"
                }`}
                aria-hidden
              />
              <div
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold transition-all duration-300 sm:h-7 sm:w-7 sm:text-xs ${
                  i < current
                    ? "bg-cypress text-white"
                    : i === current
                      ? "bg-cypress text-white ring-2 ring-cypress/25 sm:ring-4 sm:ring-cypress/20"
                      : "bg-gray-light text-text-secondary"
                }`}
              >
                {i < current ? (
                  <svg width="11" height="11" viewBox="0 0 12 12" fill="none" className="sm:h-3 sm:w-3">
                    <path
                      d="M2 6L5 9L10 3"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : (
                  i + 1
                )}
              </div>
              <div
                className={`h-0.5 min-h-px flex-1 rounded-full ${
                  i === n - 1
                    ? "bg-transparent"
                    : i < current
                      ? "bg-cypress"
                      : "bg-gray-light"
                }`}
                aria-hidden
              />
            </div>

            {/* Row 2: label in same column (sm+) */}
            <div className="hidden min-w-0 w-full px-0.5 text-center sm:block">
              <span
                className={`block truncate text-[10px] font-medium leading-tight sm:text-xs ${
                  i <= current ? "text-text-primary" : "text-text-secondary"
                }`}
                title={step}
              >
                {step}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
