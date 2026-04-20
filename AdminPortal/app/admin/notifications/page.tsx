"use client";

import { useState, useMemo } from "react";
import { Topbar } from "@/components/dashboard/Topbar";
import { StatCard } from "@/components/dashboard/StatCard";
import {
  MOCK_COMMUNITY,
  MOCK_COMMUNITY_RESIDENCES,
  MOCK_RESIDENTS,
  MOCK_RESIDENT_TO_HOME_ID,
  countResidencesWithUnpaidBalance,
} from "@/lib/mock-data";
import {
  Plus, X, Check, Search, ChevronDown, ChevronUp,
  Bell, Megaphone, Cloud, Wrench, Car, Heart,
  TreePine, Snowflake, Building2, Home, AlertOctagon,
  Trash2, Droplets, Zap, Receipt, MapPin, CalendarDays,
  Clock, Send, Users, Filter, MoreHorizontal, CheckCircle2
} from "lucide-react";
import { BonfireIcon } from "@/components/ui/BonfireIcon";

// ─── Icon palette (mirrors the Figma icon set) ────────────────────────────────
const NOTIFICATION_ICONS = [
  { id: "megaphone",    label: "Announcement", el: <Megaphone   size={18} /> },
  { id: "bell",        label: "General",      el: <Bell        size={18} /> },
  { id: "alert",       label: "Alert",        el: <AlertOctagon size={18} /> },
  { id: "dues",        label: "Dues",         el: <Receipt      size={18} /> },
  { id: "trash",       label: "Trash",        el: <Trash2       size={18} /> },
  { id: "maintenance", label: "Maintenance",  el: <Wrench       size={18} /> },
  { id: "weather",     label: "Weather",      el: <Cloud        size={18} /> },
  { id: "pool",        label: "Pool",         el: <BonfireIcon id="amenities" size={18} /> },
  { id: "car",         label: "Parking",      el: <Car          size={18} /> },
  { id: "support",     label: "Support",      el: <Heart        size={18} /> },
  { id: "landscape",   label: "Landscaping",  el: <TreePine     size={18} /> },
  { id: "snow",        label: "Snow",         el: <Snowflake    size={18} /> },
  { id: "building",    label: "Building",     el: <Building2    size={18} /> },
  { id: "home",        label: "Home",         el: <Home         size={18} /> },
  { id: "water",       label: "Water",        el: <Droplets     size={18} /> },
  { id: "electricity", label: "Electric",     el: <Zap          size={18} /> },
  { id: "road",        label: "Road",         el: <MapPin       size={18} /> },
  { id: "events",      label: "Event",        el: <BonfireIcon id="events" size={18} /> },
] as const;

// ─── Color palette ────────────────────────────────────────────────────────────
const NOTIFICATION_COLORS = [
  { id: "cypress",  label: "Cypress",  bg: "bg-cypress",        hex: "#027471" },
  { id: "indigo",   label: "Indigo",   bg: "bg-indigo-stroke",  hex: "#6154f2" },
  { id: "bonfire",  label: "Bonfire",  bg: "bg-bonfire",        hex: "#ff5f45" },
  { id: "ocean",    label: "Ocean",    bg: "bg-ocean",          hex: "#5192ed" },
  { id: "amber",    label: "Amber",    bg: "bg-amber-500",      hex: "#f59e0b" },
  { id: "slate",    label: "Slate",    bg: "bg-slate-500",      hex: "#64748b" },
  { id: "teal",     label: "Teal",     bg: "bg-teal-500",       hex: "#14b8a6" },
  { id: "purple",   label: "Purple",   bg: "bg-purple-500",     hex: "#a855f7" },
] as const;

type NotificationIconId = typeof NOTIFICATION_ICONS[number]["id"];
type NotificationColorId = typeof NOTIFICATION_COLORS[number]["id"];

// ─── Recipient filter presets (matching Figma) ────────────────────────────────
const RECIPIENT_PRESETS = [
  { id: "all",          label: "All residences" },
  { id: "unpaid",       label: "Residences with unpaid balance" },
  { id: "violations",   label: "Residences with violations (sample)" },
  { id: "custom",       label: "Custom selection" },
];

