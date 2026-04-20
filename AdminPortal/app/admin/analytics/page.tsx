"use client";

import { useState } from "react";
import { Topbar } from "@/components/dashboard/Topbar";
import { StatCard } from "@/components/dashboard/StatCard";
import { ToastBanner } from "@/components/ui/ToastBanner";
import { BonfireIcon } from "@/components/ui/BonfireIcon";
import {
  Calendar, Download, ChevronDown, Users, FileText,
  AlertTriangle, MessageCircle, CalendarCheck, TrendingUp,
  Search, DollarSign, MousePointerClick,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type Range = "7d" | "30d" | "90d";

interface TimePoint {
  /** Short label shown under the X-axis. */
  label: string;
  /** Optional fuller tooltip title (e.g. "Mon Apr 13"). */
  fullLabel?: string;
  value: number;
}

interface TopPost {
  title: string;
  author: string;
  comments: number;
  reactions: number;
}

interface TopEvent {
  title: string;
  date: string;
  host: string;
  rsvps: number;
  capacity: number;
}

interface TopPage {
  name: string;
  icon: React.ReactNode;
  visits: number;
  share: number;
  delta: number;
}

interface TopAmenity {
  name: string;
  reservations: number;
  utilization: number;
  delta: number;
}

interface TopSearch {
  term: string;
  count: number;
  source: "Ask AI" | "Directory" | "File hub" | "Global";
}

interface Snapshot {
  label: string;
  /** High-level KPIs shown in the top strip. */
  kpi: {
    activeHouseholds: { value: number; sub: string };
    postsComments: { value: string; sub: string };
    duesCollected: { value: string; sub: string };
    openViolations: { value: number; sub: string };
  };
  /** Daily/weekly active residents. */
  engagement: TimePoint[];
  /** $ collected per bucket. */
  payments: TimePoint[];
  topPosts: TopPost[];
  topEvents: TopEvent[];
  topPages: TopPage[];
  topAmenities: TopAmenity[];
  topSearches: TopSearch[];
}

// ─── Mock data ────────────────────────────────────────────────────────────────
// Values are realistic for a ~186-household HOA prototype. Engagement is "daily
// active residents" (unique residents who opened the app that day). Payments
// are total online dues + assessment charges in dollars, bucketed by the range.

const SHARED_POSTS: TopPost[] = [
  { title: "Leaves at the Magnolia cul-de-sac — who's coordinating?", author: "Janice Whitfield", comments: 47, reactions: 112 },
  { title: "Pool reopening week is official",                         author: "Bonfire AI",        comments: 38, reactions: 206 },
  { title: "Landscaping bid options — feedback wanted",               author: "Board",             comments: 31, reactions: 64  },
  { title: "Neighborhood watch: gate camera update",                  author: "Jamal Kearney",     comments: 24, reactions: 89  },
  { title: "Lost golden retriever near the east gate",                author: "Morgan Patel",      comments: 22, reactions: 78  },
];

const SHARED_EVENTS: TopEvent[] = [
  { title: "Spring cleanup day",         date: "Apr 26", host: "Board",            rsvps: 142, capacity: 160 },
  { title: "Summer kickoff BBQ",          date: "May 24", host: "Social committee", rsvps: 118, capacity: 180 },
  { title: "Quarterly HOA meeting",       date: "May 8",  host: "Board",            rsvps: 96,  capacity: 150 },
  { title: "Pool safety orientation",     date: "Jun 1",  host: "Amenity cmte.",   rsvps: 74,  capacity: 100 },
  { title: "Movie night at the park",     date: "Jun 14", host: "Social committee", rsvps: 68,  capacity: 120 },
];

const SHARED_PAGES: TopPage[] = [
  { name: "Newsfeed",         icon: <BonfireIcon id="newsfeed"  size={13} />, visits: 4820, share: 42, delta: +8  },
  { name: "Amenities",        icon: <BonfireIcon id="amenities" size={13} />, visits: 2110, share: 18, delta: +14 },
  { name: "Directory",        icon: <BonfireIcon id="directory" size={13} />, visits: 1540, share: 13, delta: +3  },
  { name: "Dues & payments",  icon: <BonfireIcon id="dues"      size={13} />, visits: 1380, share: 12, delta: -2  },
  { name: "File hub",         icon: <BonfireIcon id="filehub"   size={13} />, visits:  960, share:  8, delta: +5  },
  { name: "Events",           icon: <BonfireIcon id="events"    size={13} />, visits:  820, share:  7, delta: +11 },
];

const SHARED_AMENITIES: TopAmenity[] = [
  { name: "Community pool",   reservations: 78,  utilization: 84, delta: +12 },
  { name: "Clubhouse",        reservations: 34,  utilization: 62, delta: +4  },
  { name: "Tennis courts",    reservations: 28,  utilization: 41, delta: -3  },
  { name: "Pickleball court", reservations: 26,  utilization: 38, delta: +22 },
  { name: "Fitness center",   reservations: 412, utilization: 71, delta: +6  },
];

const SHARED_SEARCHES: TopSearch[] = [
  { term: "When is the next HOA meeting?",     count: 58, source: "Ask AI"    },
  { term: "Pool hours this week",               count: 44, source: "Ask AI"    },
  { term: "How do I pay dues online?",          count: 36, source: "Ask AI"    },
  { term: "Trash & recycling schedule",          count: 29, source: "Ask AI"    },
  { term: "Report a violation",                 count: 24, source: "Global"    },
  { term: "Amenity booking rules",              count: 21, source: "Ask AI"    },
  { term: "CC&Rs / governing documents",        count: 18, source: "File hub"  },
  { term: "Landscaper contact",                 count: 14, source: "Directory" },
];

const DATA: Record<Range, Snapshot> = {
  "7d": {
    label: "Last 7 days",
    kpi: {
      activeHouseholds: { value: 148, sub: "79% of 186 households · +4.2% vs prior" },
      postsComments:    { value: "312", sub: "48 new posts · 264 comments" },
      duesCollected:    { value: "$38.2k", sub: "92 payments · +6% vs prior" },
      openViolations:   { value: 14,  sub: "3 escalated · 5 awaiting response" },
    },
    engagement: [
      { label: "Mon", fullLabel: "Mon Apr 13", value: 94  },
      { label: "Tue", fullLabel: "Tue Apr 14", value: 108 },
      { label: "Wed", fullLabel: "Wed Apr 15", value: 76  },
      { label: "Thu", fullLabel: "Thu Apr 16", value: 112 },
      { label: "Fri", fullLabel: "Fri Apr 17", value: 136 },
      { label: "Sat", fullLabel: "Sat Apr 18", value: 88  },
      { label: "Sun", fullLabel: "Sun Apr 19", value: 114 },
    ],
    payments: [
      { label: "Mon", fullLabel: "Mon Apr 13", value: 2100  },
      { label: "Tue", fullLabel: "Tue Apr 14", value: 1400  },
      { label: "Wed", fullLabel: "Wed Apr 15", value: 900   },
      { label: "Thu", fullLabel: "Thu Apr 16", value: 1800  },
      { label: "Fri", fullLabel: "Fri Apr 17", value: 12500 },
      { label: "Sat", fullLabel: "Sat Apr 18", value: 4200  },
      { label: "Sun", fullLabel: "Sun Apr 19", value: 2700  },
    ],
    topPosts: SHARED_POSTS,
    topEvents: SHARED_EVENTS,
    topPages: SHARED_PAGES,
    topAmenities: SHARED_AMENITIES,
    topSearches: SHARED_SEARCHES,
  },
  "30d": {
    label: "Last 30 days",
    kpi: {
      activeHouseholds: { value: 172, sub: "92% of 186 households · +6.8% vs prior" },
      postsComments:    { value: "1,284", sub: "214 new posts · 1,070 comments" },
      duesCollected:    { value: "$312k", sub: "486 payments · +8% vs prior" },
      openViolations:   { value: 14, sub: "3 escalated · 2 overdue > 30 days" },
    },
    engagement: buildDailySeries(30, 80, 150, 2),
    payments: buildDailySeries(30, 500, 5000, 1, { spikeAt: 0, spikeAmount: 48000 }),
    topPosts: SHARED_POSTS,
    topEvents: SHARED_EVENTS,
    topPages: SHARED_PAGES,
    topAmenities: SHARED_AMENITIES,
    topSearches: SHARED_SEARCHES,
  },
  "90d": {
    label: "Last 90 days",
    kpi: {
      activeHouseholds: { value: 180, sub: "97% of 186 households · +11% vs prior" },
      postsComments:    { value: "3,642", sub: "612 new posts · 3,030 comments" },
      duesCollected:    { value: "$884k", sub: "1,420 payments · +9% vs prior" },
      openViolations:   { value: 14, sub: "18 resolved in period" },
    },
    engagement: buildWeeklySeries(13, 90, 155),
    payments: buildWeeklySeries(13, 8000, 18000, { spikeEvery: 4, spikeAmount: 52000 }),
    topPosts: SHARED_POSTS,
    topEvents: SHARED_EVENTS,
    topPages: SHARED_PAGES,
    topAmenities: SHARED_AMENITIES,
    topSearches: SHARED_SEARCHES,
  },
};

// Mock series generators — deterministic so the prototype doesn't flicker.
function buildDailySeries(
  days: number,
  min: number,
  max: number,
  seed: number,
  spike?: { spikeAt: number; spikeAmount: number },
): TimePoint[] {
  const out: TimePoint[] = [];
  const months = ["Mar", "Apr"];
  for (let i = 0; i < days; i++) {
    const day = ((i * 7 + seed) % 28) + 1;
    const month = months[Math.floor(((i * 7 + seed) / 28)) % months.length];
    const pseudo = Math.abs(Math.sin((i + seed) * 12.9898) * 43758.5453);
    const base = min + (pseudo % 1) * (max - min);
    const isSpike = spike && spike.spikeAt === i;
    out.push({
      label: `${month} ${day}`,
      value: Math.round(isSpike ? spike!.spikeAmount : base),
    });
  }
  return out;
}

function buildWeeklySeries(
  weeks: number,
  min: number,
  max: number,
  spike?: { spikeEvery: number; spikeAmount: number },
): TimePoint[] {
  const out: TimePoint[] = [];
  for (let i = 0; i < weeks; i++) {
    const pseudo = Math.abs(Math.sin((i + 3.14) * 12.9898) * 43758.5453);
    const base = min + (pseudo % 1) * (max - min);
    const isSpike = spike && i % spike.spikeEvery === 0 && i > 0;
    out.push({
      label: `W${i + 1}`,
      fullLabel: `Week ${i + 1}`,
      value: Math.round(isSpike ? spike!.spikeAmount : base),
    });
  }
  return out;
}

// ─── Chart helpers ────────────────────────────────────────────────────────────

function niceCeil(n: number): number {
  if (n <= 0) return 1;
  const order = Math.pow(10, Math.floor(Math.log10(n)));
  const rel = n / order;
  if (rel <= 1) return 1 * order;
  if (rel <= 2) return 2 * order;
  if (rel <= 2.5) return 2.5 * order;
  if (rel <= 5) return 5 * order;
  return 10 * order;
}

function shouldShowXLabel(idx: number, total: number): boolean {
  const maxLabels = 7;
  if (total <= maxLabels) return true;
  const step = Math.ceil(total / maxLabels);
  return idx % step === 0 || idx === total - 1;
}

const BAR_TONES = {
  cypress: "bg-cypress/60 group-hover:bg-cypress",
  ocean:   "bg-ocean/75 group-hover:bg-ocean",
} as const;

function BarChart({
  data, format, accent, yAxisLabel, height = 200,
}: {
  data: TimePoint[];
  format: (v: number) => string;
  accent: keyof typeof BAR_TONES;
  yAxisLabel: string;
  height?: number;
}) {
  const maxRaw = Math.max(...data.map((d) => d.value), 0);
  const niceMax = niceCeil(maxRaw);
  // Top-to-bottom ratios (0.0 is bottom).
  const ticks = [1, 0.75, 0.5, 0.25, 0];

  return (
    <div className="flex gap-3" style={{ height }}>
      {/* Y-axis */}
      <div className="flex flex-col justify-between pb-6 pr-1 text-right text-[10px] font-semibold text-text-secondary w-12 flex-shrink-0">
        {ticks.map((t) => (
          <span key={t}>{format(niceMax * t)}</span>
        ))}
      </div>

      {/* Plot area */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="relative flex-1">
          {/* Gridlines */}
          <div className="absolute inset-0 flex flex-col justify-between">
            {ticks.map((t, i) => (
              <div
                key={t}
                className={
                  i === ticks.length - 1
                    ? "border-t border-border-primary"
                    : "border-t border-dashed border-border-primary/55"
                }
              />
            ))}
          </div>

          {/* Bars */}
          <div className="absolute inset-0 flex items-end gap-1">
            {data.map((d, i) => {
              const pct = niceMax > 0 ? (d.value / niceMax) * 100 : 0;
              return (
                <div
                  key={`${d.label}-${i}`}
                  className="flex-1 h-full flex flex-col justify-end items-center group relative min-w-0"
                >
                  {/* Hover tooltip */}
                  <div className="pointer-events-none hidden group-hover:flex flex-col absolute bottom-full mb-1.5 px-2 py-1 rounded-lg bg-text-primary text-white text-[10px] font-semibold whitespace-nowrap shadow-modal z-10">
                    <span className="opacity-80">{d.fullLabel ?? d.label}</span>
                    <span>{format(d.value)}</span>
                  </div>
                  <div
                    className={`w-full max-w-[26px] rounded-t-md transition-colors ${BAR_TONES[accent]}`}
                    style={{
                      height: `${pct}%`,
                      minHeight: d.value > 0 ? 3 : 0,
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* X-axis */}
        <div className="flex gap-1 mt-2">
          {data.map((d, i) => (
            <div
              key={`xl-${d.label}-${i}`}
              className="flex-1 text-center text-[9px] font-medium text-text-secondary truncate min-w-0"
            >
              {shouldShowXLabel(i, data.length) ? d.label : ""}
            </div>
          ))}
        </div>

        {/* Y-axis caption */}
        <p className="mt-2 text-[10px] font-semibold text-text-secondary/80 uppercase tracking-wide">
          {yAxisLabel}
        </p>
      </div>
    </div>
  );
}

// ─── Panel primitives ─────────────────────────────────────────────────────────

function PanelHeader({
  icon, title, subtitle, action,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-border-primary px-5 py-3.5">
      <div className="flex items-start gap-3 min-w-0">
        <div className="w-8 h-8 rounded-xl bg-gray-lightest flex items-center justify-center flex-shrink-0 text-text-secondary">
          {icon}
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-text-primary truncate">{title}</h3>
          <p className="text-xs text-text-secondary mt-0.5 truncate">{subtitle}</p>
        </div>
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  );
}

function RankBadge({ n }: { n: number }) {
  const tone =
    n === 1 ? "bg-cypress/10 text-cypress border-cypress/25" :
    n === 2 ? "bg-ocean/15 text-ocean border-ocean/25"        :
    n === 3 ? "bg-bonfire/10 text-bonfire border-bonfire/25" :
              "bg-gray-lightest text-text-secondary border-border-primary";
  return (
    <span className={`w-6 h-6 flex items-center justify-center rounded-lg text-[10px] font-bold border flex-shrink-0 ${tone}`}>
      {n}
    </span>
  );
}

function DeltaPill({ value }: { value: number }) {
  const positive = value >= 0;
  return (
    <span className={`text-[10px] font-bold rounded-md px-1.5 py-0.5 ${
      positive ? "bg-cypress/10 text-cypress" : "bg-bonfire/10 text-bonfire"
    }`}>
      {positive ? "+" : ""}{value}%
    </span>
  );
}

function UtilizationBar({ pct }: { pct: number }) {
  return (
    <div className="flex items-center gap-2 min-w-[120px]">
      <div className="flex-1 h-1.5 rounded-full bg-gray-light overflow-hidden">
        <div className="h-full bg-cypress" style={{ width: `${Math.min(100, pct)}%` }} />
      </div>
      <span className="text-[10px] font-bold text-text-secondary w-9 text-right">{pct}%</span>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AnalyticsPage() {
  const [range, setRange] = useState<Range>("30d");
  const [exportOpen, setExportOpen] = useState(false);
  const [toast, setToast] = useState<{ kind: "success" | "error" | "info"; title: string; message?: string } | null>(null);
  const data = DATA[range];

  const formatResidents = (v: number) => `${Math.round(v)}`;
  const formatDollars = (v: number) =>
    v >= 1000 ? `$${(v / 1000).toFixed(v >= 10000 ? 0 : 1)}k` : `$${Math.round(v)}`;

  return (
    <div>
      <Topbar title="Analytics" />
      <main className="space-y-5 p-6">
        {toast && (
          <ToastBanner kind={toast.kind} title={toast.title} message={toast.message} onDismiss={() => setToast(null)} />
        )}

        {/* Page header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-text-primary">Community pulse</h2>
            <p className="text-sm text-text-secondary">
              What residents are reading, booking, paying for, and asking about.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setRange((r) => (r === "7d" ? "30d" : r === "30d" ? "90d" : "7d"))}
              className="btn-secondary inline-flex items-center gap-2 py-2 pl-3 pr-2 text-sm"
            >
              <Calendar size={14} />
              {data.label}
              <ChevronDown size={14} />
            </button>
            <div className="relative">
              <button
                type="button"
                onClick={() => setExportOpen((o) => !o)}
                className="btn-secondary inline-flex items-center gap-2 py-2 text-sm"
              >
                <Download size={14} /> Export
              </button>
              {exportOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setExportOpen(false)} />
                  <div className="absolute right-0 top-full z-20 mt-1 w-44 rounded-xl border border-border-primary bg-white py-1 shadow-modal">
                    <button
                      type="button"
                      className="flex w-full px-3 py-2 text-left text-xs font-semibold text-text-primary hover:bg-gray-lightest"
                      onClick={() => {
                        setExportOpen(false);
                        setToast({ kind: "success", title: "Export queued", message: "You’ll get an email when the PDF is ready." });
                      }}
                    >
                      Download PDF summary
                    </button>
                    <button
                      type="button"
                      className="flex w-full px-3 py-2 text-left text-xs font-semibold text-text-primary hover:bg-gray-lightest"
                      onClick={() => {
                        setExportOpen(false);
                        setToast({ kind: "success", title: "CSV export started", message: "analytics_export.csv will download shortly." });
                      }}
                    >
                      Export raw CSV
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* KPI strip */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            icon={<Users size={16} />}
            tone="cypress"
            label="Active households"
            value={data.kpi.activeHouseholds.value}
            sub={data.kpi.activeHouseholds.sub}
          />
          <StatCard
            icon={<MessageCircle size={16} />}
            tone="ocean"
            label="Posts & comments"
            value={data.kpi.postsComments.value}
            sub={data.kpi.postsComments.sub}
          />
          <StatCard
            icon={<BonfireIcon id="dues" size={16} />}
            tone="indigo"
            label="Dues collected"
            value={data.kpi.duesCollected.value}
            sub={data.kpi.duesCollected.sub}
          />
          <StatCard
            icon={<AlertTriangle size={16} />}
            tone="amber"
            label="Open violations"
            value={data.kpi.openViolations.value}
            sub={data.kpi.openViolations.sub}
          />
        </div>

        {/* Charts row */}
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="card p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-text-primary">Resident engagement</h3>
                <p className="text-xs text-text-secondary mt-0.5">
                  Unique residents who opened the app each {range === "90d" ? "week" : "day"}.
                </p>
              </div>
              <span className="flex items-center gap-1 text-[10px] font-bold bg-cypress/10 text-cypress rounded-lg px-2 py-0.5 border border-cypress/20">
                <TrendingUp size={10} /> +6.8%
              </span>
            </div>
            <div className="mt-4">
              <BarChart
                data={data.engagement}
                format={formatResidents}
                accent="cypress"
                yAxisLabel={range === "90d" ? "Weekly active residents" : "Daily active residents"}
              />
            </div>
          </div>

          <div className="card p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-text-primary">Payment volume</h3>
                <p className="text-xs text-text-secondary mt-0.5">
                  Total online dues and assessments collected each {range === "90d" ? "week" : "day"}.
                </p>
              </div>
              <span className="flex items-center gap-1 text-[10px] font-bold bg-ocean/15 text-ocean rounded-lg px-2 py-0.5 border border-ocean/25">
                <DollarSign size={10} /> +8%
              </span>
            </div>
            <div className="mt-4">
              <BarChart
                data={data.payments}
                format={formatDollars}
                accent="ocean"
                yAxisLabel={range === "90d" ? "Weekly $ collected" : "Daily $ collected"}
              />
            </div>
          </div>
        </div>

        {/* Content — what residents are creating */}
        <div className="grid gap-4 lg:grid-cols-2">
          {/* Top newsfeed posts */}
          <div className="card overflow-hidden">
            <PanelHeader
              icon={<MessageCircle size={15} />}
              title="Top newsfeed posts"
              subtitle="Ranked by comments — where neighbors are actually talking."
            />
            <ul className="divide-y divide-border-primary">
              {data.topPosts.map((p, i) => (
                <li key={p.title} className="flex items-start gap-3 px-5 py-3">
                  <RankBadge n={i + 1} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-text-primary truncate">{p.title}</p>
                    <p className="text-xs text-text-secondary mt-0.5 truncate">
                      by {p.author} · {p.reactions} reactions
                    </p>
                  </div>
                  <div className="flex flex-col items-end flex-shrink-0">
                    <span className="text-sm font-bold text-text-primary">{p.comments}</span>
                    <span className="text-[10px] font-semibold text-text-secondary uppercase tracking-wide">comments</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Top events */}
          <div className="card overflow-hidden">
            <PanelHeader
              icon={<CalendarCheck size={15} />}
              title="Events with most RSVPs"
              subtitle="Interest signal — plan capacity and logistics accordingly."
            />
            <ul className="divide-y divide-border-primary">
              {data.topEvents.map((e, i) => {
                const pct = Math.round((e.rsvps / e.capacity) * 100);
                return (
                  <li key={e.title} className="flex items-start gap-3 px-5 py-3">
                    <RankBadge n={i + 1} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-text-primary truncate">{e.title}</p>
                      <p className="text-xs text-text-secondary mt-0.5 truncate">
                        {e.date} · {e.host}
                      </p>
                    </div>
                    <div className="flex flex-col items-end flex-shrink-0">
                      <span className="text-sm font-bold text-text-primary">
                        {e.rsvps}<span className="text-text-secondary font-normal">/{e.capacity}</span>
                      </span>
                      <span className="text-[10px] font-semibold text-text-secondary uppercase tracking-wide">{pct}% full</span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Behavior — where residents spend time */}
        <div className="grid gap-4 lg:grid-cols-3">
          {/* Top pages */}
          <div className="card overflow-hidden lg:col-span-1">
            <PanelHeader
              icon={<MousePointerClick size={15} />}
              title="Most visited pages"
              subtitle="Resident app traffic by section."
            />
            <ul className="divide-y divide-border-primary">
              {data.topPages.map((p) => (
                <li key={p.name} className="flex items-center gap-3 px-5 py-3">
                  <div className="w-7 h-7 rounded-lg bg-gray-lightest flex items-center justify-center flex-shrink-0 text-text-secondary">
                    {p.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-text-primary truncate">{p.name}</p>
                    <p className="text-xs text-text-secondary mt-0.5">
                      {p.visits.toLocaleString()} views · {p.share}%
                    </p>
                  </div>
                  <DeltaPill value={p.delta} />
                </li>
              ))}
            </ul>
          </div>

          {/* Top amenities */}
          <div className="card overflow-hidden lg:col-span-1">
            <PanelHeader
              icon={<BonfireIcon id="amenities" size={15} />}
              title="Top amenities"
              subtitle="Reservations and utilization rate."
            />
            <ul className="divide-y divide-border-primary">
              {data.topAmenities.map((a) => (
                <li key={a.name} className="flex items-center gap-3 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-text-primary truncate">{a.name}</p>
                    <p className="text-xs text-text-secondary mt-0.5">
                      {a.reservations.toLocaleString()} reservations
                    </p>
                  </div>
                  <UtilizationBar pct={a.utilization} />
                  <DeltaPill value={a.delta} />
                </li>
              ))}
            </ul>
          </div>

          {/* Top searches */}
          <div className="card overflow-hidden lg:col-span-1">
            <PanelHeader
              icon={<Search size={15} />}
              title="What residents ask"
              subtitle="Top search topics across Ask AI & in-app search."
            />
            <ul className="divide-y divide-border-primary">
              {data.topSearches.slice(0, 6).map((s) => (
                <li key={s.term} className="flex items-center gap-3 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-text-primary truncate">“{s.term}”</p>
                    <p className="text-[10px] font-semibold text-text-secondary mt-0.5 uppercase tracking-wide">
                      {s.source}
                    </p>
                  </div>
                  <div className="flex flex-col items-end flex-shrink-0">
                    <span className="text-sm font-bold text-text-primary">{s.count}</span>
                    <span className="text-[10px] font-semibold text-text-secondary uppercase tracking-wide">asks</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Custom reports placeholder */}
        <div className="rounded-xl border border-dashed border-border-primary bg-gray-lightest/50 px-4 py-6 text-center">
          <FileText className="mx-auto text-text-secondary" size={24} />
          <p className="mt-2 text-sm font-semibold text-text-primary">Custom reports</p>
          <p className="mx-auto mt-1 max-w-md text-xs text-text-secondary">
            Saved views and scheduled email digests will live here. For now, use Export to pull a snapshot.
          </p>
        </div>
      </main>
    </div>
  );
}
