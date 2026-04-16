"use client";

import { useState, useMemo, useCallback, useRef } from "react";
import { Topbar } from "@/components/dashboard/Topbar";
import {
  Search, MessageCircle, Trash2, MoreHorizontal, Send, Shield, Pencil,
  CalendarClock, BarChart3, CalendarDays, ImagePlus, Video, MapPin, Plus, X,
} from "lucide-react";

const ADMIN_NAME = "Sarah Mitchell";
const ADMIN_INITIALS = "SM";
const ADMIN_GRADIENT = "linear-gradient(135deg, #027471, #015a58)";

// ─── Time helpers for the feed navigation ────────────────────────────────────

const NOW_REF = new Date();

/** Build a date relative to page load. Accepts days + optional hours offset. */
function daysAgo(days: number, hours = 0): Date {
  const d = new Date(NOW_REF);
  d.setDate(d.getDate() - days);
  d.setHours(d.getHours() - hours);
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
  if (days < 7)  return `${days} days ago`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

type BucketKey = "today" | "this-week" | "last-week" | "this-month" | "last-month" | "earlier";

function bucketOf(d: Date): BucketKey {
  const days = (Date.now() - d.getTime()) / 86_400_000;
  if (days < 1)  return "today";
  if (days < 7)  return "this-week";
  if (days < 14) return "last-week";
  if (days < 30) return "this-month";
  if (days < 60) return "last-month";
  return "earlier";
}

const BUCKETS: { key: BucketKey; label: string }[] = [
  { key: "today",      label: "Today"      },
  { key: "this-week",  label: "This week"  },
  { key: "last-week",  label: "Last week"  },
  { key: "this-month", label: "This month" },
  { key: "last-month", label: "Last month" },
  { key: "earlier",    label: "Earlier"    },
];

function formatEventDate(d: Date): string {
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

/** Convert "17:00" (HTML time input) → "5:00 PM". */
function format24hTo12h(hhmm: string): string {
  if (!hhmm) return "";
  const [h, m] = hhmm.split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return "";
  const period = h >= 12 ? "PM" : "AM";
  const h12 = ((h + 11) % 12) + 1;
  return `${h12}:${m.toString().padStart(2, "0")} ${period}`;
}

interface FeedComment {
  id: string;
  author: string;
  initials: string;
  avatarGradient: string;
  isBoard?: boolean;
  isAdmin?: boolean;
  body: string;
  time: string;
}

interface PollOption {
  label: string;
  pct: number;
}

interface EventDetails {
  title: string;
  date: Date;
  /** Display string like "5:00 PM" (optional, all-day if missing). */
  time?: string;
  location?: string;
  description?: string;
  rsvp?: { yes: number; maybe: number; attendingMe: boolean };
}

interface FeedPost {
  id: string;
  type: "text" | "image" | "poll" | "event";
  author: string;
  initials: string;
  avatarGradient: string;
  isBoard?: boolean;
  createdAt: Date;
  body: string;
  imageUrl?: string;
  videoUrl?: string;
  reactions: { emoji: string; count: number }[];
  comments: FeedComment[];
  poll?: { title: string; meta: string; options: PollOption[] };
  event?: EventDetails;
}


const INITIAL_POSTS: FeedPost[] = [
  // ── Today ─────────────────────────────────────────
  {
    id: "p1",
    type: "image",
    author: "Cem Oztas",
    initials: "CO",
    avatarGradient: "linear-gradient(135deg, #0d9488, #0f766e)",
    isBoard: true,
    createdAt: daysAgo(0, 0.1), // ~6 min ago
    body: "Our puppy got out, anyone seen her?",
    imageUrl: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800&q=80&auto=format&fit=crop",
    reactions: [],
    comments: [
      {
        id: "c1",
        author: "James Torres",
        initials: "JT",
        avatarGradient: "linear-gradient(135deg, #6366f1, #4f46e5)",
        body: "We saw a brown dog near the playground about 20 min ago — might be worth checking.",
        time: "3 min ago",
      },
    ],
  },
  {
    id: "p3",
    type: "poll",
    author: "Cem Oztas",
    initials: "CO",
    avatarGradient: "linear-gradient(135deg, #0d9488, #0f766e)",
    createdAt: daysAgo(0, 2),
    body: "",
    reactions: [],
    comments: [],
    poll: {
      title: "Which day works for a BBQ?",
      meta: "3d 15h left · 22 votes",
      options: [
        { label: "Thursday", pct: 18 },
        { label: "Friday", pct: 24 },
        { label: "Saturday", pct: 42 },
        { label: "Sunday", pct: 16 },
      ],
    },
  },

  // ── This week (1–6 days) ──────────────────────────
  {
    id: "p-event-1",
    type: "event",
    author: "Sarah Mitchell",
    initials: "SM",
    avatarGradient: "linear-gradient(135deg, #027471, #015a58)",
    isBoard: true,
    createdAt: daysAgo(1),
    body: "",
    imageUrl:
      "https://images.unsplash.com/photo-1509557965875-b88c97052f0e?w=800&q=80&auto=format&fit=crop",
    reactions: [{ emoji: "🎃", count: 4 }],
    comments: [],
    event: {
      title: "Halloween Block Party",
      date: daysAgo(-14), // 2 weeks out
      time: "5:00 PM",
      location: "The Mills Farm Clubhouse",
      description:
        "Please join us for the annual Halloween Block Party! All kids welcome — trick-or-treating at 6pm. Comment with what food you plan to bring.",
      rsvp: { yes: 24, maybe: 2, attendingMe: false },
    },
  },
  {
    id: "p-video-1",
    type: "image",
    author: "James Torres",
    initials: "JT",
    avatarGradient: "linear-gradient(135deg, #6366f1, #4f46e5)",
    createdAt: daysAgo(3),
    body: "Quick look at the new walking path by the back gate.",
    videoUrl:
      "https://www.w3schools.com/html/mov_bbb.mp4",
    reactions: [{ emoji: "🚶", count: 6 }],
    comments: [],
  },
  {
    id: "p2",
    type: "text",
    author: "Tom Nolan",
    initials: "TN",
    avatarGradient: "linear-gradient(135deg, #6366f1, #4f46e5)",
    createdAt: daysAgo(2),
    body: "I just got off with the water company and was informed that the water will shut off tomorrow during the hours of 2–3am.",
    reactions: [
      { emoji: "👌", count: 2 },
      { emoji: "❤️", count: 2 },
      { emoji: "😎", count: 2 },
    ],
    comments: [
      {
        id: "c2",
        author: "Priya Nair",
        initials: "PN",
        avatarGradient: "linear-gradient(135deg, #f59e0b, #d97706)",
        body: "Thanks for the heads up — filling a few jugs tonight.",
        time: "2 days ago",
      },
      {
        id: "c3",
        author: "Marcus Johnson",
        initials: "MJ",
        avatarGradient: "linear-gradient(135deg, #ec4899, #db2777)",
        isBoard: true,
        body: "Posting a short official note on this shortly so it hits email too.",
        time: "1 day ago",
      },
    ],
  },
  {
    id: "p5",
    type: "text",
    author: "Priya Nair",
    initials: "PN",
    avatarGradient: "linear-gradient(135deg, #f59e0b, #d97706)",
    createdAt: daysAgo(4),
    body: "Anyone else hearing the construction noise on Crestwood this morning? Starts right at 6am.",
    reactions: [{ emoji: "😮", count: 3 }],
    comments: [],
  },

  // ── Last week (7–13 days) ─────────────────────────
  {
    id: "p6",
    type: "text",
    author: "Marcus Johnson",
    initials: "MJ",
    avatarGradient: "linear-gradient(135deg, #ec4899, #db2777)",
    isBoard: true,
    createdAt: daysAgo(8),
    body: "Reminder: quarterly HOA meeting Thursday at 7pm in the clubhouse. Agenda posted in files.",
    reactions: [
      { emoji: "👍", count: 6 },
      { emoji: "📌", count: 2 },
    ],
    comments: [],
  },
  {
    id: "p7",
    type: "image",
    author: "James Torres",
    initials: "JT",
    avatarGradient: "linear-gradient(135deg, #6366f1, #4f46e5)",
    createdAt: daysAgo(11),
    body: "Pool looks great after the resurfacing — thanks maintenance team!",
    imageUrl: "https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?w=800&q=80&auto=format&fit=crop",
    reactions: [
      { emoji: "❤️", count: 8 },
      { emoji: "👏", count: 4 },
    ],
    comments: [],
  },

  // ── This month (14–29 days) ───────────────────────
  {
    id: "p4",
    type: "text",
    author: "Anonymous neighbor",
    initials: "AN",
    avatarGradient: "linear-gradient(135deg, #94a3b8, #64748b)",
    createdAt: daysAgo(20),
    body: "Posting gate code in plain text — 1290#. Please don’t share publicly.",
    reactions: [{ emoji: "⚠️", count: 5 }],
    comments: [],
  },
  {
    id: "p8",
    type: "poll",
    author: "Marcus Johnson",
    initials: "MJ",
    avatarGradient: "linear-gradient(135deg, #ec4899, #db2777)",
    isBoard: true,
    createdAt: daysAgo(25),
    body: "",
    reactions: [],
    comments: [],
    poll: {
      title: "New playground equipment — which theme?",
      meta: "Closed · 58 votes",
      options: [
        { label: "Nature / treehouse", pct: 46 },
        { label: "Nautical",           pct: 22 },
        { label: "Classic wood",       pct: 32 },
      ],
    },
  },

  // ── Last month (30–59 days) ───────────────────────
  {
    id: "p9",
    type: "text",
    author: "Sarah Mitchell",
    initials: "SM",
    avatarGradient: "linear-gradient(135deg, #027471, #015a58)",
    isBoard: true,
    createdAt: daysAgo(35),
    body: "Spring landscaping begins next Monday. Crews on site 8am–4pm through the end of the week.",
    reactions: [{ emoji: "🌱", count: 7 }],
    comments: [],
  },
  {
    id: "p10",
    type: "text",
    author: "Tom Nolan",
    initials: "TN",
    avatarGradient: "linear-gradient(135deg, #6366f1, #4f46e5)",
    createdAt: daysAgo(48),
    body: "Lost cat near Bonfire Trail — orange tabby, answers to Biscuit. DM if spotted 🙏",
    reactions: [{ emoji: "🐱", count: 4 }],
    comments: [],
  },

  // ── Earlier (60+ days) ────────────────────────────
  {
    id: "p11",
    type: "text",
    author: "Marcus Johnson",
    initials: "MJ",
    avatarGradient: "linear-gradient(135deg, #ec4899, #db2777)",
    isBoard: true,
    createdAt: daysAgo(75),
    body: "Welcome to the new Bonfire newsfeed! Drop an intro — we’d love to meet you.",
    reactions: [
      { emoji: "👋", count: 12 },
      { emoji: "🔥", count: 5 },
    ],
    comments: [],
  },
];

function Avatar({
  initials, gradient, size = 40,
}: { initials: string; gradient: string; size?: number }) {
  return (
    <div
      className="flex-shrink-0 flex items-center justify-center text-white text-[15px] font-semibold leading-none rounded-xl shadow-sm"
      style={{ width: size, height: size, background: gradient }}
    >
      {initials}
    </div>
  );
}

function PostCard({
  post,
  expanded,
  onToggleComments,
  onRemove,
  commentDraft,
  onCommentDraft,
  onSubmitAdminComment,
}: {
  post: FeedPost;
  expanded: boolean;
  onToggleComments: () => void;
  onRemove: () => void;
  commentDraft: string;
  onCommentDraft: (v: string) => void;
  onSubmitAdminComment: () => void;
}) {
  const commentCount = post.comments.length;

  return (
    <article className="rounded-2xl bg-white border border-border-primary shadow-card px-4 py-3.5 mb-2.5">
      <div className="flex items-start gap-2.5 mb-2.5">
        <Avatar initials={post.initials} gradient={post.avatarGradient} />
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[15px] font-semibold text-text-primary leading-tight">{post.author}</span>
            {post.isBoard && (
              <span className="text-[11px] font-normal uppercase tracking-wide px-2 py-0.5 rounded-md bg-cypress/15 text-cypress border border-cypress/20">
                HOA Board
              </span>
            )}
          </div>
          <p className="text-[15px] text-text-secondary leading-tight mt-0.5">{relTime(post.createdAt)}</p>
        </div>
        <div className="flex items-center gap-0.5 flex-shrink-0 -mr-1">
          <button
            type="button"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-text-secondary hover:bg-gray-lightest hover:text-text-primary"
            aria-label="Post options"
          >
            <MoreHorizontal size={18} />
          </button>
          <button
            type="button"
            onClick={onRemove}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-text-secondary hover:bg-bonfire/10 hover:text-bonfire"
            aria-label="Remove post from newsfeed"
            title="Remove post"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {post.type === "poll" && post.poll ? (
        <>
          <h2 className="text-[15px] font-semibold text-text-primary m-0 mb-1">{post.poll.title}</h2>
          <p className="text-[15px] text-text-secondary m-0 mb-2.5">{post.poll.meta}</p>
          <div className="space-y-2 mb-2">
            {post.poll.options.map((opt) => (
              <div key={opt.label} className="relative rounded-xl overflow-hidden bg-gray-lightest h-9">
                <div
                  className="absolute inset-y-0 left-0 bg-ocean/25 rounded-xl"
                  style={{ width: `${opt.pct}%` }}
                />
                <div className="relative flex items-center justify-between px-3 h-full text-sm">
                  <span className="font-medium text-text-primary">{opt.label}</span>
                  <span className="text-text-secondary text-xs font-semibold">{opt.pct}%</span>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : post.type === "event" && post.event ? (
        <>
          <h2 className="text-[17px] font-semibold text-text-primary m-0 mb-1 leading-snug">
            {post.event.title}
          </h2>
          <p className="text-[14px] text-text-secondary m-0 mb-1 flex items-center gap-1.5 flex-wrap">
            <CalendarDays size={14} className="text-cypress flex-shrink-0" />
            <span>
              {formatEventDate(post.event.date)}
              {post.event.time ? ` · ${post.event.time}` : ""}
            </span>
            {post.event.rsvp && (
              <>
                <span className="text-text-secondary/50">·</span>
                <span className="text-text-secondary">
                  {post.event.rsvp.yes} Yes
                  {post.event.rsvp.maybe ? `, ${post.event.rsvp.maybe} Maybe` : ""}
                </span>
              </>
            )}
          </p>
          {post.event.location && (
            <p className="text-[14px] text-text-secondary m-0 mb-2 flex items-center gap-1.5">
              <MapPin size={14} className="text-bonfire flex-shrink-0" /> {post.event.location}
            </p>
          )}
          {post.imageUrl && (
            <div className="rounded-xl overflow-hidden bg-gray-lightest mb-2.5 -mx-0.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={post.imageUrl} alt="" className="w-full h-auto block" />
            </div>
          )}
          {post.event.description && (
            <p className="text-[15px] leading-5 text-text-primary m-0 mb-2.5 whitespace-pre-wrap">
              {post.event.description}
            </p>
          )}
        </>
      ) : (
        <>
          {post.body ? (
            <p className="text-[15px] leading-5 text-text-primary m-0 mb-2.5 whitespace-pre-wrap">{post.body}</p>
          ) : null}
          {post.imageUrl && (
            <div className="rounded-xl overflow-hidden bg-gray-lightest mb-2.5 -mx-0.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={post.imageUrl} alt="" className="w-full h-auto block" />
            </div>
          )}
          {post.videoUrl && (
            <div className="rounded-xl overflow-hidden bg-black mb-2.5 -mx-0.5">
              <video
                src={post.videoUrl}
                controls
                playsInline
                className="w-full h-auto block max-h-[420px]"
              />
            </div>
          )}
        </>
      )}

      <div
        className={`flex items-center justify-between gap-3 mt-1.5 pt-1 ${
          post.type === "poll" || post.type === "event" ? "border-t border-border-primary pt-2" : ""
        }`}
      >
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          {post.reactions.map((r) => (
            <span
              key={r.emoji}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-xl border border-border-primary bg-gray-lightest/80 text-sm"
            >
              <span aria-hidden>{r.emoji}</span>
              <span className="text-xs font-semibold text-text-secondary">{r.count}</span>
            </span>
          ))}
          {post.reactions.length === 0 && post.type !== "poll" && post.type !== "event" && (
            <span className="text-[11px] text-text-secondary">No reactions yet</span>
          )}
        </div>
        <button
          type="button"
          onClick={onToggleComments}
          className="inline-flex items-center gap-1.5 text-[15px] font-medium text-text-secondary hover:text-cypress flex-shrink-0"
        >
          <MessageCircle size={16} strokeWidth={1.75} />
          {commentCount > 0 ? String(commentCount) : "Comment"}
        </button>
      </div>

      {expanded && (
        <div className="mt-3 pt-3 border-t border-border-primary space-y-3">
          {post.comments.map((c) => (
            <div key={c.id} className="flex gap-2.5">
              <Avatar initials={c.initials} gradient={c.avatarGradient} size={32} />
              <div className="flex-1 min-w-0 rounded-xl bg-gray-lightest/60 border border-border-primary px-3 py-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-sm font-semibold text-text-primary">{c.author}</span>
                  {c.isBoard && (
                    <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-md bg-cypress/12 text-cypress">Board</span>
                  )}
                  {c.isAdmin && (
                    <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-md bg-ocean/15 text-ocean">Admin</span>
                  )}
                  <span className="text-xs text-text-secondary">{c.time}</span>
                </div>
                <p className="text-sm text-text-primary leading-snug mt-0.5 m-0">{c.body}</p>
              </div>
            </div>
          ))}
          <div className="flex gap-2.5 items-start">
            <Avatar initials={ADMIN_INITIALS} gradient={ADMIN_GRADIENT} size={32} />
            <div className="flex-1 flex flex-col gap-2">
              <textarea
                className="input text-sm resize-none min-h-[72px] py-2.5"
                placeholder={`Comment as ${ADMIN_NAME} (visible to residents)…`}
                value={commentDraft}
                onChange={(e) => onCommentDraft(e.target.value)}
              />
              <button
                type="button"
                onClick={onSubmitAdminComment}
                disabled={!commentDraft.trim()}
                className="btn-primary text-sm self-end gap-1.5 disabled:opacity-50"
              >
                <Send size={14} /> Post comment
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}

type ComposerKind = "post" | "poll" | "event";

export default function NewsfeedAdminPage() {
  const [posts, setPosts] = useState<FeedPost[]>(INITIAL_POSTS);
  const [search, setSearch] = useState("");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set(["p1", "p2"]));
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});

  // ─── Composer (Post / Poll / Event) ────────────────────────────────
  const [composerKind, setComposerKind] = useState<ComposerKind>("post");

  // Post composer
  const [postBody, setPostBody] = useState("");
  const [postImageUrl, setPostImageUrl] = useState<string | null>(null);
  const [postVideoUrl, setPostVideoUrl] = useState<string | null>(null);
  const imageFileRef = useRef<HTMLInputElement | null>(null);
  const videoFileRef = useRef<HTMLInputElement | null>(null);

  // Poll composer
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptions, setPollOptions] = useState<string[]>(["", ""]);

  // Event composer
  const [eventTitle, setEventTitle] = useState("");
  const [eventDate, setEventDate] = useState(""); // yyyy-mm-dd
  const [eventTime, setEventTime] = useState(""); // HH:mm
  const [eventLocation, setEventLocation] = useState("");
  const [eventDescription, setEventDescription] = useState("");
  const [eventRsvp, setEventRsvp] = useState(true);

  const idRef = useRef(100);
  const nextId = useCallback((prefix: string) => {
    idRef.current += 1;
    return `${prefix}-${idRef.current}`;
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter(
      (p) =>
        p.author.toLowerCase().includes(q) ||
        p.body.toLowerCase().includes(q) ||
        (p.poll?.title.toLowerCase().includes(q) ?? false) ||
        (p.event?.title.toLowerCase().includes(q) ?? false) ||
        (p.event?.location?.toLowerCase().includes(q) ?? false) ||
        (p.event?.description?.toLowerCase().includes(q) ?? false)
    );
  }, [posts, search]);

  const removePost = useCallback((id: string) => {
    if (!confirm("Remove this post from the community newsfeed? Residents will no longer see it.")) return;
    setPosts((prev) => prev.filter((p) => p.id !== id));
    setExpandedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }, []);

  const toggleExpand = useCallback((id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  const submitAdminComment = useCallback(
    (postId: string) => {
      const body = (commentDrafts[postId] ?? "").trim();
      if (!body) return;
      const newComment: FeedComment = {
        id: nextId("c"),
        author: ADMIN_NAME,
        initials: ADMIN_INITIALS,
        avatarGradient: ADMIN_GRADIENT,
        isAdmin: true,
        body,
        time: "Just now",
      };
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, comments: [...p.comments, newComment] } : p))
      );
      setCommentDrafts((prev) => ({ ...prev, [postId]: "" }));
      setExpandedIds((prev) => new Set(prev).add(postId));
    },
    [commentDrafts, nextId]
  );

  const pushPost = useCallback((p: FeedPost) => setPosts((prev) => [p, ...prev]), []);

  const baseBoardPost = useCallback(
    () => ({
      id: nextId("p"),
      author: ADMIN_NAME,
      initials: ADMIN_INITIALS,
      avatarGradient: ADMIN_GRADIENT,
      isBoard: true as const,
      createdAt: new Date(),
      reactions: [],
      comments: [],
    }),
    [nextId]
  );

  const submitPost = useCallback(() => {
    const body = postBody.trim();
    if (!body && !postImageUrl && !postVideoUrl) return;
    pushPost({
      ...baseBoardPost(),
      type: postImageUrl ? "image" : "text",
      body,
      imageUrl: postImageUrl ?? undefined,
      videoUrl: postVideoUrl ?? undefined,
    });
    setPostBody("");
    setPostImageUrl(null);
    setPostVideoUrl(null);
  }, [postBody, postImageUrl, postVideoUrl, pushPost, baseBoardPost]);

  const submitPoll = useCallback(() => {
    const question = pollQuestion.trim();
    const cleaned = pollOptions.map((o) => o.trim()).filter(Boolean);
    if (!question || cleaned.length < 2) return;
    pushPost({
      ...baseBoardPost(),
      type: "poll",
      body: "",
      poll: {
        title: question,
        meta: "Just posted · 0 votes",
        options: cleaned.map((label) => ({ label, pct: 0 })),
      },
    });
    setPollQuestion("");
    setPollOptions(["", ""]);
  }, [pollQuestion, pollOptions, pushPost, baseBoardPost]);

  const submitEvent = useCallback(() => {
    const title = eventTitle.trim();
    if (!title || !eventDate) return;
    // Build a Date from the yyyy-mm-dd input; keep local-time semantics.
    const [y, m, d] = eventDate.split("-").map(Number);
    const whenDate = new Date(y, (m ?? 1) - 1, d ?? 1);
    pushPost({
      ...baseBoardPost(),
      type: "event",
      body: "",
      event: {
        title,
        date: whenDate,
        time: eventTime ? format24hTo12h(eventTime) : undefined,
        location: eventLocation.trim() || undefined,
        description: eventDescription.trim() || undefined,
        rsvp: eventRsvp ? { yes: 0, maybe: 0, attendingMe: false } : undefined,
      },
    });
    setEventTitle("");
    setEventDate("");
    setEventTime("");
    setEventLocation("");
    setEventDescription("");
    setEventRsvp(true);
  }, [
    eventTitle, eventDate, eventTime, eventLocation, eventDescription, eventRsvp,
    pushPost, baseBoardPost,
  ]);

  const onPickImage = useCallback((file: File | null) => {
    if (!file) return;
    setPostImageUrl(URL.createObjectURL(file));
  }, []);
  const onPickVideo = useCallback((file: File | null) => {
    if (!file) return;
    setPostVideoUrl(URL.createObjectURL(file));
  }, []);

  const addPollOption = useCallback(() => {
    setPollOptions((prev) => (prev.length >= 6 ? prev : [...prev, ""]));
  }, []);
  const updatePollOption = useCallback((i: number, v: string) => {
    setPollOptions((prev) => prev.map((o, idx) => (idx === i ? v : o)));
  }, []);
  const removePollOption = useCallback((i: number) => {
    setPollOptions((prev) => (prev.length <= 2 ? prev : prev.filter((_, idx) => idx !== i)));
  }, []);

  const canPost = postBody.trim().length > 0 || !!postImageUrl || !!postVideoUrl;
  const canPoll =
    pollQuestion.trim().length > 0 &&
    pollOptions.map((o) => o.trim()).filter(Boolean).length >= 2;
  const canEvent = eventTitle.trim().length > 0 && !!eventDate;

  // ── Group filtered posts into time buckets for jump-to nav ────────────
  const groupedFeed = useMemo(() => {
    const sorted = [...filtered].sort(
      (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
    );
    const map = new Map<BucketKey, FeedPost[]>();
    for (const p of sorted) {
      const key = bucketOf(p.createdAt);
      const list = map.get(key) ?? [];
      list.push(p);
      map.set(key, list);
    }
    return BUCKETS
      .map((b) => ({ ...b, posts: map.get(b.key) ?? [] }))
      .filter((g) => g.posts.length > 0);
  }, [filtered]);

  const bucketCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const g of groupedFeed) counts[g.key] = g.posts.length;
    return counts;
  }, [groupedFeed]);

  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const feedScrollRef = useRef<HTMLDivElement | null>(null);

  const jumpToBucket = useCallback((key: BucketKey) => {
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

  return (
    <div>
      <Topbar title="Newsfeed" />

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
                Remove posts that share private information, break community guidelines, or put safety at risk. Removed
                posts disappear from the resident app immediately (demo: local state only).
              </p>
            </div>
            <div className="card p-4">
              <p className="text-xs font-bold text-text-secondary uppercase tracking-wide mb-2">Tips</p>
              <ul className="text-xs text-text-secondary space-y-2 list-disc pl-4 leading-relaxed">
                <li>Gate codes, phone numbers, and neighbor disputes are common privacy issues.</li>
                <li>Use admin comments to post an official clarification without deleting the thread.</li>
                <li>The feed layout mirrors the resident Bonfire newsfeed for context.</li>
              </ul>
            </div>
          </aside>

          {/* App-style feed */}
          <div className="flex-1 min-w-0 max-w-xl mx-auto w-full order-1 xl:order-2">
            <p className="text-sm text-text-secondary mb-4">
              Review the live-style feed, remove problem posts, add an official post, or comment as{" "}
              <span className="font-semibold text-text-primary">{ADMIN_NAME}</span>.
            </p>

            <div className="rounded-2xl border border-border-primary bg-bg-base p-3 sm:p-4 shadow-sm">
              {/* Mimic nf-header */}
              <header className="flex items-center justify-between gap-3 mb-3 -mx-1 px-1">
                <h1 className="text-xl font-semibold text-text-primary m-0 tracking-tight">Newsfeed</h1>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-text-primary hover:bg-black/[0.04]"
                    aria-label="Search (preview)"
                  >
                    <Search size={22} strokeWidth={1.5} />
                  </button>
                  <button
                    type="button"
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-text-primary hover:bg-black/[0.04]"
                    aria-label="Compose (preview)"
                  >
                    <Pencil size={20} strokeWidth={1.5} />
                  </button>
                </div>
              </header>

              {/* Composer — matches app "Share something" card with Post / Poll / Event tabs */}
              <div className="rounded-2xl bg-white border border-border-primary shadow-card mb-2.5">
                <div className="flex items-stretch gap-1 p-1.5 border-b border-border-primary">
                  {([
                    { key: "post",  label: "Post",  icon: <Pencil size={14} /> },
                    { key: "poll",  label: "Poll",  icon: <BarChart3 size={14} /> },
                    { key: "event", label: "Event", icon: <CalendarDays size={14} /> },
                  ] as { key: ComposerKind; label: string; icon: React.ReactNode }[]).map((t) => {
                    const active = composerKind === t.key;
                    return (
                      <button
                        key={t.key}
                        type="button"
                        onClick={() => setComposerKind(t.key)}
                        className={`flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[13px] font-semibold transition-colors ${
                          active
                            ? "bg-cypress/10 text-cypress"
                            : "text-text-secondary hover:bg-gray-lightest"
                        }`}
                      >
                        {t.icon} {t.label}
                      </button>
                    );
                  })}
                </div>

                <div className="p-3 flex gap-2.5 items-start">
                  <Avatar initials={ADMIN_INITIALS} gradient={ADMIN_GRADIENT} />

                  {/* ── Post ─────────────────────────────────────── */}
                  {composerKind === "post" && (
                    <div className="flex-1 min-w-0 flex flex-col gap-2">
                      <textarea
                        className="input text-sm resize-none min-h-[80px] border-0 bg-gray-lightest/50 focus:bg-white shadow-none"
                        placeholder="Share an official update with the community…"
                        value={postBody}
                        onChange={(e) => setPostBody(e.target.value)}
                      />

                      {(postImageUrl || postVideoUrl) && (
                        <div className="relative rounded-xl overflow-hidden border border-border-primary">
                          {postImageUrl && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={postImageUrl} alt="" className="w-full h-auto block max-h-60 object-cover" />
                          )}
                          {postVideoUrl && (
                            <video
                              src={postVideoUrl}
                              controls
                              playsInline
                              className="w-full h-auto block max-h-60 bg-black"
                            />
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setPostImageUrl(null);
                              setPostVideoUrl(null);
                            }}
                            className="absolute top-1.5 right-1.5 w-7 h-7 rounded-lg bg-black/60 text-white flex items-center justify-center hover:bg-black/80"
                            aria-label="Remove attachment"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      )}

                      <input
                        ref={imageFileRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => onPickImage(e.target.files?.[0] ?? null)}
                      />
                      <input
                        ref={videoFileRef}
                        type="file"
                        accept="video/*"
                        className="hidden"
                        onChange={(e) => onPickVideo(e.target.files?.[0] ?? null)}
                      />

                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => imageFileRef.current?.click()}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-border-primary text-[12px] font-medium text-text-secondary hover:border-cypress/40 hover:text-cypress"
                          >
                            <ImagePlus size={14} /> Image
                          </button>
                          <button
                            type="button"
                            onClick={() => videoFileRef.current?.click()}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-border-primary text-[12px] font-medium text-text-secondary hover:border-cypress/40 hover:text-cypress"
                          >
                            <Video size={14} /> Video
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={submitPost}
                          disabled={!canPost}
                          className="btn-primary text-sm gap-1.5 disabled:opacity-50"
                        >
                          Post to newsfeed
                        </button>
                      </div>
                    </div>
                  )}

                  {/* ── Poll ─────────────────────────────────────── */}
                  {composerKind === "poll" && (
                    <div className="flex-1 min-w-0 flex flex-col gap-2">
                      <input
                        className="input text-sm py-2 bg-gray-lightest/50 border-0 focus:bg-white shadow-none"
                        placeholder="Ask a question…"
                        value={pollQuestion}
                        onChange={(e) => setPollQuestion(e.target.value)}
                      />
                      <div className="flex flex-col gap-1.5">
                        {pollOptions.map((opt, i) => (
                          <div key={i} className="flex items-center gap-1.5">
                            <span className="text-[11px] font-semibold text-text-secondary w-5 text-center">
                              {i + 1}
                            </span>
                            <input
                              className="input text-sm py-1.5 flex-1 bg-gray-lightest/50 border-0 focus:bg-white shadow-none"
                              placeholder={`Option ${i + 1}`}
                              value={opt}
                              onChange={(e) => updatePollOption(i, e.target.value)}
                            />
                            <button
                              type="button"
                              onClick={() => removePollOption(i)}
                              disabled={pollOptions.length <= 2}
                              className="w-7 h-7 rounded-lg flex items-center justify-center text-text-secondary hover:bg-bonfire/10 hover:text-bonfire disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-text-secondary"
                              aria-label={`Remove option ${i + 1}`}
                            >
                              <X size={14} />
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={addPollOption}
                          disabled={pollOptions.length >= 6}
                          className="self-start inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[12px] font-medium text-text-secondary hover:text-cypress disabled:opacity-40"
                        >
                          <Plus size={14} /> Add option
                        </button>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] text-text-secondary">
                          2–6 options · residents see live percentages as they vote.
                        </p>
                        <button
                          type="button"
                          onClick={submitPoll}
                          disabled={!canPoll}
                          className="btn-primary text-sm gap-1.5 disabled:opacity-50"
                        >
                          Post poll
                        </button>
                      </div>
                    </div>
                  )}

                  {/* ── Event ────────────────────────────────────── */}
                  {composerKind === "event" && (
                    <div className="flex-1 min-w-0 flex flex-col gap-2">
                      <input
                        className="input text-sm py-2 bg-gray-lightest/50 border-0 focus:bg-white shadow-none"
                        placeholder="Event title (e.g. Halloween Block Party)"
                        value={eventTitle}
                        onChange={(e) => setEventTitle(e.target.value)}
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <label className="flex flex-col gap-1">
                          <span className="text-[11px] font-semibold text-text-secondary">Date</span>
                          <input
                            type="date"
                            className="input text-sm py-1.5 bg-white"
                            value={eventDate}
                            onChange={(e) => setEventDate(e.target.value)}
                          />
                        </label>
                        <label className="flex flex-col gap-1">
                          <span className="text-[11px] font-semibold text-text-secondary">
                            Time <span className="font-normal opacity-70">(optional)</span>
                          </span>
                          <input
                            type="time"
                            className="input text-sm py-1.5 bg-white"
                            value={eventTime}
                            onChange={(e) => setEventTime(e.target.value)}
                          />
                        </label>
                      </div>
                      <input
                        className="input text-sm py-2 bg-gray-lightest/50 border-0 focus:bg-white shadow-none"
                        placeholder="Location (e.g. Clubhouse)"
                        value={eventLocation}
                        onChange={(e) => setEventLocation(e.target.value)}
                      />
                      <textarea
                        className="input text-sm resize-none min-h-[60px] py-2 bg-gray-lightest/50 border-0 focus:bg-white shadow-none"
                        placeholder="What's this event about? (optional)"
                        value={eventDescription}
                        onChange={(e) => setEventDescription(e.target.value)}
                      />
                      <label className="flex items-center gap-2 text-[12px] text-text-secondary cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={eventRsvp}
                          onChange={(e) => setEventRsvp(e.target.checked)}
                          className="w-4 h-4 accent-cypress"
                        />
                        Include RSVP button and counter
                      </label>
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={submitEvent}
                          disabled={!canEvent}
                          className="btn-primary text-sm gap-1.5 disabled:opacity-50"
                        >
                          Post event
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="relative mb-3">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
                <input
                  className="input pl-9 py-2 text-sm w-full bg-white"
                  placeholder="Filter posts in this view…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              {/* Time-range jump nav */}
              <div className="flex items-center gap-2 mb-3 overflow-x-auto scrollbar-thin -mx-1 px-1 pb-1">
                <CalendarClock
                  size={14}
                  className="text-text-secondary flex-shrink-0"
                  aria-hidden
                />
                <span className="sr-only">Jump to posts from</span>
                {BUCKETS.map((b) => {
                  const count = bucketCounts[b.key] ?? 0;
                  const disabled = count === 0;
                  return (
                    <button
                      key={b.key}
                      type="button"
                      onClick={() => jumpToBucket(b.key)}
                      disabled={disabled}
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[12px] font-medium whitespace-nowrap transition-colors ${
                        disabled
                          ? "border-border-primary text-text-secondary/50 bg-bg-base cursor-not-allowed"
                          : "border-border-primary text-text-primary bg-white hover:border-cypress/40 hover:text-cypress"
                      }`}
                      title={disabled ? `No posts ${b.label.toLowerCase()}` : `Jump to ${b.label.toLowerCase()}`}
                    >
                      {b.label}
                      {count > 0 && (
                        <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-md bg-cypress/10 text-cypress text-[10px] font-bold leading-none">
                          {count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div
                ref={feedScrollRef}
                className="max-h-[calc(100vh-220px)] overflow-y-auto pr-1 -mr-1 scrollbar-thin"
              >
                {groupedFeed.length === 0 ? (
                  <p className="text-sm text-text-secondary text-center py-10">No posts match your filter.</p>
                ) : (
                  groupedFeed.map((group) => (
                    <div key={group.key} className="mb-1">
                      <div
                        ref={(el) => {
                          sectionRefs.current[group.key] = el;
                        }}
                        className="sticky top-0 z-10 flex items-center gap-2 -mx-1 px-2 py-1.5 mb-1.5 bg-bg-base/90 backdrop-blur-sm border-b border-border-primary/60"
                      >
                        <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">
                          {group.label}
                        </span>
                        <span className="text-[10px] font-semibold text-text-secondary">
                          · {group.posts.length} {group.posts.length === 1 ? "post" : "posts"}
                        </span>
                      </div>
                      {group.posts.map((post) => (
                        <PostCard
                          key={post.id}
                          post={post}
                          expanded={expandedIds.has(post.id)}
                          onToggleComments={() => toggleExpand(post.id)}
                          onRemove={() => removePost(post.id)}
                          commentDraft={commentDrafts[post.id] ?? ""}
                          onCommentDraft={(v) => setCommentDrafts((prev) => ({ ...prev, [post.id]: v }))}
                          onSubmitAdminComment={() => submitAdminComment(post.id)}
                        />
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
