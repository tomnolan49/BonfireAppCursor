"use client";

import { useMemo, useState } from "react";
import { Topbar } from "@/components/dashboard/Topbar";
import { ToastBanner } from "@/components/ui/ToastBanner";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Search, Send, Plus, MoreHorizontal, MessageSquare, Archive, Flag, ChevronLeft } from "lucide-react";

type Msg = { id: string; from: "them" | "me"; body: string; at: string };

type Thread = {
  id: string;
  title: string;
  subtitle: string;
  unread: number;
  updated: string;
  messages: Msg[];
};

const INITIAL: Thread[] = [
  {
    id: "t1",
    title: "Priya Nair",
    subtitle: "1205 Bonfire Trail",
    unread: 1,
    updated: "Today",
    messages: [
      { id: "m1", from: "them", body: "Hi — is the pool closed for maintenance this weekend?", at: "10:12 AM" },
    ],
  },
  {
    id: "t2",
    title: "Board — Marcus Johnson",
    subtitle: "1312 Bonfire Trail",
    unread: 0,
    updated: "Yesterday",
    messages: [
      { id: "m2", from: "me", body: "Thanks for flagging the gate code. I reset it in the app.", at: "4:02 PM" },
      { id: "m3", from: "them", body: "Perfect, appreciate the quick turnaround.", at: "4:18 PM" },
    ],
  },
  {
    id: "t3",
    title: "David Kim",
    subtitle: "2218 Hearthstone Ln",
    unread: 0,
    updated: "Apr 8",
    messages: [{ id: "m4", from: "them", body: "When will my invite link expire?", at: "Apr 8" }],
  },
];

