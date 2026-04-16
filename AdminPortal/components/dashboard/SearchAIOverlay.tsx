"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { X, Send, User, ArrowUp } from "lucide-react";
import { BonfireIcon } from "@/components/ui/BonfireIcon";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const SUGGESTIONS = [
  "Who has outstanding dues this month?",
  "When is the next board meeting?",
  "Show me recent violations",
  "Which amenities are available this weekend?",
  "Draft a reminder for the pool opening",
  "What ARC requests are pending?",
];

const MOCK_RESPONSES: Record<string, string> = {
  default:
    "Based on Mills Farm HOA data, here's what I found:\n\n**Community snapshot:**\n• 1,203 residents · 847 units\n• 92.6% dues collection rate · $6,750 outstanding\n• 14 open violations (2 escalated)\n• 7 ARC requests pending review\n\nWould you like me to dig into any of these?",
  dues: "**Outstanding Dues — April 2026**\n\n• Total collected: $84,320 (92.6%)\n• Outstanding: $6,750 across 23 units\n• 60+ days overdue: 8 units\n\n**Top balances:**\n1. Unit 1622 (Watson) — $450.00\n2. Unit 1205 (Nair) — $225.00\n3. Unit 2218 (Patel) — $225.00\n\nWant me to draft a payment reminder for these accounts?",
  violations:
    "**Open Violations — April 2026**\n\n14 active violations across 11 units:\n• 6 lawn & landscaping issues\n• 4 parking violations\n• 2 trash/bin infractions\n• 2 exterior modification (escalated)\n\nThe 2 escalated cases are both exterior modifications pending board review.",
  newsletter:
    "**Draft Community Newsletter — April 2026**\n\n---\n\n🔥 **Mills Farm HOA — April Update**\n\nDear Neighbors,\n\nSpring is here at Mills Farm! Here are your April updates:\n\n**News**\n• Pool opening: May 15th — reserve your spot on Bonfire.\n• New pickleball courts are open!\n• Board meeting: Thursday, April 24th at 7 PM in the Clubhouse.\n\n**Reminders**\n• Quarterly dues due by April 30th.\n• Trash bins must be stored out of sight by 8 PM on collection day.\n\n*The Mills Farm HOA Board*\n\n---\nWant me to adjust tone or add details?",
  amenities:
    "**Amenity Availability — This Weekend**\n\n✓ **Resort Pool** — Open Sat & Sun 9 AM – 9 PM\n✓ **Tennis Courts** — Available, light bookings\n✓ **Clubhouse** — Available Sunday (private event Saturday)\n✓ **Fitness Center** — Open 24/7\n\n6 reservation requests pending approval for this weekend.",
};

function getResponse(input: string): string {
  const q = input.toLowerCase();
  if (q.includes("dues") || q.includes("outstanding") || q.includes("owes") || q.includes("payment")) return MOCK_RESPONSES.dues;
  if (q.includes("violation")) return MOCK_RESPONSES.violations;
  if (q.includes("newsletter") || q.includes("draft") || q.includes("email") || q.includes("reminder")) return MOCK_RESPONSES.newsletter;
  if (q.includes("amenity") || q.includes("amenities") || q.includes("pool") || q.includes("available")) return MOCK_RESPONSES.amenities;
  return MOCK_RESPONSES.default;
}

interface SearchAIOverlayProps {
  onClose: () => void;
  initialQuery?: string;
}

