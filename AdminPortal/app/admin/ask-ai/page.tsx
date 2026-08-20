"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowUp,
  Clock,
  FileText,
  MessageSquare,
  Plus,
  X,
} from "lucide-react";
import { Topbar } from "@/components/dashboard/Topbar";
import { BonfireIcon } from "@/components/ui/BonfireIcon";
import { MOCK_COMMUNITY } from "@/lib/mock-data";

type Role = "user" | "assistant";

interface Message {
  id: string;
  role: Role;
  content: string;
  ts: string;
}

interface ChatHistoryItem {
  id: string;
  title: string;
  preview: string;
  time: string;
}

type InsightIcon = "dues" | "violations" | "amenities" | "newsfeed";

interface InsightCard {
  id: string;
  icon: InsightIcon;
  iconColor: string;
  iconBg: string;
  label: string;
  detail: string;
  query: string;
}

const SUGGESTIONS = [
  "Who has outstanding dues this month?",
  "When is the next board meeting?",
  "Show me recent violations",
  "Which amenities are available this weekend?",
  "Draft a reminder for the pool opening",
  "What ARC requests are pending?",
];

const AI_INSIGHTS: InsightCard[] = [
  {
    id: "dues",
    icon: "dues",
    iconColor: "text-green-800",
    iconBg: "bg-green-100",
    label: "Dues",
    detail: "23 units overdue · 8 over 60 days",
    query: "Which residents have outstanding dues this month?",
  },
  {
    id: "violations",
    icon: "violations",
    iconColor: "text-bonfire",
    iconBg: "bg-bonfire/10",
    label: "Violations",
    detail: "14 open · 2 need board escalation",
    query: "Show me current open violations",
  },
  {
    id: "amenities",
    icon: "amenities",
    iconColor: "text-ocean",
    iconBg: "bg-ocean/15",
    label: "Amenities",
    detail: "Pool full this weekend · 6 pending",
    query: "Which amenities are available this weekend?",
  },
  {
    id: "newsfeed",
    icon: "newsfeed",
    iconColor: "text-indigo-stroke",
    iconBg: "bg-indigo-stroke/15",
    label: "Newsfeed",
    detail: "Activity up 18% this week",
    query: "What is the recent community engagement?",
  },
];

const MOCK_RESPONSES: Record<string, string> = {
  default:
    "Based on Mills Farm HOA data, here's what I found:\n\n**Community snapshot:**\n• 1,203 residents · 847 units\n• 92.6% dues collection rate · $6,750 outstanding\n• 14 open violations (2 escalated)\n• 7 ARC requests pending review\n\nWould you like me to dig into any of these?",
  dues:
    "**Outstanding Dues — April 2026**\n\n• Total collected: $84,320 (92.6%)\n• Outstanding: $6,750 across 23 units\n• 60+ days overdue: 8 units\n\n**Top balances:**\n1. Unit 1622 (Watson) — $450.00\n2. Unit 1205 (Nair) — $225.00\n3. Unit 2218 (Patel) — $225.00\n\nWant me to draft a payment reminder for these accounts?",
  violations:
    "**Open Violations — April 2026**\n\n14 active violations across 11 units:\n• 6 lawn & landscaping issues\n• 4 parking violations\n• 2 trash/bin infractions\n• 2 exterior modification (escalated)\n\nThe 2 escalated cases are both exterior modifications pending board review.",
  newsletter:
    "**Draft Community Newsletter — April 2026**\n\n---\n\nMills Farm HOA — April Update\n\nDear Neighbors,\n\nSpring is here at Mills Farm! Here are your April updates:\n\n**News**\n• Pool opening: May 15th — reserve your spot on Bonfire.\n• New pickleball courts are open.\n• Board meeting: Thursday, April 24th at 7 PM in the Clubhouse.\n\n**Reminders**\n• Quarterly dues due by April 30th.\n• Trash bins must be stored out of sight by 8 PM on collection day.\n\n*The Mills Farm HOA Board*\n\n---\nWant me to adjust tone or add details?",
  amenities:
    "**Amenity Availability — This Weekend**\n\n✓ Resort Pool — Open Sat & Sun 9 AM – 9 PM\n✓ Tennis Courts — Available, light bookings\n✓ Clubhouse — Available Sunday (private event Saturday)\n✓ Fitness Center — Open 24/7\n\n6 reservation requests pending approval for this weekend.",
};

