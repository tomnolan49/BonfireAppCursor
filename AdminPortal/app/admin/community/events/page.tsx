"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Topbar } from "@/components/dashboard/Topbar";
import { StatCard } from "@/components/dashboard/StatCard";
import { BonfireIcon } from "@/components/ui/BonfireIcon";
import { BonfireToggle } from "@/components/ui/BonfireToggle";
import {
  AlertCircle,
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Copy,
  Image as ImageIcon,
  MapPin,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

type EventKind = "meeting" | "social" | "townhall" | "party" | "announcement" | "other";

interface CommunityEvent {
  id: string;
  title: string;
  kind: EventKind;
  date: string; // yyyy-mm-dd
  startTime: string; // HH:mm (24h)
  endTime?: string; // HH:mm (24h)
  location: string;
  summary: string;
  details: string;
  coverImageUrl?: string;
  allowRsvp: boolean;
  rsvpCount: number;
}

/* -------------------------------------------------------------------------- */
/*  Constants                                                                 */
/* -------------------------------------------------------------------------- */

const KIND_CONFIG: Record<
  EventKind,
  { label: string; chipClass: string; dotClass: string; iconBg: string; iconColor: string }
> = {
  meeting: {
    label: "Meeting",
    chipClass: "text-cypress bg-cypress/10 border-cypress/20",
    dotClass: "bg-cypress",
    iconBg: "bg-cypress/10",
    iconColor: "text-cypress",
  },
  social: {
    label: "Social",
    chipClass: "text-bonfire bg-bonfire/10 border-bonfire/20",
    dotClass: "bg-bonfire",
    iconBg: "bg-bonfire/10",
    iconColor: "text-bonfire",
  },
  townhall: {
    label: "Town Hall",
    chipClass: "text-violet-700 bg-violet-50 border-violet-200",
    dotClass: "bg-violet-500",
    iconBg: "bg-violet-50",
    iconColor: "text-violet-700",
  },
  party: {
    label: "Party",
    chipClass: "text-amber-800 bg-amber-50 border-amber-200",
    dotClass: "bg-amber-500",
    iconBg: "bg-amber-50",
    iconColor: "text-amber-700",
  },
  announcement: {
    label: "Announcement",
    chipClass: "text-ocean bg-ocean/10 border-ocean/20",
    dotClass: "bg-ocean",
    iconBg: "bg-ocean/10",
    iconColor: "text-ocean",
  },
  other: {
    label: "Other",
    chipClass: "text-text-secondary bg-gray-lightest border-border-primary",
    dotClass: "bg-gray-400",
    iconBg: "bg-gray-lightest",
    iconColor: "text-text-secondary",
  },
};

const KIND_ORDER: EventKind[] = [
  "meeting",
  "social",
  "townhall",
  "party",
  "announcement",
  "other",
];

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function isoDate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function daysFromNow(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return isoDate(d);
}

function parseDateTime(date: string, time: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  const [h, mi] = (time || "00:00").split(":").map(Number);
  return new Date(y, (m || 1) - 1, d || 1, h || 0, mi || 0);
}

function formatDayHeader(date: string): string {
  const d = parseDateTime(date, "00:00");
  const year = d.getFullYear();
  const now = new Date();
  const includeYear = year !== now.getFullYear();
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    ...(includeYear ? { year: "numeric" } : {}),
  });
}

function formatTimeRange(start: string, end?: string): string {
  const s = parseDateTime("2000-01-01", start);
  const startLabel = s.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  if (!end) return startLabel;
  const e = parseDateTime("2000-01-01", end);
  const endLabel = e.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  return `${startLabel} – ${endLabel}`;
}

function formatRelativeDate(date: string): string {
  const d = parseDateTime(date, "00:00");
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const diffMs = d.getTime() - now.getTime();
  const diffDays = Math.round(diffMs / 86_400_000);
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Tomorrow";
  if (diffDays === -1) return "Yesterday";
  if (diffDays > 1 && diffDays < 7) return `In ${diffDays} days`;
  if (diffDays < -1 && diffDays > -7) return `${Math.abs(diffDays)} days ago`;
  return "";
}

