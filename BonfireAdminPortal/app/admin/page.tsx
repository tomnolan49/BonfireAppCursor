"use client";

import { useState, useEffect, useCallback } from "react";
import { Topbar } from "@/components/dashboard/Topbar";
import { SearchAIOverlay } from "@/components/dashboard/SearchAIOverlay";
import { StatCard } from "@/components/dashboard/StatCard";
import {
  Users, FileText, CalendarDays, TrendingUp,
  CheckCircle2, UserPlus,
  AlertCircle, ArrowRight, RefreshCw,
  Sparkles, Zap, ArrowUpRight,
} from "lucide-react";
import { BonfireIcon } from "@/components/ui/BonfireIcon";
import Link from "next/link";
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

// ─── AI Insights data ─────────────────────────────────────────────────────────

const AI_INSIGHTS = [
  {
    id: "dues",
    icon: "dues" as const,
    iconColor: "text-amber-300",
    iconBg: "bg-amber-400/20",
    label: "Dues Alert",
    detail: "23 units have overdue balances — 8 exceeding 60 days",
    action: "Review balances",
    query: "Which residents have outstanding dues this month?",
    href: "/admin/community/dues",
  },
  {
    id: "violations",
    icon: "violations" as const,
    iconColor: "text-red-300",
    iconBg: "bg-red-400/20",
    label: "Compliance",
    detail: "14 open violations — 3 require immediate board escalation",
    action: "View violations",
    query: "Show me current open violations",
    href: "/admin/community/violations",
  },
  {
    id: "amenities",
    icon: "amenities" as const,
    iconColor: "text-cyan-300",
    iconBg: "bg-cyan-400/20",
    label: "High Demand",
    detail: "Pool reservations fully booked this weekend — 6 pending approvals",
    action: "Manage bookings",
    query: "Which amenities are available this weekend?",
    href: "/admin/community/amenities",
  },
  {
    id: "newsfeed",
    icon: "newsfeed" as const,
    iconColor: "text-purple-300",
    iconBg: "bg-purple-400/20",
    label: "Engagement up",
    detail: "Resident activity increased 18% — 34 new posts this week",
    action: "See activity",
    query: "What is the recent community engagement?",
    href: "#",
  },
];