export function SearchAIOverlay({ onClose, initialQuery }: SearchAIOverlayProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const firedInitial = useRef(false);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const send = useCallback(async (text?: string) => {
    const q = (text ?? input).trim();
    if (!q) return;
    setInput("");
    const userMsg: Message = { id: `u${Date.now()}`, role: "user", content: q };
    setMessages((p) => [...p, userMsg]);
    setIsTyping(true);
    await new Promise((r) => setTimeout(r, 1000 + Math.random() * 700));
    setIsTyping(false);
    setMessages((p) => [...p, { id: `a${Date.now()}`, role: "assistant", content: getResponse(q) }]);
  }, [input]);

  // Auto-fire initialQuery once on mount
  useEffect(() => {
    if (initialQuery && !firedInitial.current) {
      firedInitial.current = true;
      send(initialQuery);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const empty = messages.length === 0;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[3px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        className="fixed left-1/2 top-[72px] z-50 w-full max-w-2xl -translate-x-1/2 flex flex-col rounded-3xl border border-border-primary bg-white shadow-modal overflow-hidden animate-fade-up"
        style={{ maxHeight: "calc(100vh - 100px)" }}
        role="dialog"
        aria-modal="true"
        aria-label="Search Community with AI"
      >
        {/* Input row */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border-primary bg-white flex-shrink-0">
          <div className="w-8 h-8 rounded-xl bg-cypress/10 flex items-center justify-center flex-shrink-0">
            <BonfireIcon id="ask-ai" size={16} className="text-cypress" />
          </div>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
            placeholder="Search your community with AI…"
            className="flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-secondary outline-none"
          />
          <div className="flex items-center gap-1.5">
            {input.trim() && (
              <button
                type="button"
                onClick={() => send()}
                disabled={isTyping}
                className="w-8 h-8 rounded-xl bg-cypress flex items-center justify-center text-white hover:bg-cypress/90 transition-colors disabled:opacity-50"
              >
                <ArrowUp size={14} />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-xl border border-border-primary flex items-center justify-center text-text-secondary hover:bg-gray-lightest transition-colors"
            >
              <X size={14} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto min-h-0">
          {empty && !isTyping ? (
            /* Empty state — suggestions */
            <div className="px-5 py-5 space-y-4">
              <p className="text-[10px] font-bold text-text-secondary uppercase tracking-wide">Suggested questions</p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => send(s)}
                    className="rounded-xl border border-border-primary bg-white px-3.5 py-1.5 text-xs font-medium text-text-secondary hover:border-cypress/40 hover:text-text-primary hover:bg-gray-lightest/50 transition-all"
                  >
                    {s}
                  </button>
                ))}
              </div>
              <div className="rounded-2xl bg-cypress/5 border border-cypress/15 px-4 py-3 flex items-start gap-3">
                <div className="w-7 h-7 rounded-xl bg-cypress/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <BonfireIcon id="ask-ai" size={13} className="text-cypress" />
                </div>
                <p className="text-xs text-text-secondary leading-relaxed">
                  <span className="font-bold text-cypress">Bonfire AI</span> has full context on Mills Farm HOA — residents, dues, violations, amenities, events, and more. Ask anything about your community.
                </p>
              </div>
            </div>
          ) : (
            /* Messages */
            <div className="px-5 py-4 space-y-4">
              {messages.map((m) => (
                <div key={m.id} className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
                    m.role === "assistant" ? "bg-cypress/15" : "bg-indigo-stroke/15"
                  }`}>
                    {m.role === "assistant"
                      ? <BonfireIcon id="ask-ai" size={13} className="text-cypress" />
                      : <User size={13} className="text-indigo-stroke" />
                    }
                  </div>
                  <div className={`max-w-lg flex flex-col gap-1 ${m.role === "user" ? "items-end" : ""}`}>
                    <div className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-line ${
                      m.role === "assistant"
                        ? "bg-bg-base border border-border-primary text-text-primary"
                        : "bg-cypress text-white"
                    }`}>
                      {m.content}
                    </div>
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex gap-3">
                  <div className="w-7 h-7 rounded-full bg-cypress/15 flex items-center justify-center flex-shrink-0">
                    <BonfireIcon id="ask-ai" size={13} className="text-cypress" />
                  </div>
                  <div className="bg-bg-base border border-border-primary rounded-2xl px-4 py-3">
                    <div className="flex gap-1 items-center h-3.5">
                      {[0, 1, 2].map((i) => (
                        <div key={i} className="w-1.5 h-1.5 rounded-full bg-cypress/60 animate-pulse2" style={{ animationDelay: `${i * 0.2}s` }} />
                      ))}
                    </div>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        {/* Footer */}
        {!empty && (
          <div className="px-5 py-3 border-t border-border-primary bg-white flex-shrink-0">
            <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex items-center gap-3">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
                placeholder="Ask a follow-up…"
                className="flex-1 input py-2 text-sm"
              />
              <button type="submit" disabled={!input.trim() || isTyping} className="btn-primary w-9 h-9 p-0 rounded-xl flex-shrink-0 disabled:opacity-50">
                <Send size={14} />
              </button>
            </form>
          </div>
        )}

        {/* Hint */}
        <div className="px-5 pb-3 flex-shrink-0">
          <p className="text-[10px] text-text-secondary text-center">
            Press <kbd className="rounded px-1 py-0.5 bg-gray-lightest border border-gray-light font-mono text-[9px]">Esc</kbd> to close · Powered by Bonfire AI
          </p>
        </div>
      </div>
    </>
  );
}