function isPastEvent(ev: CommunityEvent, now: Date = new Date()): boolean {
  const end = ev.endTime
    ? parseDateTime(ev.date, ev.endTime)
    : parseDateTime(ev.date, ev.startTime);
  // An event with no end time is considered past 2 hours after start.
  const cutoff = ev.endTime ? end : new Date(end.getTime() + 2 * 60 * 60 * 1000);
  return cutoff.getTime() < now.getTime();
}

function weekRangeContains(ev: CommunityEvent): boolean {
  const d = parseDateTime(ev.date, "00:00");
  const now = new Date();
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(start.getDate() + 7);
  return d.getTime() >= start.getTime() && d.getTime() < end.getTime();
}

/* -------------------------------------------------------------------------- */
/*  Seed                                                                      */
/* -------------------------------------------------------------------------- */

function seedEvents(): CommunityEvent[] {
  return [
    {
      id: "ev-board-oct",
      title: "Monthly HOA Board Meeting",
      kind: "meeting",
      date: daysFromNow(4),
      startTime: "19:00",
      endTime: "20:30",
      location: "Clubhouse — Main Room",
      summary:
        "Monthly board meeting with open resident Q&A during the final 20 minutes.",
      details:
        "Agenda includes budget planning, landscaping updates, and security vendor proposals. Residents are welcome to attend in person or by phone.",
      allowRsvp: true,
      rsvpCount: 12,
    },
    {
      id: "ev-fall-social",
      title: "Fall Block Party",
      kind: "social",
      date: daysFromNow(12),
      startTime: "17:30",
      endTime: "20:00",
      location: "Pool Pavilion",
      summary:
        "Bring a side dish and meet your neighbors for live music and kids activities.",
      details:
        "The board will provide burgers, veggie options, and drinks. Volunteers are needed for setup at 4:30pm.",
      coverImageUrl:
        "https://images.unsplash.com/photo-1527529482837-4698179dc6ce?w=800&q=80&auto=format&fit=crop",
      allowRsvp: true,
      rsvpCount: 48,
    },
    {
      id: "ev-book-club",
      title: "Neighborhood Book Club",
      kind: "social",
      date: daysFromNow(2),
      startTime: "18:30",
      location: "Clubhouse — Reading Room",
      summary: "Casual monthly meetup. This month: The Berry Pickers.",
      details:
        "Open to all. No need to finish the book — come say hi. Coffee and tea provided.",
      allowRsvp: true,
      rsvpCount: 6,
    },
    {
      id: "ev-landscape",
      title: "Landscape Improvement Town Hall",
      kind: "townhall",
      date: daysFromNow(-18),
      startTime: "18:30",
      endTime: "20:00",
      location: "Clubhouse — Meeting Hall",
      summary: "Resident feedback session on the 2026 landscaping plan.",
      details:
        "Thanks to everyone who attended and shared feedback on irrigation, plant selection, and budget.",
      allowRsvp: false,
      rsvpCount: 32,
    },
    {
      id: "ev-pool-closing",
      title: "Pool Closing Day",
      kind: "announcement",
      date: daysFromNow(-40),
      startTime: "12:00",
      location: "Pool",
      summary: "Pool closed for the season. Reopens Memorial Day weekend.",
      details: "Furniture will be stored through the winter. See you next May!",
      allowRsvp: false,
      rsvpCount: 0,
    },
  ];
}

/* -------------------------------------------------------------------------- */
/*  EventPanel — create / edit slide-in                                       */
/* -------------------------------------------------------------------------- */

interface EventDraft {
  title: string;
  kind: EventKind;
  date: string;
  startTime: string;
  endTime: string;
  location: string;
  summary: string;
  details: string;
  coverImageUrl: string;
  allowRsvp: boolean;
}

function toDraft(ev: CommunityEvent | null): EventDraft {
  if (ev) {
    return {
      title: ev.title,
      kind: ev.kind,
      date: ev.date,
      startTime: ev.startTime,
      endTime: ev.endTime ?? "",
      location: ev.location,
      summary: ev.summary,
      details: ev.details,
      coverImageUrl: ev.coverImageUrl ?? "",
      allowRsvp: ev.allowRsvp,
    };
  }
  return {
    title: "",
    kind: "meeting",
    date: daysFromNow(7),
    startTime: "18:00",
    endTime: "",
    location: "",
    summary: "",
    details: "",
    coverImageUrl: "",
    allowRsvp: true,
  };
}

