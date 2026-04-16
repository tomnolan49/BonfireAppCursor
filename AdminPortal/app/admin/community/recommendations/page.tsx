"use client";

import { useState, useMemo, useCallback, useRef } from "react";
import { Topbar } from "@/components/dashboard/Topbar";
import {
  Search, MessageCircle, Trash2, MoreHorizontal, Send, Shield,
  Star, Plus, X, Flag, Phone, Globe, MapPin, Mail, User,
} from "lucide-react";

const ADMIN_NAME = "Sarah Mitchell";
const ADMIN_INITIALS = "SM";
const ADMIN_GRADIENT = "linear-gradient(135deg, #027471, #015a58)";

// ─── Time helpers ────────────────────────────────────────────────────────────

const NOW_REF = new Date();

function daysAgo(days: number): Date {
  const d = new Date(NOW_REF);
  d.setDate(d.getDate() - days);
  return d;
}

function relTime(d: Date): string {
  const diffMs = Date.now() - d.getTime();
  if (diffMs < 0) return "Just now";
  const mins = Math.floor(diffMs / 60000);
  const hrs  = Math.floor(mins / 60);
  const days = Math.floor(hrs / 24);
  if (mins < 1)  return "Just now";
  if (mins < 60) return `${mins} min ago`;
  if (hrs  < 24) return `${hrs}h ago`;
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} month${months === 1 ? "" : "s"} ago`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

// ─── Data model ──────────────────────────────────────────────────────────────

interface Category {
  id: string;
  title: string;
  emoji: string;
  subtitle: string;
}

/** Category set mirrors the resident Recos app (CATEGORIES in recos-screen.js). */
const CATEGORIES: Category[] = [
  { id: "plumbing",     title: "Plumbing",         emoji: "🔧", subtitle: "Leaks, clogs, and plumbing repairs" },
  { id: "electricians", title: "Electricians",     emoji: "⚡", subtitle: "Wiring, lighting, and electrical issues" },
  { id: "hvac",         title: "HVAC Technician",  emoji: "❄️", subtitle: "Heating, ventilation, and air conditioning" },
  { id: "handyman",     title: "Handyman",         emoji: "🛠️", subtitle: "General home repairs and fixes" },
  { id: "landscaping",  title: "Landscaping",      emoji: "🌿", subtitle: "Lawn care, trees, gardens" },
  { id: "painting",     title: "Painting",         emoji: "🎨", subtitle: "Interior or exterior painting" },
  { id: "roofing",      title: "Roofing",          emoji: "🏠", subtitle: "Roof repairs or replacements" },
  { id: "cleaning",     title: "Cleaning",         emoji: "✨", subtitle: "House cleaning or deep-cleaning" },
  { id: "pest",         title: "Pest Control",     emoji: "🐜", subtitle: "Bugs, rodents, and pest control" },
  { id: "contractor",   title: "Contractor",       emoji: "📐", subtitle: "Home repairs, remodels, custom work" },
  { id: "pools",        title: "Pools",            emoji: "🏊", subtitle: "Pools or spas" },
];

interface RecoReview {
  id: string;
  author: string;
  initials: string;
  avatarGradient: string;
  isBoard?: boolean;
  isAdmin?: boolean;
  rating: number;
  body: string;
  createdAt: Date;
  reports?: number;
}

interface Provider {
  id: string;
  categoryId: string;
  name: string;
  contactName?: string;
  phone?: string;
  email?: string;
  website?: string;
  address?: string;
  recommendedByBoard?: boolean;
  /** Total times residents have reported this provider (content / accuracy issue). */
  reports?: number;
  reviews: RecoReview[];
  createdAt: Date;
}

const INITIAL_PROVIDERS: Provider[] = [
  {
    id: "prov-kal",
    categoryId: "electricians",
    name: "Kal Electric",
    contactName: "Jonathan Wilson",
    phone: "(321) 654-0987",
    email: "johnwilson@kalelectric.com",
    website: "https://www.kalelectric.com",
    address: "16805 Parkhill St, Overland Park, KS",
    createdAt: daysAgo(42),
    reviews: [
      {
        id: "r-kal-1",
        author: "Olivia Miller",
        initials: "OM",
        avatarGradient: "linear-gradient(135deg, #f59e0b, #d97706)",
        rating: 5,
        body: "Had John over twice in a few months to fix lights and install a new fan. Reasonable and fast.",
        createdAt: daysAgo(1),
      },
      {
        id: "r-kal-2",
        author: "Billy Adler",
        initials: "BA",
        avatarGradient: "linear-gradient(135deg, #6366f1, #4f46e5)",
        rating: 5,
        body: "Just used Kal electric the other day, wow, what great service, definitely recommend.",
        createdAt: daysAgo(28),
      },
      {
        id: "r-kal-3",
        author: "Tom Nolan",
        initials: "TN",
        avatarGradient: "linear-gradient(135deg, #6366f1, #4f46e5)",
        rating: 5,
        body: "John at Kal has helped me twice with lighting repairs and a fan installation. Quick, professional, fair pricing.",
        createdAt: daysAgo(32),
      },
    ],
  },
  {
    id: "prov-mose",
    categoryId: "electricians",
    name: "C.M. Mose & Son",
    contactName: "Chris Mose",
    phone: "(913) 555-0140",
    email: "hello@cmmose.com",
    address: "Overland Park, KS",
    createdAt: daysAgo(64),
    reviews: [],
  },
  {
    id: "prov-op-plumb",
    categoryId: "plumbing",
    name: "Overland Park Plumbing Co.",
    phone: "(913) 555-0192",
    address: "7920 W 151st St, Overland Park, KS",
    createdAt: daysAgo(14),
    reviews: [
      {
        id: "r-op-1",
        author: "Janine N.",
        initials: "JN",
        avatarGradient: "linear-gradient(135deg, #ec4899, #db2777)",
        rating: 5,
        body: "Fixed a burst pipe in our basement same day. Fair pricing and they cleaned up before leaving.",
        createdAt: daysAgo(3),
      },
    ],
  },
  {
    id: "prov-dodgy",
    categoryId: "handyman",
    name: "Cheap-Fix Handy",
    phone: "(913) 555-0000",
    createdAt: daysAgo(5),
    reports: 3,
    reviews: [
      {
        id: "r-dodgy-1",
        author: "Anonymous neighbor",
        initials: "AN",
        avatarGradient: "linear-gradient(135deg, #94a3b8, #64748b)",
        rating: 1,
        body: "This guy showed up drunk and left my deck half-done — also quoted me cash only. Stay away.",
        createdAt: daysAgo(4),
        reports: 2,
      },
    ],
  },
  {
    id: "prov-green-thumb",
    categoryId: "landscaping",
    name: "Green Thumb Lawn & Tree",
    contactName: "Alex Park",
    phone: "(913) 555-0287",
    website: "https://greenthumbkc.com",
    address: "Overland Park, KS",
    recommendedByBoard: true,
    createdAt: daysAgo(85),
    reviews: [
      {
        id: "r-green-1",
        author: "Marcus Johnson",
        initials: "MJ",
        avatarGradient: "linear-gradient(135deg, #ec4899, #db2777)",
        isBoard: true,
        rating: 5,
        body: "The Board has used Green Thumb for our common areas for two seasons — very reliable.",
        createdAt: daysAgo(70),
      },
      {
        id: "r-green-2",
        author: "Priya Nair",
        initials: "PN",
        avatarGradient: "linear-gradient(135deg, #f59e0b, #d97706)",
        rating: 4,
        body: "Great with trees. Lawn prices a little high but quality's there.",
        createdAt: daysAgo(20),
      },
    ],
  },
  {
    id: "prov-halo-clean",
    categoryId: "cleaning",
    name: "Halo Home Cleaning",
    phone: "(913) 555-0339",
    website: "https://halohomeclean.com",
    createdAt: daysAgo(90),
    reviews: [
      {
        id: "r-halo-1",
        author: "James Torres",
        initials: "JT",
        avatarGradient: "linear-gradient(135deg, #6366f1, #4f46e5)",
        rating: 4,
        body: "Book them monthly. Consistent team, never an issue.",
        createdAt: daysAgo(60),
      },
    ],
  },
];

// ─── Small UI helpers ────────────────────────────────────────────────────────

function Avatar({
  initials, gradient, size = 36,
}: { initials: string; gradient: string; size?: number }) {
  return (
    <div
      className="flex-shrink-0 flex items-center justify-center text-white text-[13px] font-semibold leading-none rounded-xl shadow-sm"
      style={{ width: size, height: size, background: gradient }}
    >
      {initials}
    </div>
  );
}

function Stars({
  value, size = 12, interactive,
}: { value: number; size?: number; interactive?: (v: number) => void }) {
  return (
    <div className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => {
        const filled = i <= Math.round(value);
        const icon = (
          <Star
            size={size}
            strokeWidth={1.5}
            className={filled ? "text-amber-500 fill-amber-500" : "text-gray-300"}
          />
        );
        return interactive ? (
          <button
            key={i}
            type="button"
            onClick={() => interactive(i)}
            className="hover:scale-110 transition-transform"
            aria-label={`${i} star${i === 1 ? "" : "s"}`}
          >
            {icon}
          </button>
        ) : (
          <span key={i}>{icon}</span>
        );
      })}
    </div>
  );
}

function avgRating(p: Provider): number {
  if (!p.reviews.length) return 0;
  return p.reviews.reduce((s, r) => s + r.rating, 0) / p.reviews.length;
}

function providerReportTotal(p: Provider): number {
  return (p.reports ?? 0) + p.reviews.reduce((s, r) => s + (r.reports ?? 0), 0);
}

// ─── Provider card ───────────────────────────────────────────────────────────

function ProviderCard({
  provider,
  category,
  expanded,
  onToggle,
  onRemoveProvider,
  onRemoveReview,
  onClearProviderReports,
  onClearReviewReports,
  replyDraft,
  replyRating,
  onReplyDraft,
  onReplyRating,
  onSubmitReply,
}: {
  provider: Provider;
  category: Category | undefined;
  expanded: boolean;
  onToggle: () => void;
  onRemoveProvider: () => void;
  onRemoveReview: (reviewId: string) => void;
  onClearProviderReports: () => void;
  onClearReviewReports: (reviewId: string) => void;
  replyDraft: string;
  replyRating: number;
  onReplyDraft: (v: string) => void;
  onReplyRating: (v: number) => void;
  onSubmitReply: () => void;
}) {
  const avg = avgRating(provider);
  const reviewCount = provider.reviews.length;
  const flagged = (provider.reports ?? 0) > 0;

  return (
    <article className="rounded-2xl bg-white border border-border-primary shadow-card px-4 py-3.5 mb-2.5">
      <div className="flex items-start gap-3 mb-2">
        <div
          className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-[20px] bg-gray-lightest border border-border-primary"
          aria-hidden
        >
          {category?.emoji ?? "🧰"}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[15px] font-semibold text-text-primary leading-tight">{provider.name}</span>
            {provider.recommendedByBoard && (
              <span className="text-[11px] font-normal uppercase tracking-wide px-2 py-0.5 rounded-md bg-cypress/15 text-cypress border border-cypress/20">
                Board pick
              </span>
            )}
            {flagged && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-md bg-bonfire/10 text-bonfire border border-bonfire/20">
                <Flag size={10} /> {provider.reports} report{provider.reports === 1 ? "" : "s"}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-0.5 text-[13px] text-text-secondary">
            <span className="font-medium">{category?.title ?? "Other"}</span>
            <span>·</span>
            {reviewCount > 0 ? (
              <span className="inline-flex items-center gap-1">
                <Stars value={avg} size={12} />
                <span>{avg.toFixed(1)}</span>
                <span>({reviewCount} review{reviewCount === 1 ? "" : "s"})</span>
              </span>
            ) : (
              <span>No reviews yet</span>
            )}
            <span>·</span>
            <span>Added {relTime(provider.createdAt)}</span>
          </div>
        </div>
        <div className="flex items-center gap-0.5 flex-shrink-0 -mr-1">
          <button
            type="button"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-text-secondary hover:bg-gray-lightest hover:text-text-primary"
            aria-label="Provider options"
          >
            <MoreHorizontal size={18} />
          </button>
          <button
            type="button"
            onClick={onRemoveProvider}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-text-secondary hover:bg-bonfire/10 hover:text-bonfire"
            aria-label="Remove provider from recommendations"
            title="Remove provider"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {/* Contact chips */}
      {(provider.contactName || provider.phone || provider.email || provider.website || provider.address) && (
        <div className="flex flex-wrap gap-1.5 text-[12px] text-text-secondary mb-2">
          {provider.contactName && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-gray-lightest/70 border border-border-primary">
              <User size={11} /> {provider.contactName}
            </span>
          )}
          {provider.phone && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-gray-lightest/70 border border-border-primary">
              <Phone size={11} /> {provider.phone}
            </span>
          )}
          {provider.email && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-gray-lightest/70 border border-border-primary truncate max-w-[220px]">
              <Mail size={11} /> {provider.email}
            </span>
          )}
          {provider.website && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-gray-lightest/70 border border-border-primary truncate max-w-[220px]">
              <Globe size={11} /> {provider.website.replace(/^https?:\/\//, "")}
            </span>
          )}
          {provider.address && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-gray-lightest/70 border border-border-primary truncate max-w-[260px]">
              <MapPin size={11} /> {provider.address}
            </span>
          )}
        </div>
      )}

      {/* Inline "clear reports" if provider itself was flagged */}
      {flagged && (
        <div className="flex items-center justify-between gap-2 mb-2 px-2.5 py-1.5 rounded-lg bg-bonfire/5 border border-bonfire/15 text-[12px]">
          <span className="text-bonfire font-medium">
            Provider flagged by {provider.reports} resident{provider.reports === 1 ? "" : "s"}
          </span>
          <button
            type="button"
            onClick={onClearProviderReports}
            className="text-text-secondary hover:text-cypress underline-offset-2 hover:underline"
          >
            Dismiss reports
          </button>
        </div>
      )}

      <div className="flex items-center justify-between gap-3 pt-1 border-t border-border-primary">
        <button
          type="button"
          onClick={onToggle}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-text-secondary hover:text-cypress py-1"
        >
          <MessageCircle size={14} strokeWidth={1.75} />
          {reviewCount > 0 ? `Reviews (${reviewCount})` : "Add review as admin"}
        </button>
      </div>

      {expanded && (
        <div className="mt-2 pt-2 space-y-3">
          {provider.reviews.map((r) => {
            const reviewFlagged = (r.reports ?? 0) > 0;
            return (
              <div key={r.id} className="flex gap-2.5">
                <Avatar initials={r.initials} gradient={r.avatarGradient} size={30} />
                <div className="flex-1 min-w-0 rounded-xl bg-gray-lightest/60 border border-border-primary px-3 py-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-sm font-semibold text-text-primary">{r.author}</span>
                    {r.isBoard && (
                      <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-md bg-cypress/12 text-cypress">
                        Board
                      </span>
                    )}
                    {r.isAdmin && (
                      <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-md bg-ocean/15 text-ocean">
                        Admin
                      </span>
                    )}
                    <Stars value={r.rating} size={11} />
                    <span className="text-xs text-text-secondary">· {relTime(r.createdAt)}</span>
                    {reviewFlagged && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded-md bg-bonfire/10 text-bonfire border border-bonfire/20">
                        <Flag size={9} /> {r.reports}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => onRemoveReview(r.id)}
                      className="ml-auto w-6 h-6 rounded-md flex items-center justify-center text-text-secondary hover:bg-bonfire/10 hover:text-bonfire"
                      aria-label="Remove review"
                      title="Remove review"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                  <p className="text-sm text-text-primary leading-snug mt-1 m-0">{r.body}</p>
                  {reviewFlagged && (
                    <button
                      type="button"
                      onClick={() => onClearReviewReports(r.id)}
                      className="text-[11px] text-text-secondary hover:text-cypress underline-offset-2 hover:underline mt-1"
                    >
                      Dismiss {r.reports} report{r.reports === 1 ? "" : "s"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {/* Admin review/reply composer */}
          <div className="flex gap-2.5 items-start">
            <Avatar initials={ADMIN_INITIALS} gradient={ADMIN_GRADIENT} size={30} />
            <div className="flex-1 flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold text-text-secondary">Your rating:</span>
                <Stars value={replyRating} size={14} interactive={onReplyRating} />
                {replyRating > 0 && (
                  <button
                    type="button"
                    onClick={() => onReplyRating(0)}
                    className="text-[11px] text-text-secondary hover:text-bonfire"
                  >
                    clear
                  </button>
                )}
              </div>
              <textarea
                className="input text-sm resize-none min-h-[64px] py-2"
                placeholder={`Add an admin review as ${ADMIN_NAME} (visible to residents)…`}
                value={replyDraft}
                onChange={(e) => onReplyDraft(e.target.value)}
              />
              <button
                type="button"
                onClick={onSubmitReply}
                disabled={!replyDraft.trim() || replyRating === 0}
                className="btn-primary text-sm self-end gap-1.5 disabled:opacity-50"
              >
                <Send size={14} /> Post review
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function RecommendationsAdminPage() {
  const [providers, setProviders] = useState<Provider[]>(INITIAL_PROVIDERS);
  const [search, setSearch] = useState("");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set(["prov-dodgy"]));

  // Per-provider admin review drafts
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replyRatings, setReplyRatings] = useState<Record<string, number>>({});

  // Composer
  const [cName, setCName] = useState("");
  const [cCategory, setCCategory] = useState<string>(CATEGORIES[0].id);
  const [cPhone, setCPhone] = useState("");
  const [cWebsite, setCWebsite] = useState("");
  const [cAddress, setCAddress] = useState("");
  const [cRating, setCRating] = useState<number>(0);
  const [cNote, setCNote] = useState("");

  const idRef = useRef(1000);
  const nextId = useCallback((prefix: string) => {
    idRef.current += 1;
    return `${prefix}-${idRef.current}`;
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return providers;
    return providers.filter((p) => {
      const cat = CATEGORIES.find((c) => c.id === p.categoryId);
      return (
        p.name.toLowerCase().includes(q) ||
        (p.contactName?.toLowerCase().includes(q) ?? false) ||
        (p.address?.toLowerCase().includes(q) ?? false) ||
        (cat?.title.toLowerCase().includes(q) ?? false) ||
        p.reviews.some((r) => r.body.toLowerCase().includes(q) || r.author.toLowerCase().includes(q))
      );
    });
  }, [providers, search]);

  /** Grouped by category, only categories with providers in the filtered list. */
  const grouped = useMemo(() => {
    const map = new Map<string, Provider[]>();
    for (const p of filtered) {
      const list = map.get(p.categoryId) ?? [];
      // rank: board picks first, then by avg rating, then review count desc
      list.push(p);
      map.set(p.categoryId, list);
    }
    for (const list of map.values()) {
      list.sort((a, b) => {
        const boardDiff = Number(!!b.recommendedByBoard) - Number(!!a.recommendedByBoard);
        if (boardDiff !== 0) return boardDiff;
        const ratingDiff = avgRating(b) - avgRating(a);
        if (ratingDiff !== 0) return ratingDiff;
        return b.reviews.length - a.reviews.length;
      });
    }
    return CATEGORIES
      .map((c) => ({ ...c, providers: map.get(c.id) ?? [] }))
      .filter((c) => c.providers.length > 0);
  }, [filtered]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const g of grouped) counts[g.id] = g.providers.length;
    return counts;
  }, [grouped]);

  /** Moderation queue: providers/reviews with reports > 0. */
  const flaggedItems = useMemo(() => {
    const items: {
      providerId: string;
      providerName: string;
      reason: string;
      reports: number;
    }[] = [];
    for (const p of providers) {
      if (p.reports) {
        items.push({
          providerId: p.id,
          providerName: p.name,
          reason: "Provider flagged",
          reports: p.reports,
        });
      }
      for (const r of p.reviews) {
        if (r.reports) {
          items.push({
            providerId: p.id,
            providerName: p.name,
            reason: `Review by ${r.author}`,
            reports: r.reports,
          });
        }
      }
    }
    return items.sort((a, b) => b.reports - a.reports);
  }, [providers]);

  // ── Navigation: jump to category ───────────────────────────────────────
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const feedScrollRef = useRef<HTMLDivElement | null>(null);

  const jumpToCategory = useCallback((key: string) => {
    const target = sectionRefs.current[key];
    const scroller = feedScrollRef.current;
    if (!target || !scroller) return;
    const targetTop = target.getBoundingClientRect().top;
    const scrollerTop = scroller.getBoundingClientRect().top;
    scroller.scrollTo({
      top: scroller.scrollTop + (targetTop - scrollerTop) - 4,
      behavior: "smooth",
    });
  }, []);

  const jumpToProvider = useCallback((providerId: string) => {
    const scroller = feedScrollRef.current;
    const el = document.getElementById(`prov-${providerId}`);
    if (!el || !scroller) return;
    const targetTop = el.getBoundingClientRect().top;
    const scrollerTop = scroller.getBoundingClientRect().top;
    scroller.scrollTo({
      top: scroller.scrollTop + (targetTop - scrollerTop) - 60,
      behavior: "smooth",
    });
    setExpandedIds((prev) => new Set(prev).add(providerId));
  }, []);

  // ── Handlers ───────────────────────────────────────────────────────────
  const toggleExpand = useCallback((id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  const removeProvider = useCallback((id: string) => {
    if (!confirm("Remove this provider from recommendations? Residents will no longer see it.")) return;
    setProviders((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const removeReview = useCallback((providerId: string, reviewId: string) => {
    if (!confirm("Remove this review? It will disappear from the resident app immediately.")) return;
    setProviders((prev) =>
      prev.map((p) =>
        p.id === providerId ? { ...p, reviews: p.reviews.filter((r) => r.id !== reviewId) } : p
      )
    );
  }, []);

  const clearProviderReports = useCallback((providerId: string) => {
    setProviders((prev) =>
      prev.map((p) => (p.id === providerId ? { ...p, reports: 0 } : p))
    );
  }, []);

  const clearReviewReports = useCallback((providerId: string, reviewId: string) => {
    setProviders((prev) =>
      prev.map((p) =>
        p.id === providerId
          ? {
              ...p,
              reviews: p.reviews.map((r) => (r.id === reviewId ? { ...r, reports: 0 } : r)),
            }
          : p
      )
    );
  }, []);

  const submitAdminReview = useCallback(
    (providerId: string) => {
      const body = (replyDrafts[providerId] ?? "").trim();
      const rating = replyRatings[providerId] ?? 0;
      if (!body || rating === 0) return;
      const newReview: RecoReview = {
        id: nextId("r"),
        author: ADMIN_NAME,
        initials: ADMIN_INITIALS,
        avatarGradient: ADMIN_GRADIENT,
        isAdmin: true,
        rating,
        body,
        createdAt: new Date(),
      };
      setProviders((prev) =>
        prev.map((p) =>
          p.id === providerId ? { ...p, reviews: [...p.reviews, newReview] } : p
        )
      );
      setReplyDrafts((prev) => ({ ...prev, [providerId]: "" }));
      setReplyRatings((prev) => ({ ...prev, [providerId]: 0 }));
      setExpandedIds((prev) => new Set(prev).add(providerId));
    },
    [replyDrafts, replyRatings, nextId]
  );

  const submitNewProvider = useCallback(() => {
    const name = cName.trim();
    if (!name) return;
    const providerId = nextId("prov");
    const newProvider: Provider = {
      id: providerId,
      categoryId: cCategory,
      name,
      phone: cPhone.trim() || undefined,
      website: cWebsite.trim() || undefined,
      address: cAddress.trim() || undefined,
      recommendedByBoard: true,
      createdAt: new Date(),
      reviews: cRating > 0 && cNote.trim()
        ? [
            {
              id: nextId("r"),
              author: ADMIN_NAME,
              initials: ADMIN_INITIALS,
              avatarGradient: ADMIN_GRADIENT,
              isBoard: true,
              rating: cRating,
              body: cNote.trim(),
              createdAt: new Date(),
            },
          ]
        : [],
    };
    setProviders((prev) => [newProvider, ...prev]);
    setCName("");
    setCPhone("");
    setCWebsite("");
    setCAddress("");
    setCRating(0);
    setCNote("");
  }, [cName, cCategory, cPhone, cWebsite, cAddress, cRating, cNote, nextId]);

  const canPostProvider = cName.trim().length > 0;

  // ── Stats ──────────────────────────────────────────────────────────────
  const totalProviders = providers.length;
  const totalReviews = useMemo(
    () => providers.reduce((s, p) => s + p.reviews.length, 0),
    [providers]
  );
  const totalFlags = useMemo(
    () => providers.reduce((s, p) => s + providerReportTotal(p), 0),
    [providers]
  );

  return (
    <div>
      <Topbar title="Recommendations" />

      <main className="p-6">
        <div className="max-w-6xl mx-auto flex flex-col xl:flex-row gap-8">
          {/* Moderation sidebar */}
          <aside className="xl:w-72 flex-shrink-0 space-y-4 order-2 xl:order-1">
            <div className="card p-4 border-cypress/15 bg-cypress/5">
              <div className="flex items-center gap-2 mb-2">
                <Shield size={16} className="text-cypress" />
                <p className="text-sm font-bold text-text-primary">Moderation</p>
              </div>
              <p className="text-xs text-text-secondary leading-relaxed">
                Remove providers or reviews that share personal info, harass, or violate community
                guidelines. Board picks boost trusted vendors to the top of each category.
              </p>
            </div>

            <div className="card p-4">
              <p className="text-xs font-bold text-text-secondary uppercase tracking-wide mb-2">At a glance</p>
              <dl className="text-[13px] text-text-secondary space-y-1.5">
                <div className="flex items-center justify-between">
                  <dt>Providers</dt>
                  <dd className="font-semibold text-text-primary">{totalProviders}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt>Reviews</dt>
                  <dd className="font-semibold text-text-primary">{totalReviews}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt>Open flags</dt>
                  <dd
                    className={`font-semibold ${totalFlags > 0 ? "text-bonfire" : "text-text-primary"}`}
                  >
                    {totalFlags}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="card p-4">
              <div className="flex items-center gap-1.5 mb-2">
                <Flag size={14} className="text-bonfire" />
                <p className="text-xs font-bold text-text-primary uppercase tracking-wide">Needs review</p>
              </div>
              {flaggedItems.length === 0 ? (
                <p className="text-xs text-text-secondary leading-relaxed">
                  Nothing flagged. When residents report a provider or review, it’ll show up here.
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {flaggedItems.map((f, i) => (
                    <li key={i}>
                      <button
                        type="button"
                        onClick={() => jumpToProvider(f.providerId)}
                        className="w-full text-left flex items-start justify-between gap-2 px-2 py-1.5 rounded-lg hover:bg-bonfire/5 border border-transparent hover:border-bonfire/10"
                      >
                        <div className="min-w-0">
                          <p className="text-[13px] font-medium text-text-primary truncate">
                            {f.providerName}
                          </p>
                          <p className="text-[11px] text-text-secondary">{f.reason}</p>
                        </div>
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-bonfire flex-shrink-0">
                          <Flag size={10} /> {f.reports}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="card p-4">
              <p className="text-xs font-bold text-text-secondary uppercase tracking-wide mb-2">Tips</p>
              <ul className="text-xs text-text-secondary space-y-2 list-disc pl-4 leading-relaxed">
                <li>Phone numbers and emails posted publicly here are okay — this is a vendor directory.</li>
                <li>Remove reviews that name individual neighbors or share personal disputes.</li>
                <li>Adding a “Board pick” signals which vendors the community trusts.</li>
              </ul>
            </div>
          </aside>

          {/* App-style feed */}
          <div className="flex-1 min-w-0 max-w-xl mx-auto w-full order-1 xl:order-2">
            <p className="text-sm text-text-secondary mb-4">
              Browse categories the same way residents see them, moderate reports, and recommend
              providers on behalf of the Board as{" "}
              <span className="font-semibold text-text-primary">{ADMIN_NAME}</span>.
            </p>

            <div className="rounded-2xl border border-border-primary bg-bg-base p-3 sm:p-4 shadow-sm">
              {/* Mimic recos header */}
              <header className="flex items-center justify-between gap-3 mb-3 -mx-1 px-1">
                <h1 className="text-xl font-semibold text-text-primary m-0 tracking-tight">
                  Recommendations
                </h1>
              </header>

              {/* Composer — Recommend a provider */}
              <div className="rounded-2xl bg-white border border-border-primary shadow-card p-3 mb-2.5">
                <div className="flex items-center gap-2 mb-2">
                  <Avatar initials={ADMIN_INITIALS} gradient={ADMIN_GRADIENT} size={32} />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-text-primary leading-tight">
                      Recommend a provider
                    </p>
                    <p className="text-[11px] text-text-secondary leading-tight">
                      Posts as a Board pick from {ADMIN_NAME}.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    className="input text-sm py-1.5 col-span-2 bg-gray-lightest/50 border-0 focus:bg-white shadow-none"
                    placeholder="Business name (e.g. Kal Electric)"
                    value={cName}
                    onChange={(e) => setCName(e.target.value)}
                  />
                  <select
                    className="input text-sm py-1.5 col-span-2 bg-gray-lightest/50 border-0 focus:bg-white shadow-none"
                    value={cCategory}
                    onChange={(e) => setCCategory(e.target.value)}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.emoji} {c.title}
                      </option>
                    ))}
                  </select>
                  <input
                    className="input text-sm py-1.5 bg-gray-lightest/50 border-0 focus:bg-white shadow-none"
                    placeholder="Phone (optional)"
                    value={cPhone}
                    onChange={(e) => setCPhone(e.target.value)}
                    autoComplete="tel"
                  />
                  <input
                    className="input text-sm py-1.5 bg-gray-lightest/50 border-0 focus:bg-white shadow-none"
                    placeholder="Website (optional)"
                    value={cWebsite}
                    onChange={(e) => setCWebsite(e.target.value)}
                    autoComplete="url"
                  />
                  <input
                    className="input text-sm py-1.5 col-span-2 bg-gray-lightest/50 border-0 focus:bg-white shadow-none"
                    placeholder="Address or service area (optional)"
                    value={cAddress}
                    onChange={(e) => setCAddress(e.target.value)}
                    autoComplete="street-address"
                  />
                </div>

                <div className="flex items-center gap-3 mt-2 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-text-secondary">Initial rating:</span>
                    <Stars value={cRating} size={14} interactive={setCRating} />
                    {cRating > 0 && (
                      <button
                        type="button"
                        onClick={() => setCRating(0)}
                        className="text-[11px] text-text-secondary hover:text-bonfire"
                      >
                        clear
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-text-secondary">
                    Rating + note creates a Board review; leave blank to add the provider without one.
                  </p>
                </div>

                <textarea
                  className="input text-sm resize-none min-h-[56px] py-2 mt-2 bg-gray-lightest/50 border-0 focus:bg-white shadow-none"
                  placeholder="Why the Board is recommending this provider (optional)"
                  value={cNote}
                  onChange={(e) => setCNote(e.target.value)}
                />

                <div className="flex justify-end mt-2">
                  <button
                    type="button"
                    onClick={submitNewProvider}
                    disabled={!canPostProvider}
                    className="btn-primary text-sm gap-1.5 disabled:opacity-50"
                  >
                    <Plus size={14} /> Add recommendation
                  </button>
                </div>
              </div>

              {/* Search */}
              <div className="relative mb-3">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
                <input
                  className="input pl-9 py-2 text-sm w-full bg-white"
                  placeholder="Search providers, addresses, review text…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md flex items-center justify-center text-text-secondary hover:bg-gray-lightest"
                    aria-label="Clear search"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>

              {/* Category jump nav */}
              <div className="flex items-center gap-2 mb-3 overflow-x-auto scrollbar-thin -mx-1 px-1 pb-1">
                <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider flex-shrink-0">
                  Jump to
                </span>
                {CATEGORIES.map((c) => {
                  const count = categoryCounts[c.id] ?? 0;
                  const disabled = count === 0;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => jumpToCategory(c.id)}
                      disabled={disabled}
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[12px] font-medium whitespace-nowrap transition-colors ${
                        disabled
                          ? "border-border-primary text-text-secondary/50 bg-bg-base cursor-not-allowed"
                          : "border-border-primary text-text-primary bg-white hover:border-cypress/40 hover:text-cypress"
                      }`}
                      title={disabled ? `No ${c.title.toLowerCase()} providers yet` : `Jump to ${c.title}`}
                    >
                      <span aria-hidden>{c.emoji}</span>
                      {c.title}
                      {count > 0 && (
                        <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-md bg-cypress/10 text-cypress text-[10px] font-bold leading-none">
                          {count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Grouped feed */}
              <div
                ref={feedScrollRef}
                className="max-h-[calc(100vh-260px)] overflow-y-auto pr-1 -mr-1 scrollbar-thin"
              >
                {grouped.length === 0 ? (
                  <p className="text-sm text-text-secondary text-center py-10">
                    No providers match your filter.
                  </p>
                ) : (
                  grouped.map((group) => (
                    <div key={group.id} className="mb-1">
                      <div
                        ref={(el) => {
                          sectionRefs.current[group.id] = el;
                        }}
                        className="sticky top-0 z-10 flex items-center gap-2 -mx-1 px-2 py-1.5 mb-1.5 bg-bg-base/90 backdrop-blur-sm border-b border-border-primary/60"
                      >
                        <span aria-hidden>{group.emoji}</span>
                        <span className="text-[11px] font-bold text-text-primary uppercase tracking-wider">
                          {group.title}
                        </span>
                        <span className="text-[10px] font-semibold text-text-secondary">
                          · {group.providers.length} provider{group.providers.length === 1 ? "" : "s"}
                        </span>
                      </div>
                      {group.providers.map((p) => (
                        <div key={p.id} id={`prov-${p.id}`}>
                          <ProviderCard
                            provider={p}
                            category={CATEGORIES.find((c) => c.id === p.categoryId)}
                            expanded={expandedIds.has(p.id)}
                            onToggle={() => toggleExpand(p.id)}
                            onRemoveProvider={() => removeProvider(p.id)}
                            onRemoveReview={(reviewId) => removeReview(p.id, reviewId)}
                            onClearProviderReports={() => clearProviderReports(p.id)}
                            onClearReviewReports={(reviewId) => clearReviewReports(p.id, reviewId)}
                            replyDraft={replyDrafts[p.id] ?? ""}
                            replyRating={replyRatings[p.id] ?? 0}
                            onReplyDraft={(v) =>
                              setReplyDrafts((prev) => ({ ...prev, [p.id]: v }))
                            }
                            onReplyRating={(v) =>
                              setReplyRatings((prev) => ({ ...prev, [p.id]: v }))
                            }
                            onSubmitReply={() => submitAdminReview(p.id)}
                          />
                        </div>
                      ))}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