function getResponse(input: string): string {
  const q = input.toLowerCase();
  if (q.includes("dues") || q.includes("outstanding") || q.includes("owes") || q.includes("payment"))
    return MOCK_RESPONSES.dues;
  if (q.includes("violation")) return MOCK_RESPONSES.violations;
  if (q.includes("newsletter") || q.includes("draft") || q.includes("email") || q.includes("reminder"))
    return MOCK_RESPONSES.newsletter;
  if (q.includes("amenity") || q.includes("amenities") || q.includes("pool") || q.includes("available"))
    return MOCK_RESPONSES.amenities;
  return MOCK_RESPONSES.default;
}

const INITIAL_HISTORY: ChatHistoryItem[] = [
  { id: "h1", title: "Outstanding dues breakdown",   preview: "8 units over 60 days overdue…", time: "Apr 10" },
  { id: "h2", title: "Draft April newsletter",       preview: "Pool opening May 15…",           time: "Apr 5"  },
  { id: "h3", title: "Open violations summary",      preview: "14 open, 2 escalated…",          time: "Mar 28" },
  { id: "h4", title: "Weekend amenity availability", preview: "Pool · Tennis · Clubhouse…",     time: "Mar 20" },
];

function nowStamp() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function AskAIAdminPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-bg-base" />}>
      <AskAIAdminPageContent />
    </Suspense>
  );
}