export default function MessagesPage() {
  const [threads, setThreads] = useState<Thread[]>(INITIAL);
  const [selectedId, setSelectedId] = useState<string | null>("t1");
  const [q, setQ] = useState("");
  const [draft, setDraft] = useState("");
  const [sendState, setSendState] = useState<"idle" | "sending" | "error">("idle");
  const [toast, setToast] = useState<{ kind: "success" | "error" | "info"; title: string; message?: string } | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [newPick, setNewPick] = useState("");
  const [archiveOpen, setArchiveOpen] = useState(false);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return threads;
    return threads.filter((t) => t.title.toLowerCase().includes(s) || t.subtitle.toLowerCase().includes(s));
  }, [threads, q]);

  const selected = threads.find((t) => t.id === selectedId) ?? null;

  function sendMessage() {
    const text = draft.trim();
    if (!text || !selectedId) return;
    setSendState("sending");
    const fail = text.toLowerCase().includes("fail");
    window.setTimeout(() => {
      if (fail) {
        setSendState("error");
        return;
      }
      const now = new Date();
      const at = now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
      const newMsg: Msg = { id: `m${Date.now()}`, from: "me", body: text, at };
      setThreads((prev) =>
        prev.map((t) =>
          t.id === selectedId
            ? {
                ...t,
                unread: 0,
                updated: "Just now",
                messages: [...t.messages, newMsg],
              }
            : t
        )
      );
      setDraft("");
      setSendState("idle");
      setToast({ kind: "success", title: "Message sent", message: "Residents will see this in their app inbox." });
    }, 700);
  }

  function startNewThread() {
    if (!newPick) {
      setToast({ kind: "error", title: "Choose a resident", message: "Select who you want to message." });
      return;
    }
    const id = `t${Date.now()}`;
    const label = newPick === "p4" ? "Priya Nair" : newPick === "p2" ? "James Torres" : "Emily Chen";
    const sub =
      newPick === "p4" ? "1205 Bonfire Trail" : newPick === "p2" ? "1108 Millstone Creek Rd" : "1416 Hearthstone Ln";
    setThreads((prev) => [{ id, title: label, subtitle: sub, unread: 0, updated: "Just now", messages: [] }, ...prev]);
    setSelectedId(id);
    setShowNew(false);
    setNewPick("");
    setToast({ kind: "success", title: "Conversation started" });
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Topbar title="Messages" />
      <main className="flex min-h-[calc(100vh-4rem)] flex-1 flex-col md:flex-row">
        {/* Thread list */}
        <aside className="flex w-full flex-shrink-0 flex-col border-b border-border-primary bg-white md:w-[320px] md:border-b-0 md:border-r">
          <div className="flex items-center gap-2 border-b border-border-primary p-3">
            <div className="relative flex-1">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
              <input
                className="input w-full py-2 pl-9 text-sm"
                placeholder="Search conversations…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                aria-label="Search conversations"
              />
            </div>
            <button type="button" className="btn-primary shrink-0 gap-1 px-3 py-2 text-sm" onClick={() => setShowNew(true)}>
              <Plus size={14} /> New
            </button>
          </div>
          <div className="flex-1 overflow-y-auto scrollbar-thin">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 px-6 py-16 text-center">
                <MessageSquare className="text-text-secondary" size={28} />
                <p className="text-sm font-semibold text-text-primary">No conversations match</p>
                <p className="text-xs text-text-secondary">Try another search or start a new thread.</p>
                <button type="button" className="btn-secondary mt-2 text-sm py-2" onClick={() => setQ("")}>
                  Clear search
                </button>
              </div>
            ) : (
              filtered.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(t.id);
                    setThreads((prev) => prev.map((x) => (x.id === t.id ? { ...x, unread: 0 } : x)));
                  }}
                  className={`flex w-full gap-3 border-b border-border-primary px-4 py-3 text-left transition-colors hover:bg-gray-lightest/80 ${
                    selectedId === t.id ? "bg-cypress/5" : ""
                  }`}
                >
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-cypress/10 text-xs font-bold text-cypress">
                    {t.title
                      .split(" ")
                      .slice(0, 2)
                      .map((w) => w[0])
                      .join("")}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-text-primary">{t.title}</p>
                      <span className="flex-shrink-0 text-[10px] text-text-secondary">{t.updated}</span>
                    </div>
                    <p className="truncate text-xs text-text-secondary">{t.subtitle}</p>
                    {t.messages.length > 0 && (
                      <p className="mt-0.5 truncate text-xs text-text-secondary">{t.messages[t.messages.length - 1].body}</p>
                    )}
                  </div>
                  {t.unread > 0 && <span className="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-cypress" aria-label="Unread" />}
                </button>
              ))
            )}
          </div>
        </aside>

        {/* Conversation */}
        <section className="flex min-h-[320px] flex-1 flex-col bg-bg-base">
          {!selected ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
              <MessageSquare className="text-text-secondary" size={32} />
              <p className="text-sm font-semibold text-text-primary">Select a conversation</p>
              <p className="max-w-xs text-xs text-text-secondary">Choose a thread on the left or start a new message.</p>
            </div>
          ) : (
            <>
              <header className="flex items-center gap-3 border-b border-border-primary bg-white px-4 py-3">
                <button
                  type="button"
                  className="rounded-lg p-2 text-text-secondary hover:bg-gray-lightest md:hidden"
                  aria-label="Back to list"
                  onClick={() => setSelectedId(null)}
                >
                  <ChevronLeft size={18} />
                </button>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-text-primary">{selected.title}</p>
                  <p className="truncate text-xs text-text-secondary">{selected.subtitle}</p>
                </div>
                <div className="relative">
                  <button
                    type="button"
                    className="rounded-lg p-2 text-text-secondary hover:bg-gray-lightest"
                    aria-haspopup="true"
                    aria-expanded={menuOpen}
                    onClick={() => setMenuOpen((o) => !o)}
                  >
                    <MoreHorizontal size={18} />
                  </button>
                  {menuOpen && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                      <div className="absolute right-0 top-full z-20 mt-1 w-48 rounded-xl border border-border-primary bg-white py-1 shadow-modal">
                        <button
                          type="button"
                          className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-text-primary hover:bg-gray-lightest"
                          onClick={() => {
                            setMenuOpen(false);
                            setToast({ kind: "info", title: "Reported to compliance log", message: "In a live product this would open a case." });
                          }}
                        >
                          <Flag size={14} /> Flag for review
                        </button>
                        <button
                          type="button"
                          className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-bonfire hover:bg-bonfire/5"
                          onClick={() => {
                            setMenuOpen(false);
                            setArchiveOpen(true);
                          }}
                        >
                          <Archive size={14} /> Archive thread
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </header>

              {toast && (
                <div className="border-b border-border-primary bg-white px-4 py-3">
                  <ToastBanner kind={toast.kind} title={toast.title} message={toast.message} onDismiss={() => setToast(null)} />
                </div>
              )}

              <div className="flex-1 space-y-3 overflow-y-auto scrollbar-thin p-4">
                {selected.messages.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border-primary bg-white px-4 py-10 text-center">
                    <p className="text-sm font-semibold text-text-primary">No messages yet</p>
                    <p className="mt-1 text-xs text-text-secondary">Send a welcome note to open the thread.</p>
                  </div>
                ) : (
                  selected.messages.map((m) => (
                    <div key={m.id} className={`flex ${m.from === "me" ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                          m.from === "me" ? "bg-cypress-dark text-white" : "border border-border-primary bg-white text-text-primary"
                        }`}
                      >
                        {m.body}
                        <p className={`mt-1 text-[10px] font-medium ${m.from === "me" ? "text-white/70" : "text-text-secondary"}`}>{m.at}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="border-t border-border-primary bg-white p-3">
                {sendState === "error" && (
                  <div className="mb-2 rounded-xl border border-bonfire/30 bg-bonfire/5 px-3 py-2 text-xs text-text-primary">
                    <span className="font-semibold">Couldn’t send.</span> Include the word <code className="rounded bg-white px-1">fail</code> in a
                    message to preview the error state, or try again.
                    <button type="button" className="ml-2 font-semibold text-cypress underline" onClick={() => setSendState("idle")}>
                      Dismiss
                    </button>
                  </div>
                )}
                <div className="flex gap-2">
                  <textarea
                    className="input min-h-[44px] flex-1 resize-none py-2.5 text-sm"
                    rows={2}
                    placeholder="Write a message…"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        sendMessage();
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="btn-primary self-end gap-1.5 px-4 py-2.5 text-sm disabled:opacity-40"
                    disabled={!draft.trim() || sendState === "sending"}
                    onClick={sendMessage}
                  >
                    <Send size={15} />
                    {sendState === "sending" ? "…" : "Send"}
                  </button>
                </div>
                <p className="mt-2 text-[10px] text-text-secondary">Enter to send · Shift+Enter for newline</p>
              </div>
            </>
          )}
        </section>
      </main>

      {showNew && (
        <>
          <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]" onClick={() => setShowNew(false)} />
          <div className="fixed left-1/2 top-1/2 z-50 w-[min(92vw,400px)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border-primary bg-white p-5 shadow-modal">
            <p className="text-base font-bold text-text-primary">New message</p>
            <p className="mt-1 text-sm text-text-secondary">Pick a resident to open a thread.</p>
            <label className="label mt-4">Resident</label>
            <select className="input" value={newPick} onChange={(e) => setNewPick(e.target.value)}>
              <option value="">Select…</option>
              <option value="p4">Priya Nair — 1205 Bonfire Trail</option>
              <option value="p2">James Torres — 1108 Millstone Creek Rd</option>
              <option value="p9">Emily Chen — 1416 Hearthstone Ln</option>
            </select>
            <div className="mt-5 flex gap-2">
              <button type="button" className="btn-secondary flex-1 text-sm py-2.5" onClick={() => setShowNew(false)}>
                Cancel
              </button>
              <button type="button" className="btn-primary flex-1 text-sm py-2.5" onClick={startNewThread}>
                Open thread
              </button>
            </div>
          </div>
        </>
      )}

      <ConfirmDialog
        open={archiveOpen}
        title="Archive this thread?"
        description="The household will no longer appear in your inbox. You can restore archived threads from Settings when that ships."
        confirmLabel="Archive"
        cancelLabel="Cancel"
        onCancel={() => setArchiveOpen(false)}
        onConfirm={() => {
          if (!selectedId) return;
          setThreads((prev) => prev.filter((t) => t.id !== selectedId));
          setSelectedId(null);
          setArchiveOpen(false);
          setToast({ kind: "success", title: "Thread archived" });
        }}
      />
    </div>
  );
}
