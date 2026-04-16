"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

/**
 * Shared stat card used across every admin page.
 *
 * Layout: compact horizontal row.
 *   [ 36x36 icon chip ] [ value (text-xl bold) + label (text-xs secondary) ]  [→]
 *
 * Heights land around 60–75px so stat strips never dominate the page.
 * When rendering a strip, use:
 *   <div className="grid grid-cols-2 md:grid-cols-4 gap-3"> … </div>
 */

export type StatTone =
  | "cypress"
  | "bonfire"
  | "ocean"
  | "indigo"
  | "amber"
  | "emerald"
  | "violet"
  | "rose"
  | "slate"
  | "neutral";

const TONE_MAP: Record<StatTone, string> = {
  cypress: "bg-cypress/10 text-cypress",
  bonfire: "bg-bonfire/10 text-bonfire",
  ocean: "bg-ocean/20 text-ocean",
  indigo: "bg-indigo-stroke/15 text-indigo-stroke",
  amber: "bg-amber-100 text-amber-600",
  emerald: "bg-emerald-100 text-emerald-600",
  violet: "bg-violet-100 text-violet-600",
  rose: "bg-rose-100 text-rose-600",
  slate: "bg-slate-100 text-slate-600",
  neutral: "bg-gray-lightest text-text-secondary",
};

export interface StatCardProps {
  label: string;
  value: ReactNode;
  icon?: ReactNode;
  tone?: StatTone;
  /** Short supporting line underneath the label. */
  sub?: ReactNode;
  /** If set, the whole card becomes a link and shows a chevron. */
  href?: string;
  /** When true, highlights the card with an amber ring — useful for "needs attention" stats. */
  alert?: boolean;
}

export function StatCard({
  label,
  value,
  icon,
  tone = "neutral",
  sub,
  href,
  alert,
}: StatCardProps) {
  const ringCls = alert ? "ring-2 ring-amber-300/60" : "";
  const interactive = href
    ? "hover:shadow-card-hover transition-shadow duration-200"
    : "";

  const inner = (
    <div
      className={`card px-3.5 py-3 flex items-center gap-3 ${ringCls} ${interactive}`}
    >
      {icon && (
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${TONE_MAP[tone]}`}
        >
          {icon}
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-xl font-bold text-text-primary leading-tight truncate">
          {typeof value === "number" ? value.toLocaleString() : value}
        </p>
        <p className="text-xs text-text-secondary leading-tight mt-0.5 truncate">
          {label}
        </p>
        {sub && (
          <p className="text-[10px] text-text-secondary/80 font-medium leading-tight mt-0.5 truncate">
            {sub}
          </p>
        )}
      </div>
      {href && (
        <ArrowRight
          size={13}
          className="text-text-secondary flex-shrink-0"
          aria-hidden="true"
        />
      )}
    </div>
  );

  return href ? (
    <Link href={href} className="block">
      {inner}
    </Link>
  ) : (
    inner
  );
}