function AskAIAdminPageContent() {
  const searchParams = useSearchParams();
  const queryParam = searchParams?.get("q") ?? undefined;

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fired = useRef<string | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isTyping]);

  // Auto-grow textarea up to ~6 lines
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [input]);

  // Close history overlay on Escape
  useEffect(() => {
    if (!historyOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setHistoryOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [historyOpen]);

  const send = useCallback(
    async (text?: string) => {
      const q = (text ?? input).trim();
      if (!q) return;
      setInput("");
      setMessages((prev) => [
        ...prev,
        { id: `u-${Date.now()}`, role: "user", content: q, ts: nowStamp() },
      ]);
      setIsTyping(true);
      await new Promise((r) => setTimeout(r, 900 + Math.random() * 700));
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: "assistant", content: getResponse(q), ts: nowStamp() },
      ]);
    },
    [input],
  );

  useEffect(() => {
    if (queryParam && fired.current !== queryParam) {
      fired.current = queryParam;
      send(queryParam);
    }
  }, [queryParam, send]);

  function newChat() {
    setMessages([]);
    setInput("");
    textareaRef.current?.focus();
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  const empty = messages.length === 0;

  // ── Header actions: History button + Knowledge base link ─────────
  const headerActions = (
    <>
      <button
        type="button"
        onClick={() => setHistoryOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-xl border border-border-primary bg-white px-3 py-2 text-xs font-semibold text-text-secondary transition-all hover:border-cypress/40 hover:text-text-primary"
      >
        <Clock size={13} />
        History
      </button>
      <Link
        href="/admin/community/ask-ai"
        className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-border-primary bg-white px-3 py-2 text-xs font-semibold text-text-secondary transition-all hover:border-cypress/40 hover:text-text-primary"
      >
        <FileText size={13} />
        Knowledge base
      </Link>
      {!empty && (
        <button
          type="button"
          onClick={newChat}
          className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-border-primary bg-white px-3 py-2 text-xs font-semibold text-text-secondary transition-all hover:border-cypress/40 hover:text-text-primary"
        >
          <Plus size={13} />
          New chat
        </button>
      )}
    </>
  );

  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <Topbar title="Ask AI Admin" actions={headerActions} hideSearch />

      {/* ── Conversation area ─────────────────────────────────────── */}
      <div className="flex min-h-0 flex-1 flex-col bg-bg-base">
        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto">
          {empty ? (
            /* Empty state: centered welcome */
            <div className="mx-auto flex min-h-full max-w-2xl flex-col justify-center px-6 py-10">
              <div className="mb-8 text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-cypress/25 bg-cypress-light shadow-sm">
                  <BonfireIcon id="ask-ai" size={22} className="text-cypress" />
                </div>
                <h2 className="text-xl font-bold text-text-primary sm:text-2xl">
                  Hi Sarah — what would you like to know?
                </h2>
                <p className="mt-1.5 text-sm text-text-secondary">
                  Ask anything about {MOCK_COMMUNITY.name}. Dues, violations, residents, events, drafts — all drawn
                  from your community data.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {AI_INSIGHTS.map((i) => (
                  <button
                    key={i.id}
                    type="button"
                    onClick={() => send(i.query)}
                    className="group flex items-start gap-3 rounded-xl border border-border-primary bg-white p-3.5 text-left shadow-sm transition-all hover:-translate-y-px hover:border-cypress/25 hover:shadow-card-hover"
                  >
                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${i.iconBg}`}>
                      <BonfireIcon id={i.icon} size={16} className={i.iconColor} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-text-primary">{i.label}</p>
                      <p className="text-[11px] leading-snug text-text-secondary">{i.detail}</p>
                    </div>
                  </button>
                ))}
              </div>

              <div className="mt-7">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-text-secondary">
                  Try asking
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => send(s)}
                      className="rounded-full border border-border-primary bg-white px-3 py-1.5 text-xs font-medium text-text-primary shadow-sm transition-colors hover:border-cypress/30 hover:bg-cypress/[0.04]"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* Conversation transcript */
            <div className="mx-auto max-w-3xl px-5 py-6 sm:px-6">
              <div className="space-y-6">
                {messages.map((m) =>
                  m.role === "user" ? (
                    <div key={m.id} className="flex justify-end">
                      <div className="max-w-[85%] whitespace-pre-line rounded-2xl bg-gray-lightest px-4 py-2.5 text-sm leading-relaxed text-text-primary">
                        {m.content}
                      </div>
                    </div>
                  ) : (
                    <div
                      key={m.id}
                      className="whitespace-pre-line text-sm leading-relaxed text-text-primary"
                    >
                      {m.content}
                    </div>
                  ),
                )}

                {isTyping && (
                  <div className="flex h-5 items-center gap-1.5" aria-label="Assistant is typing">
                    {[0, 1, 2].map((i) => (
                      <div
                        key={i}
                        className="h-1.5 w-1.5 animate-pulse2 rounded-full bg-cypress/60"
                        style={{ animationDelay: `${i * 0.2}s` }}
                      />
                    ))}
                  </div>
                )}
                <div ref={bottomRef} />
              </div>
            </div>
          )}
        </div>

        {/* ── Floating composer (sits directly on the grey page bg) ── */}
        <div className="px-4 pb-5 pt-3 sm:px-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
            className="mx-auto max-w-3xl"
          >
            <div className="flex items-center gap-2.5 rounded-2xl border border-border-primary bg-white px-4 py-2.5 shadow-card transition-all focus-within:border-cypress/50 focus-within:ring-2 focus-within:ring-cypress/15">
              <BonfireIcon id="ask-ai" size={16} className="shrink-0 text-cypress" />
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKeyDown}
                rows={1}
                placeholder={
                  empty
                    ? `Ask anything about ${MOCK_COMMUNITY.name}…`
                    : "Message Bonfire AI…"
                }
                className="max-h-[180px] min-h-[24px] flex-1 resize-none self-center bg-transparent text-sm leading-6 text-text-primary placeholder:text-text-secondary outline-none"
                // eslint-disable-next-line jsx-a11y/no-autofocus
                autoFocus
              />
              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cypress text-white transition-colors hover:bg-cypress-dark disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Send message"
              >
                <ArrowUp size={14} />
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* ── Chat history overlay ──────────────────────────────────── */}
      {historyOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-[1px] animate-fade-in"
            onClick={() => setHistoryOpen(false)}
            aria-hidden
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Chat history"
            className="relative z-10 flex w-full max-w-md flex-col overflow-hidden rounded-2xl border border-border-primary bg-white shadow-modal animate-fade-up"
          >
            <div className="flex items-center justify-between border-b border-border-primary px-5 py-3.5">
              <div className="flex items-center gap-2">
                <Clock size={14} className="text-text-secondary" />
                <p className="text-sm font-bold text-text-primary">Chat history</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    newChat();
                    setHistoryOpen(false);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-border-primary bg-white px-2.5 py-1 text-[11px] font-semibold text-text-secondary transition-colors hover:border-cypress/30 hover:text-text-primary"
                >
                  <Plus size={11} /> New chat
                </button>
                <button
                  type="button"
                  onClick={() => setHistoryOpen(false)}
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-text-secondary transition-colors hover:bg-gray-lightest hover:text-text-primary"
                  aria-label="Close history"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
            <div className="max-h-[min(70vh,420px)] overflow-y-auto divide-y divide-border-primary">
              {INITIAL_HISTORY.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => setHistoryOpen(false)}
                  className="flex w-full items-start gap-2.5 px-5 py-3 text-left transition-colors hover:bg-gray-lightest/60"
                >
                  <MessageSquare size={13} className="mt-0.5 shrink-0 text-text-secondary" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-text-primary">{h.title}</p>
                    <p className="truncate text-[11px] text-text-secondary">{h.preview}</p>
                  </div>
                  <span className="shrink-0 text-[10px] font-medium text-text-secondary">{h.time}</span>
                </button>
              ))}
            </div>
            <div className="border-t border-border-primary bg-bg-base px-5 py-2.5 text-[10px] text-text-secondary">
              Chats are kept for 30 days. Pin important conversations to save them.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
