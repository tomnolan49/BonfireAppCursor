"use client";

interface ProgressBarProps {
  value: number; // 0–100
  className?: string;
  color?: string;
}

export function ProgressBar({ value, className = "", color = "bg-cypress" }: ProgressBarProps) {
  return (
    <div className={`h-1.5 w-full rounded-full bg-gray-light overflow-hidden ${className}`}>
      <div
        className={`h-full rounded-full transition-all duration-500 ease-out ${color}`}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}
