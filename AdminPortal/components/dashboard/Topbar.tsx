"use client";

import { useEffect, useRef, useState } from "react";
import { Bell, Sparkles } from "lucide-react";
import Link from "next/link";
import { MOCK_COMMUNITY } from "@/lib/mock-data";
import { BonfireIcon } from "@/components/ui/BonfireIcon";

interface TopbarProps {
  title?: string;
  /** Extra actions rendered before the notification bell. */
  actions?: React.ReactNode;
  /** Hide the global "Ask AI about the community" pill (useful when already on that page). */
  hideSearch?: boolean;
}

type Notif = { id: string; title: string; body: string; time: string; read: boolean; href?: string };

const INITIAL_NOTIFS: Notif[] = [
  {
    id: "1",
    title: "Dues reminder sent",
    body: "Quarterly reminders went to 42 households.",
    time: "2h ago",
    read: false,
    href: "/admin/community/dues",
  },
  {
    id: "2",
    title: "New approval request",
    body: "Architectural change — 1312 Bonfire Trail.",
    time: "5h ago",
    read: false,
    href: "/admin/community/approvals",
  },
  {
    id: "3",
    title: "Violation escalated",
    body: "Parking — 2218 Hearthstone Ln marked for board review.",
    time: "Yesterday",
    read: true,
    href: "/admin/community/violations",
  },
];

export function Topbar({ title, actions, hideSearch }: TopbarProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifs, setNotifs] = useState<Notif[]>(INITIAL_NOTIFS);
  const panelRef = useRef<HTMLDivElement>(null);

  const unread = notifs.filter((n) => !n.read).length;

  useEffect(() => {
    if (!notifOpen) return;
    const onDoc = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [notifOpen]);

  function markAllRead() {
    setNotifs((prev) => prev.map((n) => ({ ...n, read: true })));
  }

  function markRead(id: string) {
    setNotifs((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }

  return (
    <>
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border-primary bg-white/90 backdrop-blur-sm px-6 gap-4">
        <h1 className="text-base font-bold text-text-primary truncate min-w-0">{title || MOCK_COMMUNITY.name}</h1>

        <div className="flex items-center gap-2 flex-shrink-0">
          {!hideSearch && (
            <Link
              href="/admin/ask-ai"
              className="hidden md:flex items-center gap-2.5 rounded-xl border border-border-primary bg-bg-base pl-3 pr-3 py-2 text-sm text-text-secondary hover:border-cypress/40 hover:bg-white hover:text-text-primary transition-colors group w-80"
            >
              <div className="w-5 h-5 rounded-lg bg-cypress/10 flex items-center justify-center flex-shrink-0 group-hover:bg-cypress/15 transition-colors">
                <BonfireIcon id="ask-ai" size={12} className="text-cypress" />
              </div>
              <span className="flex-1 text-left text-xs truncate">Ask AI about the community…</span>
              <kbd className="flex items-center gap-0.5 text-[9px] font-mono text-text-secondary bg-white border border-gray-light rounded px-1 py-0.5 flex-shrink-0">
                <Sparkles size={8} /> AI
              </kbd>
            </Link>
          )}

          {actions}

          <div className="relative" ref={panelRef}>
            <button
              type="button"
              onClick={() => setNotifOpen((o) => !o)}
              className="relative w-9 h-9 rounded-xl border border-border-primary bg-white flex items-center justify-center text-text-secondary hover:bg-gray-lightest hover:text-text-primary transition-all"
              aria-expanded={notifOpen}
              aria-haspopup="true"
            >
              <Bell size={16} />
              {unread > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-0.5 rounded-full bg-bonfire text-white text-[9px] font-bold flex items-center justify-center">
                  {unread > 9 ? "9+" : unread}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-full z-50 mt-2 w-[min(calc(100vw-2rem),380px)] rounded-2xl border border-border-primary bg-white shadow-modal overflow-hidden">
                <div className="flex items-center justify-between border-b border-border-primary px-4 py-3">
                  <p className="text-sm font-bold text-text-primary">Notifications</p>
                  {unread > 0 && (
                    <button type="button" className="text-xs font-semibold text-cypress hover:underline" onClick={markAllRead}>
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-[min(70vh,360px)] overflow-y-auto scrollbar-thin">
                  {notifs.length === 0 ? (
                    <p className="px-4 py-8 text-center text-sm text-text-secondary">You&apos;re all caught up.</p>
                  ) : (
                    notifs.map((n) => (
                      <Link
                        key={n.id}
                        href={n.href ?? "/admin/notifications"}
                        onClick={() => {
                          markRead(n.id);
                          setNotifOpen(false);
                        }}
                        className={`block border-b border-border-primary px-4 py-3 text-left transition-colors hover:bg-gray-lightest/80 ${
                          n.read ? "" : "bg-cypress/[0.03]"
                        }`}
                      >
                        <p className="text-xs font-bold text-text-primary">{n.title}</p>
                        <p className="mt-0.5 text-xs text-text-secondary leading-relaxed">{n.body}</p>
                        <p className="mt-1 text-[10px] font-medium text-text-secondary">{n.time}</p>
                      </Link>
                    ))
                  )}
                </div>
                <div className="border-t border-border-primary px-4 py-2.5 bg-bg-base">
                  <Link
                    href="/admin/notifications"
                    className="block text-center text-xs font-semibold text-cypress hover:underline"
                    onClick={() => setNotifOpen(false)}
                  >
                    View all in Notifications
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