function EventPanel({
  event,
  isEditing,
  onClose,
  onSave,
  onDelete,
}: {
  event: CommunityEvent | null;
  isEditing: boolean;
  onClose: () => void;
  onSave: (draft: EventDraft, notify: boolean) => void;
  onDelete?: () => void;
}) {
  const [draft, setDraft] = useState<EventDraft>(() => toDraft(event));
  const [notify, setNotify] = useState<boolean>(!isEditing);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const patch = (p: Partial<EventDraft>) => setDraft((d) => ({ ...d, ...p }));

  const pickImage = (file: File) => {
    const url = URL.createObjectURL(file);
    patch({ coverImageUrl: url });
  };

  const validEndTime = !draft.endTime || draft.endTime > draft.startTime;
  const canSave =
    draft.title.trim().length > 0 &&
    draft.date.length > 0 &&
    draft.startTime.length > 0 &&
    validEndTime;

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className="fixed right-0 top-0 z-50 h-full w-full max-w-lg bg-white shadow-modal flex flex-col animate-slide-in"
        role="dialog"
        aria-modal="true"
        aria-label={isEditing ? "Edit event" : "New event"}
      >
        {/* Header */}
        <div className="flex items-start justify-between px-5 py-4 border-b border-border-primary flex-shrink-0">
          <div>
            <h2 className="text-sm font-bold text-text-primary">
              {isEditing ? "Edit event" : "New event"}
            </h2>
            <p className="text-xs text-text-secondary mt-0.5">
              Residents will see this in the Events section of the app.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-lg hover:bg-gray-lightest flex items-center justify-center text-text-secondary"
            aria-label="Close"
          >
            <X size={15} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {/* Title */}
          <div>
            <label className="label">Title</label>
            <input
              type="text"
              className="input"
              placeholder="e.g. Monthly HOA Board Meeting"
              value={draft.title}
              onChange={(e) => patch({ title: e.target.value })}
            />
          </div>

          {/* Kind */}
          <div>
            <label className="label">Category</label>
            <div className="grid grid-cols-3 gap-2">
              {KIND_ORDER.map((k) => {
                const cfg = KIND_CONFIG[k];
                const selected = draft.kind === k;
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => patch({ kind: k })}
                    className={`rounded-xl border px-2.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 justify-center transition-colors ${
                      selected
                        ? `${cfg.chipClass} ring-2 ring-offset-1 ring-offset-white ring-current/40`
                        : "border-border-primary bg-white text-text-primary hover:bg-gray-lightest"
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${cfg.dotClass}`} />
                    {cfg.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date & time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="label">Date</label>
              <input
                type="date"
                className="input"
                value={draft.date}
                onChange={(e) => patch({ date: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Start time</label>
              <input
                type="time"
                className="input"
                value={draft.startTime}
                onChange={(e) => patch({ startTime: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="label">End time <span className="text-text-secondary font-normal">(optional)</span></label>
            <input
              type="time"
              className={`input ${!validEndTime ? "border-bonfire focus:ring-bonfire/20" : ""}`}
              value={draft.endTime}
              onChange={(e) => patch({ endTime: e.target.value })}
            />
            {!validEndTime && (
              <p className="mt-1 text-xs text-bonfire flex items-center gap-1">
                <AlertCircle size={12} /> End time must be after start time.
              </p>
            )}
          </div>

          {/* Location */}
          <div>
            <label className="label">Location</label>
            <input
              type="text"
              className="input"
              placeholder="e.g. Clubhouse — Main Room"
              value={draft.location}
              onChange={(e) => patch({ location: e.target.value })}
            />
          </div>

          {/* Short summary */}
          <div>
            <label className="label">Summary</label>
            <input
              type="text"
              className="input"
              placeholder="One-liner shown on the events list"
              value={draft.summary}
              onChange={(e) => patch({ summary: e.target.value })}
              maxLength={140}
            />
            <p className="text-[11px] text-text-secondary mt-1">
              {draft.summary.length} / 140 characters
            </p>
          </div>

          {/* Details */}
          <div>
            <label className="label">Details</label>
            <textarea
              className="input min-h-[120px] resize-none"
              placeholder="Longer description shown on the event detail sheet."
              value={draft.details}
              onChange={(e) => patch({ details: e.target.value })}
            />
          </div>

          {/* Cover image */}
          <div>
            <label className="label">Cover image <span className="text-text-secondary font-normal">(optional)</span></label>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) pickImage(f);
                e.target.value = "";
              }}
            />
            {draft.coverImageUrl ? (
              <div className="relative rounded-xl overflow-hidden border border-border-primary">
                <img
                  src={draft.coverImageUrl}
                  alt=""
                  className="w-full h-40 object-cover"
                />
                <div className="absolute top-2 right-2 flex gap-1">
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="text-[11px] font-semibold bg-white/90 hover:bg-white text-text-primary px-2 py-1 rounded-lg border border-border-primary"
                  >
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={() => patch({ coverImageUrl: "" })}
                    className="text-[11px] font-semibold bg-white/90 hover:bg-white text-bonfire px-2 py-1 rounded-lg border border-border-primary"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="w-full rounded-xl border-2 border-dashed border-border-primary hover:border-cypress/40 hover:bg-cypress/5 transition-colors px-4 py-6 flex flex-col items-center gap-1.5"
              >
                <div className="w-9 h-9 rounded-xl bg-white border border-border-primary flex items-center justify-center">
                  <ImageIcon size={16} className="text-cypress" />
                </div>
                <p className="text-sm font-semibold text-text-primary">Add a cover image</p>
                <p className="text-[11px] text-text-secondary">Recommended 1200 × 600</p>
              </button>
            )}
          </div>

          {/* RSVP toggle */}
          <div className="rounded-xl border border-border-primary bg-gray-lightest/40 px-4 py-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-text-primary">Allow RSVPs</p>
              <p className="text-xs text-text-secondary mt-0.5">
                Residents can tap RSVP in the app so you know who&apos;s planning to come.
              </p>
            </div>
            <BonfireToggle
              checked={draft.allowRsvp}
              onChange={(v) => patch({ allowRsvp: v })}
              label="Allow RSVPs"
            />
          </div>

          {/* Notify residents (create only) */}
          {!isEditing && (
            <div className="rounded-xl border border-cypress/20 bg-cypress/5 px-4 py-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-text-primary">
                  Notify residents when published
                </p>
                <p className="text-xs text-text-secondary mt-0.5">
                  Sends a push notification when the event goes live.
                </p>
              </div>
              <BonfireToggle
                checked={notify}
                onChange={setNotify}
                label="Notify residents"
              />
            </div>
          )}

          {/* Delete (edit mode only) */}
          {isEditing && onDelete && (
            <div className="rounded-xl border border-bonfire/20 bg-bonfire/5 px-4 py-3">
              {confirmDelete ? (
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <p className="text-sm font-semibold text-text-primary">
                    Delete this event?
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="text-xs font-semibold text-text-secondary hover:text-text-primary px-2 py-1 rounded-lg hover:bg-white/80"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={onDelete}
                      className="text-xs font-semibold text-white bg-bonfire hover:bg-bonfire/90 px-3 py-1.5 rounded-lg inline-flex items-center gap-1"
                    >
                      <Trash2 size={12} /> Delete
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="text-sm font-semibold text-bonfire hover:text-bonfire/80 inline-flex items-center gap-1.5"
                >
                  <Trash2 size={14} /> Delete event
                </button>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-border-primary bg-bg-base flex items-center justify-end gap-2 flex-shrink-0">
          <button type="button" onClick={onClose} className="btn-ghost">
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onSave(draft, notify)}
            disabled={!canSave}
            className="btn-primary"
          >
            {isEditing ? (
              <>
                <CheckCircle2 size={14} /> Save changes
              </>
            ) : (
              <>
                <CalendarPlus size={14} /> Publish event
              </>
            )}
          </button>
        </div>
      </div>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*  EventCard                                                                 */
/* -------------------------------------------------------------------------- */

function EventCard({
  ev,
  onEdit,
  onDuplicate,
  onDelete,
  isPast,
}: {
  ev: CommunityEvent;
  onEdit: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  isPast: boolean;
}) {
  const cfg = KIND_CONFIG[ev.kind];
  const rel = formatRelativeDate(ev.date);
  return (
    <article className="card overflow-hidden">
      <div className="flex flex-col sm:flex-row">
        {/* Cover / date block */}
        <div className="sm:w-40 flex-shrink-0 relative">
          {ev.coverImageUrl ? (
            <div
              className="w-full h-32 sm:h-full bg-center bg-cover"
              style={{ backgroundImage: `url(${ev.coverImageUrl})` }}
              aria-hidden="true"
            />
          ) : (
            <div
              className={`w-full h-32 sm:h-full flex flex-col items-center justify-center ${cfg.iconBg}`}
            >
              <CalendarDays size={22} className={`${cfg.iconColor} mb-1.5`} />
              <p className={`text-xs font-bold ${cfg.iconColor} uppercase tracking-wide`}>
                {formatDayHeader(ev.date).split(",")[0]}
              </p>
              <p className="text-sm font-bold text-text-primary">
                {formatDayHeader(ev.date).split(",")[1]?.trim() ?? ""}
              </p>
            </div>
          )}
        </div>

        {/* Main content */}
        <div className="flex-1 p-4 min-w-0">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span
                  className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide border rounded-lg px-1.5 py-0.5 ${cfg.chipClass}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${cfg.dotClass}`} />
                  {cfg.label}
                </span>
                {rel && !isPast && (
                  <span className="text-[10px] font-bold uppercase tracking-wide text-cypress bg-cypress/10 border border-cypress/20 rounded-lg px-1.5 py-0.5">
                    {rel}
                  </span>
                )}
              </div>
              <h3 className="text-sm font-bold text-text-primary">{ev.title}</h3>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-text-secondary">
                <span className="inline-flex items-center gap-1">
                  <CalendarDays size={12} />
                  {formatDayHeader(ev.date)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock size={12} />
                  {formatTimeRange(ev.startTime, ev.endTime)}
                </span>
                {ev.location && (
                  <span className="inline-flex items-center gap-1 truncate">
                    <MapPin size={12} />
                    <span className="truncate">{ev.location}</span>
                  </span>
                )}
              </div>
              {ev.summary && (
                <p className="text-xs text-text-secondary mt-2 leading-relaxed line-clamp-2">
                  {ev.summary}
                </p>
              )}
            </div>
            {ev.allowRsvp && (
              <div className="text-right shrink-0">
                <div className="inline-flex items-center gap-1 text-xs font-semibold text-text-primary bg-gray-lightest border border-border-primary rounded-lg px-2 py-1">
                  <Users size={12} className="text-cypress" />
                  {ev.rsvpCount} {isPast ? "attended" : "going"}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1 mt-3 pt-3 border-t border-border-primary">
            <button
              type="button"
              onClick={onEdit}
              className="text-xs font-semibold text-cypress hover:text-cypress-dark inline-flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-cypress/5"
            >
              <Pencil size={12} /> Edit
            </button>
            <button
              type="button"
              onClick={onDuplicate}
              className="text-xs font-semibold text-text-secondary hover:text-text-primary inline-flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-gray-lightest"
            >
              <Copy size={12} /> Duplicate
            </button>
            <button
              type="button"
              onClick={onDelete}
              className="text-xs font-semibold text-text-secondary hover:text-bonfire inline-flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-bonfire/5 ml-auto"
            >
              <Trash2 size={12} /> Delete
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

type TabKey = "upcoming" | "past";

export default function EventsAdminPage() {
  const [events, setEvents] = useState<CommunityEvent[]>(seedEvents);
  const [tab, setTab] = useState<TabKey>("upcoming");
  const [search, setSearch] = useState("");
  const [kindFilter, setKindFilter] = useState<EventKind | "all">("all");
  const [panelOpen, setPanelOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const idRef = useRef(0);
  const newId = useCallback((prefix: string) => {
    idRef.current += 1;
    return `${prefix}-${Date.now()}-${idRef.current}`;
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const now = useMemo(() => new Date(), []);

  const editingEvent = useMemo(
    () => (editingId ? events.find((e) => e.id === editingId) ?? null : null),
    [editingId, events]
  );

  /* --------------------------- Derived -------------------------------- */

  const upcoming = useMemo(
    () =>
      [...events]
        .filter((e) => !isPastEvent(e, now))
        .sort((a, b) => {
          const da = parseDateTime(a.date, a.startTime).getTime();
          const db = parseDateTime(b.date, b.startTime).getTime();
          return da - db;
        }),
    [events, now]
  );

  const past = useMemo(
    () =>
      [...events]
        .filter((e) => isPastEvent(e, now))
        .sort((a, b) => {
          const da = parseDateTime(a.date, a.startTime).getTime();
          const db = parseDateTime(b.date, b.startTime).getTime();
          return db - da;
        }),
    [events, now]
  );

  const visible = useMemo(() => {
    const list = tab === "upcoming" ? upcoming : past;
    const q = search.trim().toLowerCase();
    return list.filter((ev) => {
      if (kindFilter !== "all" && ev.kind !== kindFilter) return false;
      if (!q) return true;
      return (
        ev.title.toLowerCase().includes(q) ||
        ev.location.toLowerCase().includes(q) ||
        ev.summary.toLowerCase().includes(q) ||
        KIND_CONFIG[ev.kind].label.toLowerCase().includes(q)
      );
    });
  }, [tab, upcoming, past, search, kindFilter]);

  const thisWeekCount = useMemo(
    () => upcoming.filter((e) => weekRangeContains(e)).length,
    [upcoming]
  );

  const rsvpCountTotal = useMemo(
    () => upcoming.reduce((sum, e) => sum + (e.allowRsvp ? e.rsvpCount : 0), 0),
    [upcoming]
  );

  /* --------------------------- Mutations ------------------------------ */

  const openNew = () => {
    setEditingId(null);
    setPanelOpen(true);
  };

  const openEdit = (id: string) => {
    setEditingId(id);
    setPanelOpen(true);
  };

  const closePanel = () => {
    setPanelOpen(false);
    setEditingId(null);
  };

  const saveEvent = useCallback(
    (draft: EventDraft, notify: boolean) => {
      if (editingId) {
        setEvents((prev) =>
          prev.map((e) =>
            e.id === editingId
              ? {
                  ...e,
                  title: draft.title.trim(),
                  kind: draft.kind,
                  date: draft.date,
                  startTime: draft.startTime,
                  endTime: draft.endTime || undefined,
                  location: draft.location.trim(),
                  summary: draft.summary.trim(),
                  details: draft.details.trim(),
                  coverImageUrl: draft.coverImageUrl || undefined,
                  allowRsvp: draft.allowRsvp,
                }
              : e
          )
        );
        setToast("Event updated.");
      } else {
        const ev: CommunityEvent = {
          id: newId("ev"),
          title: draft.title.trim(),
          kind: draft.kind,
          date: draft.date,
          startTime: draft.startTime,
          endTime: draft.endTime || undefined,
          location: draft.location.trim(),
          summary: draft.summary.trim(),
          details: draft.details.trim(),
          coverImageUrl: draft.coverImageUrl || undefined,
          allowRsvp: draft.allowRsvp,
          rsvpCount: 0,
        };
        setEvents((prev) => [ev, ...prev]);
        setToast(
          notify ? "Event published and residents notified." : "Event published."
        );
      }
      closePanel();
    },
    [editingId, newId]
  );

  const deleteEvent = useCallback(
    (id: string) => {
      setEvents((prev) => prev.filter((e) => e.id !== id));
      if (editingId === id) closePanel();
      setToast("Event deleted.");
    },
    [editingId]
  );

  const duplicateEvent = useCallback(
    (id: string) => {
      const src = events.find((e) => e.id === id);
      if (!src) return;
      const copy: CommunityEvent = {
        ...src,
        id: newId("ev"),
        title: `${src.title} (copy)`,
        rsvpCount: 0,
        date: daysFromNow(30),
      };
      setEvents((prev) => [copy, ...prev]);
      setToast("Event duplicated. Update the date and details.");
      setEditingId(copy.id);
      setPanelOpen(true);
    },
    [events, newId]
  );

  /* ------------------------------- Render ----------------------------- */

  const hasAnyEvents = events.length > 0;

  return (
    <div>
      <Topbar title="Events" />

      <main className="p-6">
        <div className="max-w-6xl mx-auto space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
            <div>
              <p className="text-sm text-text-secondary max-w-2xl">
                Post meetings, get-togethers, and parties so residents can see everything
                happening in the community. Events show up in the Events section of the
                resident app and are tappable for full details and RSVP.
              </p>
            </div>
            <button type="button" onClick={openNew} className="btn-primary !py-2">
              <Plus size={14} /> New event
            </button>
          </div>

          {/* Summary row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <StatCard icon={<CalendarDays size={16} />} tone="cypress" label="Upcoming"       value={upcoming.length} />
            <StatCard icon={<CalendarDays size={16} />} tone="bonfire" label="This week"      value={thisWeekCount} />
            <StatCard icon={<Users size={16} />}         tone="ocean"   label="Upcoming RSVPs" value={rsvpCountTotal} />
            <StatCard icon={<Clock size={16} />}         tone="neutral" label="Past events"    value={past.length} />
          </div>

          {/* Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex bg-gray-lightest rounded-xl p-0.5 gap-0.5 shrink-0">
              {(
                [
                  { id: "upcoming" as const, label: "Upcoming", count: upcoming.length },
                  { id: "past" as const, label: "Past", count: past.length },
                ]
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`px-3 py-1.5 rounded-[10px] text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                    tab === t.id
                      ? "bg-white shadow-card text-text-primary"
                      : "text-text-secondary hover:text-text-primary"
                  }`}
                >
                  {t.label}
                  {t.count > 0 && (
                    <span className="text-[10px] font-bold rounded-lg px-1.5 py-0.5 bg-gray-light text-text-secondary">
                      {t.count}
                    </span>
                  )}
                </button>
              ))}
            </div>

            <div className="relative flex-1">
              <Search
                size={13}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search events…"
                className="input pl-9 py-2 text-sm w-full"
              />
            </div>

            <select
              value={kindFilter}
              onChange={(e) => setKindFilter(e.target.value as EventKind | "all")}
              className="input py-2 text-sm sm:w-44"
              aria-label="Filter by category"
            >
              <option value="all">All categories</option>
              {KIND_ORDER.map((k) => (
                <option key={k} value={k}>
                  {KIND_CONFIG[k].label}
                </option>
              ))}
            </select>
          </div>

          {/* List */}
          {visible.length === 0 ? (
            <div className="card px-6 py-10 flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-xl bg-cypress/10 flex items-center justify-center mb-3">
                <BonfireIcon id="events" size={22} className="text-cypress" />
              </div>
              <p className="text-sm font-bold text-text-primary">
                {!hasAnyEvents
                  ? "No events yet"
                  : search || kindFilter !== "all"
                    ? "No events match your filters"
                    : tab === "upcoming"
                      ? "No upcoming events"
                      : "No past events"}
              </p>
              <p className="text-xs text-text-secondary mt-1 max-w-sm">
                {!hasAnyEvents
                  ? "Post your first event so residents can see what's coming up."
                  : search || kindFilter !== "all"
                    ? "Try clearing the search or switching categories."
                    : tab === "upcoming"
                      ? "Post a meeting, social, or announcement to get started."
                      : "Past events will appear here after they happen."}
              </p>
              {!hasAnyEvents && (
                <button
                  type="button"
                  onClick={openNew}
                  className="btn-primary !py-2 mt-4"
                >
                  <Plus size={14} /> New event
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {visible.map((ev) => (
                <EventCard
                  key={ev.id}
                  ev={ev}
                  isPast={tab === "past"}
                  onEdit={() => openEdit(ev.id)}
                  onDuplicate={() => duplicateEvent(ev.id)}
                  onDelete={() => deleteEvent(ev.id)}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Panel */}
      {panelOpen && (
        <EventPanel
          event={editingEvent}
          isEditing={Boolean(editingEvent)}
          onClose={closePanel}
          onSave={saveEvent}
          onDelete={editingEvent ? () => deleteEvent(editingEvent.id) : undefined}
        />
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-text-primary text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-card flex items-center gap-2 animate-slide-in">
          <CheckCircle2 size={14} />
          {toast}
        </div>
      )}
    </div>
  );
}
