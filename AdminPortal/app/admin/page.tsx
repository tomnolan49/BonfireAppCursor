"use client";

import { useEffect } from "react";
import { Topbar } from "@/components/dashboard/Topbar";
import { AdminDesktopHintOverlay } from "@/components/dashboard/AdminDesktopHintOverlay";
import { CommunityDeepSetupCard } from "@/components/dashboard/CommunityDeepSetupCard";
import { StatCard } from "@/components/dashboard/StatCard";
import {
  Users, FileText, CalendarDays, TrendingUp,
  CheckCircle2, UserPlus,
  AlertCircle, ArrowRight, RefreshCw,
  Sparkles, ArrowUpRight,
} from "lucide-react";
import { BonfireIcon } from "@/components/ui/BonfireIcon";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DASHBOARD_STATS, RECENT_ACTIVITY, MOCK_COMMUNITY } from "@/lib/mock-data";

// ─── Activity icons ───────────────────────────────────────────────────────────

const ACTIVITY_ICONS: Record<string, React.ReactNode> = {
  "user-check": <CheckCircle2 size={14} className="text-cypress" />,
  alert: <BonfireIcon id="violations" size={14} className="text-bonfire" />,
  dollar: <BonfireIcon id="dues" size={14} className="text-green-600" />,
  clipboard: <FileText size={14} className="text-ocean" />,
  sparkle: <BonfireIcon id="ask-ai" size={14} className="text-indigo-stroke" />,
  calendar: <CalendarDays size={14} className="text-amber-500" />,
  file: <FileText size={14} className="text-text-secondary" />,
};

const ACTIVITY_BG: Record<string, string> = {
  "user-check": "bg-cypress/10",
  alert: "bg-bonfire/10",
  dollar: "bg-green-100",
  clipboard: "bg-ocean/15",
  sparkle: "bg-indigo-stroke/10",
  calendar: "bg-amber-100",
  file: "bg-gray-lightest",
};