// ─── Mock sent/scheduled notifications ───────────────────────────────────────
interface MockNotification {
  id: string;
  title: string;
  description: string;
  iconId: NotificationIconId;
  colorId: NotificationColorId;
  sentAt?: string;
  scheduledFor?: string;
  status: "sent" | "scheduled" | "draft";
  recipientCount: number;
  recipientPreset: string;
}

const INITIAL_NOTIFICATIONS: MockNotification[] = [
  { id: "n1", title: "Trash Day has moved", description: "The trash company will pick up on Friday morning instead of Thursday this week.", iconId: "trash", colorId: "slate", sentAt: "Apr 10, 2026 · 9:00 AM", status: "sent", recipientCount: MOCK_COMMUNITY.unitCount, recipientPreset: "all" },
  { id: "n2", title: "Dues Payment is late by 2 weeks", description: "A friendly reminder that your HOA dues payment was due March 1. Please log in to pay your balance.", iconId: "dues", colorId: "bonfire", sentAt: "Apr 2, 2026 · 11:00 AM", status: "sent", recipientCount: countResidencesWithUnpaidBalance(), recipientPreset: "unpaid" },
  { id: "n3", title: "Pool opens this weekend!", description: "The Resort Pool will officially open for the season on Saturday, May 1 from 10 AM – 8 PM. See you there!", iconId: "pool", colorId: "ocean", sentAt: "Apr 28, 2026 · 8:00 AM", status: "sent", recipientCount: MOCK_COMMUNITY.unitCount, recipientPreset: "all" },
  { id: "n4", title: "Board Meeting — April 22", description: "Your HOA board meeting is scheduled for April 22 at 7 PM in the Clubhouse. All households are welcome.", iconId: "megaphone", colorId: "cypress", scheduledFor: "Apr 19, 2026 · 9:00 AM", status: "scheduled", recipientCount: MOCK_COMMUNITY.unitCount, recipientPreset: "all" },
  { id: "n5", title: "Lawn maintenance reminder", description: "A reminder that grass must be kept under 6 inches per community rules. Inspections will begin May 15.", iconId: "landscape", colorId: "teal", scheduledFor: "May 10, 2026 · 7:00 AM", status: "scheduled", recipientCount: 3, recipientPreset: "violations" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function getIconEl(id: NotificationIconId, size = 18) {
  const found = NOTIFICATION_ICONS.find((i) => i.id === id);
  if (!found) return <Bell size={size} />;
  if (id === "pool") return <BonfireIcon id="amenities" size={size} />;
  if (id === "events") return <BonfireIcon id="events" size={size} />;
  return found.el;
}

function getColorHex(id: NotificationColorId) {
  return NOTIFICATION_COLORS.find((c) => c.id === id)?.hex ?? "#027471";
}

// ─── Phone Preview ────────────────────────────────────────────────────────────
function NotificationPreview({
  title, description, iconId, colorId,
}: { title: string; description: string; iconId: NotificationIconId; colorId: NotificationColorId }) {
  const hex = getColorHex(colorId);
  return (
    <div className="rounded-2xl border border-border-primary bg-white shadow-card overflow-hidden">
      <div className="bg-gray-lightest px-4 py-2 flex items-center gap-2 border-b border-border-primary">
        <div className="flex gap-1">
          <div className="w-2 h-2 rounded-full bg-bonfire/60" />
          <div className="w-2 h-2 rounded-full bg-amber-400/60" />
          <div className="w-2 h-2 rounded-full bg-cypress/60" />
        </div>
        <p className="text-[10px] text-text-secondary font-medium mx-auto">Bonfire · notification preview</p>
      </div>
      <div className="px-4 py-3 flex items-start gap-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-white"
          style={{ backgroundColor: hex }}
        >
          {getIconEl(iconId, 18)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2">
            <p className="text-sm font-bold text-text-primary leading-tight truncate">
              {title || "Notification title"}
            </p>
            <p className="text-[10px] text-text-secondary flex-shrink-0">Just now</p>
          </div>
          <p className="text-xs text-text-secondary leading-snug mt-0.5 line-clamp-2">
            {description || "Notification description will appear here."}
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Notification list card ───────────────────────────────────────────────────
function NotificationCard({ n }: { n: MockNotification }) {
  const hex = getColorHex(n.colorId);
  return (
    <div className="card flex items-start gap-4 px-5 py-4 hover:shadow-card-hover transition-shadow">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-white" style={{ backgroundColor: hex }}>
        {getIconEl(n.iconId, 17)}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-text-primary">{n.title}</p>
            <p className="text-xs text-text-secondary mt-0.5 line-clamp-1">{n.description}</p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {n.status === "scheduled" ? (
              <span className="flex items-center gap-1 text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-lg">
                <Clock size={9} /> Scheduled
              </span>
            ) : (
              <span className="flex items-center gap-1 text-[10px] font-bold bg-cypress/5 text-cypress border border-cypress/20 px-2 py-0.5 rounded-lg">
                <CheckCircle2 size={9} /> Sent
              </span>
            )}
            <button className="w-7 h-7 rounded-lg hover:bg-gray-lightest flex items-center justify-center text-text-secondary">
              <MoreHorizontal size={14} />
            </button>
          </div>
        </div>
        <div className="flex items-center gap-4 mt-2">
          <span className="flex items-center gap-1 text-[10px] text-text-secondary">
            <Users size={10} />
            {n.recipientCount.toLocaleString()} residence{n.recipientCount !== 1 ? "s" : ""}
          </span>
          <span className="flex items-center gap-1 text-[10px] text-text-secondary">
            {n.status === "scheduled" ? <CalendarDays size={10} /> : <Send size={10} />}
            {n.status === "scheduled" ? `Scheduled for ${n.scheduledFor}` : n.sentAt}
          </span>
        </div>
      </div>
    </div>
  );
}

// ─── Create Notification Panel ────────────────────────────────────────────────
function CreatePanel({
  onClose,
  onSend,
}: {
  onClose: () => void;
  onSend: (n: MockNotification) => void;
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [iconId, setIconId] = useState<NotificationIconId>("megaphone");
  const [colorId, setColorId] = useState<NotificationColorId>("cypress");
  const [sendMode, setSendMode] = useState<"now" | "scheduled">("now");
  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleTime, setScheduleTime] = useState("09:00");
  const [recipientPreset, setRecipientPreset] = useState("all");
  const [residenceSearch, setResidenceSearch] = useState("");
  const [selectedResidences, setSelectedResidences] = useState<Set<string>>(
    new Set(MOCK_COMMUNITY_RESIDENCES.map((h) => h.id))
  );
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [showFilterMenu, setShowFilterMenu] = useState(false);

  const TITLE_MAX = 50;
  const DESC_MAX = 120;

  const filteredResidences = useMemo(() => {
    const q = residenceSearch.toLowerCase();
    return MOCK_COMMUNITY_RESIDENCES.filter((h) =>
      !q
      || h.address.toLowerCase().includes(q)
      || h.primaryContactName.toLowerCase().includes(q)
      || h.unit.toLowerCase().includes(q)
    );
  }, [residenceSearch]);

  const allFilteredSelected = filteredResidences.every((h) => selectedResidences.has(h.id));

  function toggleResidence(id: string) {
    setSelectedResidences((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function applyPreset(preset: string) {
    setRecipientPreset(preset);
    setShowFilterMenu(false);
    if (preset === "all") {
      setSelectedResidences(new Set(MOCK_COMMUNITY_RESIDENCES.map((h) => h.id)));
    } else if (preset === "unpaid") {
      const ids = MOCK_COMMUNITY_RESIDENCES.filter((home) =>
        home.memberIds.some((rid) => {
          const r = MOCK_RESIDENTS.find((x) => x.id === rid);
          return r && r.balance !== "$0.00";
        })
      ).map((h) => h.id);
      setSelectedResidences(new Set(ids));
    } else if (preset === "violations") {
      const sample = [0, 2, 6].map((i) => MOCK_RESIDENTS[i]?.id).filter(Boolean) as string[];
      const homes = new Set(sample.map((rid) => MOCK_RESIDENT_TO_HOME_ID[rid]).filter(Boolean));
      setSelectedResidences(homes);
    }
  }

  function toggleAll() {
    if (allFilteredSelected) {
      setSelectedResidences((prev) => {
        const next = new Set(prev);
        filteredResidences.forEach((h) => next.delete(h.id));
        return next;
      });
    } else {
      setSelectedResidences((prev) => {
        const next = new Set(prev);
        filteredResidences.forEach((h) => next.add(h.id));
        return next;
      });
    }
  }

  const canSend = title.trim().length > 0 && description.trim().length > 0 && selectedResidences.size > 0;

  function handleSend() {
    const presetLabel = RECIPIENT_PRESETS.find((p) => p.id === recipientPreset)?.label ?? "Custom";
    onSend({
      id: `n${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      iconId, colorId,
      status: sendMode === "now" ? "sent" : "scheduled",
      sentAt: sendMode === "now" ? "Just now" : undefined,
      scheduledFor: sendMode === "scheduled" ? `${scheduleDate} · ${scheduleTime}` : undefined,
      recipientCount: selectedResidences.size,
      recipientPreset: presetLabel,
    });
    onClose();
  }

  const currentIcon = NOTIFICATION_ICONS.find((i) => i.id === iconId);
  const currentColor = NOTIFICATION_COLORS.find((c) => c.id === colorId);
  const hex = getColorHex(colorId);

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]" onClick={onClose} />
      <div
        className="fixed right-0 top-0 z-50 h-full w-full max-w-xl bg-white shadow-modal flex flex-col animate-slide-in"
        role="dialog" aria-modal="true"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border-primary flex-shrink-0">
          <p className="text-sm font-bold text-text-primary">New Notification</p>
          <button type="button" onClick={onClose} className="w-7 h-7 rounded-lg hover:bg-gray-lightest flex items-center justify-center text-text-secondary">
            <X size={15} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">

          {/* ── Preview ── */}
          <div className="px-5 pt-5 pb-4 border-b border-border-primary">
            <p className="text-xs font-bold text-text-secondary uppercase tracking-wide mb-3">Preview</p>
            <NotificationPreview title={title} description={description} iconId={iconId} colorId={colorId} />
            <p className="text-[10px] text-text-secondary mt-2 leading-relaxed">
              Sent as a mobile push notification and pinned to the top of each household&apos;s newsfeed.
            </p>
          </div>

          {/* ── Notification Details ── */}
          <div className="px-5 py-5 border-b border-border-primary space-y-4">
            <p className="text-xs font-bold text-text-secondary uppercase tracking-wide">Notification details</p>

            {/* Title */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="label mb-0">Title <span className="text-bonfire">*</span></label>
                <span className={`text-[10px] font-semibold ${title.length > TITLE_MAX - 10 ? "text-bonfire" : "text-text-secondary"}`}>
                  {TITLE_MAX - title.length} characters left
                </span>
              </div>
              <input
                className="input"
                placeholder="e.g. Trash Day has moved"
                maxLength={TITLE_MAX}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            {/* Description */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="label mb-0">Description <span className="text-bonfire">*</span></label>
                <span className={`text-[10px] font-semibold ${description.length > DESC_MAX - 20 ? "text-bonfire" : "text-text-secondary"}`}>
                  {DESC_MAX - description.length} characters left
                </span>
              </div>
              <textarea
                className="input resize-none min-h-[80px]"
                placeholder="The message households will see in the notification"
                maxLength={DESC_MAX}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            {/* Icon + Color */}
            <div>
              <label className="label">Icon &amp; color</label>
              <div className="flex items-center gap-3">
                {/* Icon selector */}
                <div className="relative flex-1">
                  <button
                    type="button"
                    onClick={() => setShowIconPicker(!showIconPicker)}
                    className="w-full flex items-center gap-2.5 rounded-xl border border-border-primary bg-white px-3 py-2.5 hover:border-cypress/40 transition-colors text-left"
                  >
                    <span className="w-6 h-6 rounded-lg flex items-center justify-center text-text-primary" style={{ backgroundColor: hex + "22" }}>
                      {getIconEl(iconId, 14)}
                    </span>
                    <span className="flex-1 text-sm text-text-primary">{currentIcon?.label}</span>
                    {showIconPicker ? <ChevronUp size={14} className="text-text-secondary" /> : <ChevronDown size={14} className="text-text-secondary" />}
                  </button>

                  {showIconPicker && (
                    <div className="absolute top-full left-0 right-0 z-10 mt-1 rounded-2xl border border-border-primary bg-white shadow-modal p-3">
                      <div className="grid grid-cols-6 gap-1.5">
                        {NOTIFICATION_ICONS.map((ic) => (
                          <button
                            key={ic.id}
                            type="button"
                            onClick={() => { setIconId(ic.id); setShowIconPicker(false); }}
                            title={ic.label}
                            className={`flex flex-col items-center gap-1 rounded-xl p-2 transition-colors ${
                              iconId === ic.id ? "bg-cypress/10 text-cypress" : "hover:bg-gray-lightest text-text-secondary"
                            }`}
                          >
                            {ic.id === "pool" ? <BonfireIcon id="amenities" size={16} /> : ic.id === "events" ? <BonfireIcon id="events" size={16} /> : ic.el}
                            <span className="text-[9px] leading-tight text-center">{ic.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Color selector */}
                <div className="flex items-center gap-1.5">
                  {NOTIFICATION_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      title={c.label}
                      onClick={() => setColorId(c.id)}
                      className={`w-7 h-7 rounded-full transition-all ${c.bg} ${
                        colorId === c.id ? "ring-2 ring-offset-2 ring-text-primary scale-110" : "hover:scale-105 opacity-80 hover:opacity-100"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ── Schedule ── */}
          <div className="px-5 py-5 border-b border-border-primary space-y-4">
            <p className="text-xs font-bold text-text-secondary uppercase tracking-wide">Send timing</p>

            <div className="space-y-3">
              {/* Send now */}
              <label className="flex items-center gap-3 cursor-pointer">
                <div
                  onClick={() => setSendMode("now")}
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                    sendMode === "now" ? "border-cypress" : "border-gray-medium"
                  }`}
                >
                  {sendMode === "now" && <div className="w-2.5 h-2.5 rounded-full bg-cypress" />}
                </div>
                <span className="text-sm font-semibold text-text-primary">Send now</span>
              </label>

              {/* Schedule */}
              <label className="flex items-start gap-3 cursor-pointer">
                <div
                  onClick={() => setSendMode("scheduled")}
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${
                    sendMode === "scheduled" ? "border-cypress" : "border-gray-medium"
                  }`}
                >
                  {sendMode === "scheduled" && <div className="w-2.5 h-2.5 rounded-full bg-cypress" />}
                </div>
                <div className="flex-1">
                  <span className="text-sm font-semibold text-text-primary">Schedule for later</span>
                  {sendMode === "scheduled" && (
                    <div className="flex items-center gap-2 mt-2">
                      <div className="relative flex-1">
                        <CalendarDays size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
                        <input
                          type="date"
                          className="input pl-8 py-2 text-sm"
                          value={scheduleDate}
                          onChange={(e) => setScheduleDate(e.target.value)}
                        />
                      </div>
                      <div className="relative w-32">
                        <Clock size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
                        <input
                          type="time"
                          className="input pl-8 py-2 text-sm"
                          value={scheduleTime}
                          onChange={(e) => setScheduleTime(e.target.value)}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </label>
            </div>
          </div>

          {/* ── Recipients ── */}
          <div className="px-5 py-5 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-text-secondary uppercase tracking-wide">Recipients</p>
              <span className="text-xs font-semibold text-cypress">{selectedResidences.size} selected</span>
            </div>

            {/* Filter + search */}
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
                <input
                  className="input pl-9 py-2 text-sm"
                  placeholder="Search residences…"
                  value={residenceSearch}
                  onChange={(e) => setResidenceSearch(e.target.value)}
                />
              </div>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowFilterMenu(!showFilterMenu)}
                  className="flex items-center gap-1.5 btn-secondary text-xs py-2"
                >
                  <Filter size={13} /> Filter
                  <ChevronDown size={11} />
                </button>
                {showFilterMenu && (
                  <div className="absolute right-0 top-full mt-1 z-20 w-64 rounded-2xl border border-border-primary bg-white shadow-modal p-3 space-y-1">
                    <p className="text-[10px] font-bold text-text-secondary uppercase tracking-wide px-2 pb-1">Quick select</p>
                    {RECIPIENT_PRESETS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => applyPreset(p.id)}
                        className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-left transition-colors hover:bg-gray-lightest ${
                          recipientPreset === p.id ? "bg-cypress/5 text-cypress font-semibold" : "text-text-primary"
                        }`}
                      >
                        {recipientPreset === p.id && <Check size={12} className="text-cypress flex-shrink-0" />}
                        {p.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Current filter badge */}
            {recipientPreset !== "custom" && (
              <div className="flex items-center gap-2 rounded-xl bg-cypress/5 border border-cypress/20 px-3 py-2">
                <Users size={13} className="text-cypress flex-shrink-0" />
                <p className="text-xs font-semibold text-cypress flex-1">
                  {RECIPIENT_PRESETS.find((p) => p.id === recipientPreset)?.label}
                </p>
                <button type="button" onClick={() => { setRecipientPreset("custom"); }} className="text-cypress hover:text-cypress/70">
                  <X size={12} />
                </button>
              </div>
            )}

            {/* Residence table */}
            <div className="rounded-2xl border border-border-primary overflow-hidden">
              {/* Header */}
              <div className="flex items-center gap-3 px-3 py-2.5 bg-bg-base border-b border-border-primary">
                <button
                  type="button"
                  onClick={toggleAll}
                  className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                    allFilteredSelected && filteredResidences.length > 0 ? "bg-cypress border-cypress" : "border-gray-light hover:border-cypress"
                  }`}
                >
                  {allFilteredSelected && filteredResidences.length > 0 && <Check size={9} className="text-white" />}
                </button>
                <span className="text-xs font-bold text-text-secondary uppercase tracking-wide">Residence</span>
              </div>

              {/* Rows */}
              <div className="max-h-52 overflow-y-auto divide-y divide-border-primary">
                {filteredResidences.map((h, idx) => {
                  const checked = selectedResidences.has(h.id);
                  const colors = ["bg-cypress/15 text-cypress", "bg-ocean/15 text-ocean", "bg-indigo-stroke/15 text-indigo-stroke", "bg-amber-100 text-amber-700", "bg-bonfire/10 text-bonfire"];
                  const avatarColor = colors[idx % colors.length];
                  return (
                    <div
                      key={h.id}
                      className={`flex items-center gap-3 px-3 py-2.5 cursor-pointer transition-colors ${checked ? "bg-cypress/[0.03]" : "hover:bg-gray-lightest/50"}`}
                      onClick={() => toggleResidence(h.id)}
                    >
                      <div
                        className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${checked ? "bg-cypress border-cypress" : "border-gray-light"}`}
                      >
                        {checked && <Check size={9} className="text-white" />}
                      </div>
                      <div className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0 ${avatarColor}`}>
                        <Home size={14} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-text-primary truncate">{h.address}</p>
                        <p className="text-xs text-text-secondary truncate">
                          Primary: {h.primaryContactName}
                          {h.memberIds.length > 1 ? ` · ${h.memberIds.length} accounts` : ""}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-t border-border-primary bg-white flex-shrink-0">
          <p className="text-xs text-text-secondary">
            {selectedResidences.size} residence{selectedResidences.size !== 1 ? "s" : ""}
            {sendMode === "scheduled" && scheduleDate ? ` · ${scheduleDate} at ${scheduleTime}` : sendMode === "now" ? " · Sends immediately" : ""}
          </p>
          <div className="flex items-center gap-3">
            <button type="button" onClick={onClose} className="btn-secondary text-sm">Cancel</button>
            <button
              type="button"
              onClick={handleSend}
              disabled={!canSend}
              className="btn-primary text-sm px-5 gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {sendMode === "now" ? <Send size={14} /> : <CalendarDays size={14} />}
              {sendMode === "now" ? "Send now" : "Schedule"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<MockNotification[]>(INITIAL_NOTIFICATIONS);
  const [activeTab, setActiveTab] = useState<"scheduled" | "sent">("scheduled");
  const [showCreate, setShowCreate] = useState(false);

  const scheduled = notifications.filter((n) => n.status === "scheduled");
  const sent = notifications.filter((n) => n.status === "sent");

  function handleSend(n: MockNotification) {
    setNotifications((prev) => [n, ...prev]);
    if (n.status === "scheduled") setActiveTab("scheduled");
    else setActiveTab("sent");
  }

  return (
    <div>
      <Topbar title="Notifications" />

      <main className="p-6 space-y-5 max-w-6xl">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          <StatCard icon={<Send size={16} />}         tone="cypress" label="Total sent"           value={sent.length} />
          <StatCard icon={<Clock size={16} />}        tone="amber"   label="Scheduled"            value={scheduled.length} alert={scheduled.length > 0} />
          <StatCard icon={<Home size={16} />}         tone="neutral" label="Community residences" value={MOCK_COMMUNITY.unitCount} />
        </div>

        {/* Tabs */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-1 border-b border-border-primary">
            {(["scheduled", "sent"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setActiveTab(t)}
                className={`relative px-4 py-2.5 text-sm font-semibold capitalize transition-colors ${
                  activeTab === t ? "text-text-primary" : "text-text-secondary hover:text-text-primary"
                }`}
              >
                {t === "scheduled" ? "Scheduled" : "Sent"}
                {t === "scheduled" && scheduled.length > 0 && (
                  <span className="ml-1.5 text-[10px] font-bold bg-amber-100 text-amber-700 rounded-lg px-1.5 py-0.5">{scheduled.length}</span>
                )}
                {activeTab === t && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-cypress rounded-full" />}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-1.5 btn-primary text-sm py-2"
          >
            <Plus size={14} /> New Notification
          </button>
        </div>

        {/* List */}
        <div className="space-y-3">
          {activeTab === "scheduled" && (
            scheduled.length === 0 ? (
              <div className="card py-16 text-center">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center mx-auto mb-3">
                  <CalendarDays size={22} className="text-amber-500" />
                </div>
                <p className="text-sm font-semibold text-text-primary">No scheduled notifications</p>
                <p className="text-xs text-text-secondary mt-1">Create a notification and schedule it for a future date.</p>
                <button type="button" onClick={() => setShowCreate(true)} className="btn-primary text-sm mt-4 mx-auto gap-1.5">
                  <Plus size={14} /> New Notification
                </button>
              </div>
            ) : (
              scheduled.map((n) => <NotificationCard key={n.id} n={n} />)
            )
          )}
          {activeTab === "sent" && (
            sent.length === 0 ? (
              <div className="card py-16 text-center">
                <div className="w-12 h-12 rounded-2xl bg-cypress/10 flex items-center justify-center mx-auto mb-3">
                  <Send size={22} className="text-cypress" />
                </div>
                <p className="text-sm font-semibold text-text-primary">No notifications sent yet</p>
                <p className="text-xs text-text-secondary mt-1">Send your first notification to your community.</p>
                <button type="button" onClick={() => setShowCreate(true)} className="btn-primary text-sm mt-4 mx-auto gap-1.5">
                  <Plus size={14} /> Send a Notification
                </button>
              </div>
            ) : (
              sent.map((n) => <NotificationCard key={n.id} n={n} />)
            )
          )}
        </div>
      </main>

      {showCreate && (
        <CreatePanel onClose={() => setShowCreate(false)} onSend={handleSend} />
      )}
    </div>
  );
}