const QUICK_QUESTIONS = [
  "Who has unpaid dues?",
  "What are the pool rules?",
  "Show open violations",
  "Pending ARC requests",
  "Draft a community notice",
  "Upcoming events this month",
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const s = DASHBOARD_STATS;
  const [searchOpen, setSearchOpen] = useState(false);
  const [initialQuery, setInitialQuery] = useState<string | undefined>();

  const openSearch = useCallback((query?: string) => {
    setInitialQuery(query);
    setSearchOpen(true);
  }, []);

  // ⌘K / Ctrl+K global shortcut
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        openSearch();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [openSearch]);

  return (
    <div>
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

        {/* ── Quick stats ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard icon={<Users size={16} />} label="Residents" value={s.totalResidents} sub={`${s.pendingInvites} invites pending`} href="/admin/users" tone="cypress" />
          <StatCard icon={<BonfireIcon id="violations" size={16} />} label="Open violations" value={s.openViolations} sub="3 escalated" href="/admin/community/violations" tone="bonfire" />
          <StatCard icon={<BonfireIcon id="dues" size={16} />} label="Dues collected" value={`$${(s.monthlyDuesCollected / 1000).toFixed(1)}k`} sub={`${s.duesCollectionRate}% this month`} href="/admin/community/dues" tone="cypress" />
          <StatCard icon={<BonfireIcon id="approval" size={16} />} label="Pending approvals" value={s.pendingApprovals} sub="ARC requests" href="/admin/community/approvals" tone="indigo" />
        </div>

        {/* ══════════════════════════════════════════════════════════════════════
            MARQUEE: Bonfire AI — Community Intelligence
        ══════════════════════════════════════════════════════════════════════ */}
        <div className="relative overflow-hidden rounded-3xl bg-[#011e1e]">
          {/* Ambient glow layers */}
          <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-cypress/20 blur-[80px] pointer-events-none" />
          <div className="absolute -bottom-32 right-0 w-80 h-80 rounded-full bg-cyan-600/10 blur-[100px] pointer-events-none" />
          <div className="absolute top-0 right-1/3 w-64 h-64 rounded-full bg-indigo-500/8 blur-[60px] pointer-events-none" />

          <div className="relative z-10 p-7 pb-0">
            {/* Header row */}
            <div className="flex items-start justify-between gap-4 mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-cypress/25 border border-cypress/30 flex items-center justify-center flex-shrink-0">
                  <BonfireIcon id="ask-ai" size={18} className="text-cypress" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-base font-bold text-white">Bonfire AI</p>
                    <span className="text-[10px] font-bold bg-cypress/30 text-cyan-300 border border-cypress/40 px-2 py-0.5 rounded-lg tracking-wide">BETA</span>
                  </div>
                  <p className="text-xs text-white/50 mt-0.5">Community intelligence powered by your data</p>
                </div>
              </div>
              <Link
                href="/admin/community/ask-ai"
                className="hidden md:flex items-center gap-1.5 text-xs font-semibold text-white/50 hover:text-white/80 transition-colors flex-shrink-0 mt-1"
              >
                Manage knowledge base <ArrowUpRight size={12} />
              </Link>
            </div>

            {/* Main search input */}
            <button
              type="button"
              onClick={() => openSearch()}
              className="w-full flex items-center gap-3 rounded-2xl bg-white/8 border border-white/12 hover:bg-white/12 hover:border-white/20 px-5 py-4 text-left transition-all group"
            >
              <Sparkles size={16} className="text-cypress flex-shrink-0 group-hover:scale-110 transition-transform" />
              <span className="flex-1 text-sm text-white/40 group-hover:text-white/60 transition-colors">
                Ask anything about {MOCK_COMMUNITY.name}…
              </span>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <kbd className="text-[10px] font-mono text-white/25 bg-white/8 border border-white/12 rounded px-1.5 py-0.5">⌘K</kbd>
                <div className="w-8 h-8 rounded-xl bg-cypress flex items-center justify-center group-hover:bg-cypress/90 transition-colors">
                  <ArrowRight size={13} className="text-white" />
                </div>
              </div>
            </button>

            {/* Quick question chips */}
            <div className="flex flex-wrap gap-2 mt-4">
              {QUICK_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => openSearch(q)}
                  className="text-xs font-medium text-white/55 hover:text-white bg-white/6 hover:bg-white/12 border border-white/10 hover:border-white/20 rounded-xl px-3 py-1.5 transition-all"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* ── AI Insights row ── */}
            <div className="mt-6 pt-5 border-t border-white/8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pb-7">
              {AI_INSIGHTS.map((insight) => (
                <button
                  key={insight.id}
                  type="button"
                  onClick={() => openSearch(insight.query)}
                  className="text-left flex items-start gap-3 rounded-2xl bg-white/6 border border-white/8 hover:bg-white/10 hover:border-white/15 p-4 transition-all group"
                >
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${insight.iconBg}`}>
                    <BonfireIcon id={insight.icon} size={16} className={insight.iconColor} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 mb-1">
                      <p className="text-xs font-bold text-white/80">{insight.label}</p>
                      <Zap size={9} className="text-cypress opacity-60" />
                    </div>
                    <p className="text-[11px] text-white/45 leading-relaxed">{insight.detail}</p>
                    <p className="text-[10px] font-semibold text-cypress/70 group-hover:text-cypress mt-1.5 transition-colors flex items-center gap-0.5">
                      {insight.action} <ArrowRight size={9} />
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── More stats + activity ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard icon={<TrendingUp size={16} />} label="Collection rate" value={`${s.duesCollectionRate}%`} sub="This month" tone="cypress" />
          <StatCard icon={<BonfireIcon id="events" size={16} />} label="Upcoming events" value={s.upcomingEvents} sub="Next: Pool Party – Jun 7" href="/admin/community/events" tone="amber" />
          <StatCard icon={<BonfireIcon id="newsfeed" size={16} />} label="Posts this week" value={s.newPostsThisWeek} sub="Across all channels" tone="ocean" />
          <StatCard icon={<BonfireIcon id="ask-ai" size={16} />} label="AI insights ready" value={s.aiInsightsAvailable} sub="Tap to review" href="/admin/community/ask-ai" tone="indigo" />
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

      {searchOpen && (
        <SearchAIOverlay
          key={initialQuery ?? "open"}
          onClose={() => { setSearchOpen(false); setInitialQuery(undefined); }}
          initialQuery={initialQuery}
        />
      )}
    </div>
  );
}