const QUICK_QUESTIONS = [
  "Unpaid dues?",
  "Pool rules",
  "Open violations",
  "Pending ARC",
  "Draft a notice",
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const s = DASHBOARD_STATS;
  const router = useRouter();

  // ⌘K / Ctrl+K global shortcut — jump to Ask AI Admin
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        router.push("/admin/ask-ai");
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [router]);

  return (
    <div>
      <AdminDesktopHintOverlay />
      <Topbar title="Dashboard" />

      <main className="p-6 space-y-5 max-w-6xl">

        {/* ── Welcome strip ── */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-text-secondary font-medium">Welcome back, Sarah</p>
            <h2 className="text-lg font-bold text-text-primary">{MOCK_COMMUNITY.name}</h2>
          </div>
          <div className="hidden md:flex items-center gap-2">
            <Link href="/admin/users" className="flex items-center gap-2 rounded-xl border border-border-primary bg-white hover:bg-gray-lightest px-3.5 py-2 text-sm font-semibold text-text-secondary hover:text-text-primary transition-all">
              <UserPlus size={14} /> Invite Residents
            </Link>
            <Link href="/admin/notifications" className="flex items-center gap-2 rounded-xl border border-border-primary bg-white hover:bg-gray-lightest px-3.5 py-2 text-sm font-semibold text-text-secondary hover:text-text-primary transition-all">
              <BonfireIcon id="notifications" size={14} /> Send Notification
            </Link>
          </div>
        </div>

        <CommunityDeepSetupCard />

        {/* ── Quick stats ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard icon={<Users size={16} />} label="Residents" value={s.totalResidents} sub={`${s.pendingInvites} invites pending`} href="/admin/users" tone="cypress" />
          <StatCard icon={<BonfireIcon id="violations" size={16} />} label="Open violations" value={s.openViolations} sub="3 escalated" href="/admin/community/violations" tone="bonfire" />
          <StatCard icon={<BonfireIcon id="dues" size={16} />} label="Dues collected" value={`$${(s.monthlyDuesCollected / 1000).toFixed(1)}k`} sub={`${s.duesCollectionRate}% this month`} href="/admin/community/dues" tone="cypress" />
          <StatCard icon={<BonfireIcon id="approval" size={16} />} label="Pending approvals" value={s.pendingApprovals} sub="ARC requests" href="/admin/community/approvals" tone="indigo" />
        </div>

        {/* ── More stats ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard icon={<TrendingUp size={16} />} label="Collection rate" value={`${s.duesCollectionRate}%`} sub="This month" tone="cypress" />
          <StatCard icon={<BonfireIcon id="events" size={16} />} label="Upcoming events" value={s.upcomingEvents} sub="Next: Pool Party – Jun 7" href="/admin/community/events" tone="amber" />
          <StatCard icon={<BonfireIcon id="newsfeed" size={16} />} label="Posts this week" value={s.newPostsThisWeek} sub="Across all channels" tone="ocean" />
          <StatCard icon={<BonfireIcon id="ask-ai" size={16} />} label="AI insights ready" value={s.aiInsightsAvailable} sub="Tap to review" href="/admin/ask-ai" tone="indigo" />
        </div>

        {/* Bonfire AI — compact, below second stats row */}
        <div className="relative overflow-hidden rounded-2xl border border-border-primary bg-white shadow-card">
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-cypress/[0.06] via-white to-cyan-600/[0.05]"
            aria-hidden
          />

          <div className="relative z-10 p-4 sm:p-5">
            <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cypress/25 bg-cypress-light">
                  <BonfireIcon id="ask-ai" size={16} className="text-cypress" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-text-primary">Bonfire AI</p>
                    <span className="rounded border border-cypress/25 bg-cypress/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-cypress">
                      Beta
                    </span>
                  </div>
                  <p className="text-[11px] text-text-secondary">Ask questions with your community data</p>
                </div>
              </div>
              <Link
                href="/admin/community/ask-ai"
                className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-cypress hover:underline"
              >
                Knowledge base <ArrowUpRight size={11} />
              </Link>
            </div>

            <Link
              href="/admin/ask-ai"
              className="group flex w-full items-center gap-2.5 rounded-xl border border-border-primary bg-white px-3 py-2.5 text-left shadow-sm transition-all hover:border-cypress/35 hover:bg-cypress/[0.03] sm:px-4 sm:py-3"
            >
              <Sparkles size={16} className="shrink-0 text-cypress transition-transform group-hover:scale-105" />
              <span className="min-w-0 flex-1 text-sm font-medium text-text-secondary group-hover:text-text-primary">
                Ask anything about {MOCK_COMMUNITY.name}…
              </span>
              <div className="flex shrink-0 items-center gap-1.5">
                <kbd className="rounded border border-border-primary bg-white px-1 py-0.5 font-mono text-[9px] text-text-secondary">
                  ⌘K
                </kbd>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cypress text-white transition-colors group-hover:bg-cypress-dark">
                  <ArrowRight size={13} />
                </div>
              </div>
            </Link>

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {QUICK_QUESTIONS.map((q) => (
                <Link
                  key={q}
                  href={`/admin/ask-ai?q=${encodeURIComponent(q)}`}
                  className="rounded-lg border border-border-primary bg-white px-2.5 py-1 text-[11px] font-semibold text-text-primary shadow-sm transition-colors hover:border-cypress/30 hover:bg-cypress/[0.04]"
                >
                  {q}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Recent activity */}
          <div className="lg:col-span-2 card">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border-primary">
              <h3 className="text-sm font-bold text-text-primary">Recent Activity</h3>
              <button className="text-xs font-semibold text-cypress hover:underline">View all</button>
            </div>
            <div className="divide-y divide-border-primary">
              {RECENT_ACTIVITY.map((item) => (
                <div key={item.id} className="flex items-start gap-3 px-5 py-3.5 hover:bg-gray-lightest/50 transition-colors">
                  <div className={`mt-0.5 w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${ACTIVITY_BG[item.icon] || "bg-gray-lightest"}`}>
                    {ACTIVITY_ICONS[item.icon] || <AlertCircle size={14} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-text-primary">{item.message}</p>
                    <p className="text-xs text-text-secondary mt-0.5">{item.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick actions */}
          <div className="space-y-3">
            <div className="card">
              <div className="px-5 py-4 border-b border-border-primary">
                <h3 className="text-sm font-bold text-text-primary">Quick Actions</h3>
              </div>
              <div className="p-3 space-y-1">
                {[
                  { label: "Invite new resident", icon: <UserPlus size={14} />, href: "/admin/users", color: "text-cypress" },
                  { label: "Post announcement", icon: <BonfireIcon id="newsfeed" size={14} />, href: "#", color: "text-ocean" },
                  { label: "Add violation", icon: <BonfireIcon id="violations" size={14} />, href: "/admin/community/violations", color: "text-bonfire" },
                  { label: "Create event", icon: <BonfireIcon id="events" size={14} />, href: "/admin/community/events", color: "text-amber-500" },
                  { label: "Update documents", icon: <BonfireIcon id="filehub" size={14} />, href: "/admin/community/filehub", color: "text-text-secondary" },
                  { label: "Regenerate AI insights", icon: <RefreshCw size={14} />, href: "/admin/community/ask-ai", color: "text-indigo-stroke" },
                ].map((a) => (
                  <Link
                    key={a.label}
                    href={a.href}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-text-secondary hover:bg-gray-lightest hover:text-text-primary transition-all group"
                  >
                    <span className={`${a.color} transition-colors`}>{a.icon}</span>
                    {a.label}
                    <ArrowRight size={12} className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                ))}
              </div>
            </div>

            {/* Token usage hint */}
            <div className="card p-5 space-y-3">
              <div className="flex items-center gap-2">
                <BonfireIcon id="ask-ai" size={15} className="text-cypress" />
                <p className="text-sm font-bold text-text-primary">AI Knowledge Base</p>
              </div>
              <div>
                <div className="flex justify-between text-xs text-text-secondary mb-1.5">
                  <span>Tokens used this month</span>
                  <span className="font-semibold text-text-primary">84k / 250k</span>
                </div>
                <div className="h-2 rounded-full bg-gray-lightest overflow-hidden">
                  <div className="h-full rounded-full bg-cypress transition-all" style={{ width: "33.6%" }} />
                </div>
              </div>
              <Link href="/admin/community/ask-ai" className="text-xs font-semibold text-cypress hover:underline flex items-center gap-1">
                Manage sources <ArrowRight size={11} />
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
