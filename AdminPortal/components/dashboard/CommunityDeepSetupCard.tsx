"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ClipboardList, UserPlus, X } from "lucide-react";
import { BonfireIcon } from "@/components/ui/BonfireIcon";

const STORAGE_KEY = "bonfire.admin.dashboard.community-deep-setup.dismissed";

const SETUP_TASKS = [
  {
    id: "invite",
    title: "Invite Residents",
    description: "Add households, roles, and email or SMS invites.",
    href: "/admin/users",
    icon: "userplus" as const,
  },
  {
    id: "amenities",
    title: "Setup Amenities",
    description: "Booking rules, hours, capacity, and guest policies.",
    href: "/admin/community/amenities",
    icon: "amenities" as const,
  },
  {
    id: "violations",
    title: "Setup Violations",
    description: "Categories, cure periods, fines, and escalation.",
    href: "/admin/community/violations",
    icon: "violations" as const,
  },
  {
    id: "approvals",
    title: "Setup Approval Requests",
    description: "ARC checklists, attachments, reviewers, and SLAs.",
    href: "/admin/community/approvals",
    icon: "approval" as const,
  },
] as const;

export function CommunityDeepSetupCard() {
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(STORAGE_KEY)) setDismissed(true);
    } catch {
      /* ignore */
    }
  }, []);

  const dismiss = useCallback(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* ignore */
    }
    setDismissed(true);
  }, []);

  if (dismissed) return null;

  return (
    <section
      className="card overflow-hidden border-bonfire/25 bg-gradient-to-br from-bonfire-light via-white to-bonfire-light/60"
      aria-labelledby="community-deep-setup-title"
    >
      <div className="flex flex-col gap-3 border-b border-bonfire/15 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-bonfire/15 text-bonfire">
            <ClipboardList size={18} strokeWidth={2} aria-hidden />
          </div>
          <h2 id="community-deep-setup-title" className="text-sm font-bold text-text-primary">
            Finish community setup
          </h2>
        </div>
        <button
          type="button"
          onClick={dismiss}
          className="self-end rounded-lg p-1.5 text-text-secondary transition-colors hover:bg-white/80 hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bonfire/40 focus-visible:ring-offset-2 sm:self-auto"
          aria-label="Dismiss setup reminder"
        >
          <X size={16} />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2 p-3 sm:grid-cols-2 sm:p-4 lg:grid-cols-4">
        {SETUP_TASKS.map((task) => (
          <Link
            key={task.id}
            href={task.href}
            className="group flex flex-col rounded-xl border border-bonfire/12 bg-white/90 p-3 shadow-sm transition-colors hover:border-bonfire/30 hover:bg-white"
          >
            <div className="mb-2 flex items-start justify-between gap-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-bonfire/10 text-bonfire">
                {task.icon === "userplus" ? (
                  <UserPlus size={16} strokeWidth={2} aria-hidden />
                ) : (
                  <BonfireIcon id={task.icon} size={16} />
                )}
              </div>
              <ArrowRight
                size={14}
                className="shrink-0 text-text-secondary transition-transform group-hover:translate-x-0.5 group-hover:text-bonfire"
                aria-hidden
              />
            </div>
            <p className="text-sm font-bold text-text-primary">{task.title}</p>
            <p className="mt-1 text-[11px] leading-snug text-text-secondary">{task.description}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
