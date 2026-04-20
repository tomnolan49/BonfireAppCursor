"use client";

import React, { useState, useRef } from "react";
import { Topbar } from "@/components/dashboard/Topbar";
import { StatCard } from "@/components/dashboard/StatCard";
import { BonfireIcon } from "@/components/ui/BonfireIcon";
import { BonfireToggle } from "@/components/ui/BonfireToggle";
import {
  Plus, X, Search, MoreHorizontal, Pencil, Trash2,
  AlertTriangle, CheckCircle2, DollarSign, Clock,
  ShieldAlert, EyeOff, MessageSquare,
  ChevronRight, CreditCard, StickyNote, CalendarClock,
  Send, Camera, ChevronLeft,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type ViolationStatus = "open" | "warned" | "fined" | "resolved";
type PendingAction   = "warn" | "fine" | "resolve" | null;

interface ViolationType {
  id: string;
  name: string;
  description: string;
  warningCount: number;       // 0 = fine immediately, 1–3 = warnings first
  feeAmount: number;
  active: boolean;
  autoEscalateDays: number;   // 0 = off; 7/14/30 = days until next warning auto-sends
}

interface ViolationNote {
  date: string;
  text: string;
  by: string;
  action?: "warning" | "fine" | "resolved" | "note";
}

interface ViolationRecord {
  id: string;
  typeId: string;
  typeName: string;
  /** Cited property (dues / household unit). */
  address: string;
  /** When the report is not anonymous, optional linked app user (e.g. tenant on a sub-lease). */
  linkedContactName?: string;
  description: string;
  adminDetails?: string;      // optional admin-entered context
  /** Photos submitted with the report to confirm the violation. */
  photos?: string[];
  submittedDate: string;
  anonymous: boolean;
  status: ViolationStatus;
  warningsIssued: number;
  warningsAllowed: number;
  fineAmount?: number;
  finePaid?: boolean;
  resolvedDate?: string;
  autoEscalateAt?: string;    // human-readable date when next warning auto-fires
  lastActionBy?: string;      // which admin last acted on this record
  lastActionAt?: string;
  notes: ViolationNote[];
}

// ─── Mock data ────────────────────────────────────────────────────────────────

const INITIAL_TYPES: ViolationType[] = [
  { id: "vt1", name: "Lawn & Landscaping",     description: "Grass must not exceed 6 inches in height. Weeds and dead growth must be removed.", warningCount: 2, feeAmount: 50,  active: true,  autoEscalateDays: 14 },
  { id: "vt2", name: "Trash & Recycling",      description: "Bins must be stored out of sight by 8 PM on collection day.",                       warningCount: 1, feeAmount: 25,  active: true,  autoEscalateDays: 7  },
  { id: "vt3", name: "Parking",                description: "No vehicles parked on grass, sidewalks, or unpaved surfaces.",                       warningCount: 1, feeAmount: 75,  active: true,  autoEscalateDays: 7  },
  { id: "vt4", name: "Exterior Modifications", description: "All exterior modifications require ARC approval prior to start.",                     warningCount: 0, feeAmount: 150, active: true,  autoEscalateDays: 0  },
  { id: "vt5", name: "Noise",                  description: "Quiet hours 10 PM – 7 AM weekdays, 11 PM – 8 AM weekends.",                          warningCount: 2, feeAmount: 100, active: true,  autoEscalateDays: 0  },
  { id: "vt6", name: "Pets",                   description: "Pets must be on a leash in all common areas at all times.",                           warningCount: 1, feeAmount: 50,  active: true,  autoEscalateDays: 14 },
  { id: "vt7", name: "Pool Rules",             description: "No glass containers in pool area; guests must be accompanied by a resident.",         warningCount: 0, feeAmount: 100, active: true,  autoEscalateDays: 0  },
  { id: "vt8", name: "Holiday Decorations",    description: "Seasonal decorations must be removed within 30 days after the holiday.",             warningCount: 2, feeAmount: 25,  active: false, autoEscalateDays: 30 },
];

// Photo URL helper — uses deterministic seeded placeholder photos so mock
// violation reports always render with representative "submitted evidence".
// Real reports will store the household-uploaded photo URLs here.
const photo = (seed: string) =>
  `https://picsum.photos/seed/bf-violation-${seed}/800/600`;

const INITIAL_RECORDS: ViolationRecord[] = [
  {
    id: "r1", typeId: "vt1", typeName: "Lawn & Landscaping",
    address: "1622 Millbrook Way", anonymous: true,
    description: "Grass significantly exceeding the 6-inch limit. Third report for this property.",
    adminDetails: "Measured approx. 10–12 inches on the front lawn. Photos on file.",
    photos: [photo("r1-a"), photo("r1-b"), photo("r1-c")],
    submittedDate: "Apr 12, 2026", status: "fined",
    warningsIssued: 2, warningsAllowed: 2, fineAmount: 50, finePaid: false,
    lastActionBy: "Sarah M.", lastActionAt: "Apr 12, 2026",
    notes: [
      { date: "Mar 15, 2026", text: "Warning 1 issued via app notification.", by: "Sarah M.", action: "warning" },
      { date: "Apr 1, 2026",  text: "Warning 2 issued. Resident acknowledged but has not remedied.", by: "Sarah M.", action: "warning" },
      { date: "Apr 12, 2026", text: "$50 fine issued. Payment due within 30 days.", by: "Sarah M.", action: "fine" },
    ],
  },
  {
    id: "r2", typeId: "vt2", typeName: "Trash & Recycling",
    address: "1205 Bonfire Trail", anonymous: true,
    description: "Recycling and trash bins left at curb two days after collection.",
    photos: [photo("r2-a"), photo("r2-b")],
    submittedDate: "Apr 11, 2026", status: "open",
    warningsIssued: 0, warningsAllowed: 1,
    notes: [],
  },
  {
    id: "r3", typeId: "vt3", typeName: "Parking",
    address: "2321 Cotswold Valley Rd", anonymous: false, linkedContactName: "Thomas Garcia",
    description: "Vehicle consistently parked partially on front lawn, visible from street.",
    photos: [photo("r3-a"), photo("r3-b")],
    submittedDate: "Apr 10, 2026", status: "warned",
    warningsIssued: 1, warningsAllowed: 1,
    autoEscalateAt: "Apr 17, 2026",
    lastActionBy: "Sarah M.", lastActionAt: "Apr 10, 2026",
    notes: [
      { date: "Apr 10, 2026", text: "Warning 1 issued. Resident has 7 days to comply before a fine is issued.", by: "Sarah M.", action: "warning" },
    ],
  },
  {
    id: "r4", typeId: "vt5", typeName: "Noise",
    address: "1933 Millstream Ct", anonymous: true,
    description: "Loud music and gatherings reported after midnight on weeknights, multiple complaints received.",
    photos: [photo("r4-a")],
    submittedDate: "Apr 9, 2026", status: "open",
    warningsIssued: 0, warningsAllowed: 2,
    notes: [],
  },
  {
    id: "r5", typeId: "vt4", typeName: "Exterior Modifications",
    address: "1724 Ashford Glen Dr", anonymous: false, linkedContactName: "Carlos Rivera",
    description: "Fence extended approximately 8 feet without ARC approval. Installation already completed.",
    adminDetails: "Fence extension visible from street. No ARC application on record. Retroactive submission required.",
    photos: [photo("r5-a"), photo("r5-b"), photo("r5-c"), photo("r5-d")],
    submittedDate: "Apr 5, 2026", status: "fined",
    warningsIssued: 0, warningsAllowed: 0, fineAmount: 150, finePaid: false,
    lastActionBy: "Sarah M.", lastActionAt: "Apr 5, 2026",
    notes: [
      { date: "Apr 5, 2026", text: "$150 fine issued immediately per zero-warning policy. Resident notified to submit retroactive ARC request.", by: "Sarah M.", action: "fine" },
    ],
  },
  {
    id: "r6", typeId: "vt6", typeName: "Pets",
    address: "2115 Briar Ridge Ln", anonymous: true,
    description: "Dog repeatedly off-leash in the pool common area.",
    photos: [photo("r6-a"), photo("r6-b")],
    submittedDate: "Apr 7, 2026", status: "resolved", resolvedDate: "Apr 9, 2026",
    warningsIssued: 1, warningsAllowed: 1,
    lastActionBy: "Sarah M.", lastActionAt: "Apr 9, 2026",
    notes: [
      { date: "Apr 7, 2026", text: "Warning 1 issued.", by: "Sarah M.", action: "warning" },
      { date: "Apr 9, 2026", text: "Resident confirmed compliance. Marked resolved.", by: "Sarah M.", action: "resolved" },
    ],
  },
  {
    id: "r7", typeId: "vt1", typeName: "Lawn & Landscaping",
    address: "892 Ashford Glen Dr", anonymous: true,
    description: "Large overgrown shrubs blocking sidewalk visibility near front entry.",
    photos: [photo("r7-a"), photo("r7-b")],
    submittedDate: "Apr 8, 2026", status: "warned",
    warningsIssued: 1, warningsAllowed: 2,
    autoEscalateAt: "Apr 22, 2026",
    lastActionBy: "Sarah M.", lastActionAt: "Apr 8, 2026",
    notes: [
      { date: "Apr 8, 2026", text: "Warning 1 sent. Resident has 14 days to remedy before Warning 2 is auto-sent.", by: "Sarah M.", action: "warning" },
    ],
  },
  {
    id: "r8", typeId: "vt2", typeName: "Trash & Recycling",
    address: "3341 Cotswold Valley Rd", anonymous: true,
    description: "Trash bins stored in driveway full-time, not brought in after collection.",
    photos: [photo("r8-a")],
    submittedDate: "Apr 3, 2026", status: "resolved", resolvedDate: "Apr 6, 2026",
    warningsIssued: 1, warningsAllowed: 1,
    lastActionBy: "Sarah M.", lastActionAt: "Apr 6, 2026",
    notes: [
      { date: "Apr 3, 2026", text: "Warning 1 issued.", by: "Sarah M.", action: "warning" },
      { date: "Apr 6, 2026", text: "Resident has brought bins inside. Resolved.", by: "Sarah M.", action: "resolved" },
    ],
  },
];

const AUTO_ESCALATE_OPTIONS = [
  { value: 0,  label: "Off — manual only"   },
  { value: 7,  label: "7 days"              },
  { value: 14, label: "14 days"             },
  { value: 30, label: "30 days"             },
];

// ─── Status config ─────────────────────────────────────────────────────────────
// Single, consistent status chip across the table + detail panel.
// A small colored dot + label communicates state without competing with the
// other colored elements on the page.

const STATUS_CONFIG: Record<ViolationStatus, { label: string; dot: string }> = {
  open:     { label: "Open",     dot: "bg-amber-400"   },
  warned:   { label: "Warned",   dot: "bg-orange-500"  },
  fined:    { label: "Fined",    dot: "bg-bonfire"     },
  resolved: { label: "Resolved", dot: "bg-cypress"     },
};

function StatusPill({ status }: { status: ViolationStatus }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span className="flex items-center gap-1.5 text-xs font-semibold text-text-primary flex-shrink-0">
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}

// ─── Warning Ladder visual ────────────────────────────────────────────────────

function WarningLadder({ issued, allowed, fineAmount, status }: {
  issued: number; allowed: number; fineAmount?: number; status: ViolationStatus;
}) {
  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: allowed }).map((_, i) => {
        const done = i < issued;
        const isCurrent = i === issued && status === "warned";
        return (
          <div
            key={i}
            className={`flex items-center justify-center w-6 h-6 rounded-lg text-[9px] font-bold border transition-colors ${
              done || isCurrent
                ? "bg-orange-100 border-orange-300 text-orange-700"
                : "bg-gray-lightest border-border-primary text-text-secondary"
            }`}
          >
            W{i + 1}
          </div>
        );
      })}
      {fineAmount !== undefined && fineAmount > 0 && (
        <div className={`flex items-center justify-center h-6 rounded-lg px-1.5 text-[9px] font-bold border ${
          status === "fined"
            ? "bg-bonfire/10 border-bonfire/25 text-bonfire"
            : "bg-gray-lightest border-border-primary text-text-secondary"
        }`}>
          ${fineAmount}
        </div>
      )}
      {allowed === 0 && (fineAmount === undefined || fineAmount === 0) && (
        <span className="text-[10px] text-text-secondary font-medium">No fee</span>
      )}
    </div>
  );
}

// ─── Violation Row ────────────────────────────────────────────────────────────

function ViolationRow({ record, onClick }: {
  record: ViolationRecord; onClick: () => void;
}) {
  const fineSuffix =
    record.status === "fined" && record.fineAmount != null
      ? ` · $${record.fineAmount}${record.finePaid ? " paid" : " unpaid"}`
      : "";

  const firstPhoto  = record.photos?.[0];
  const extraPhotos = (record.photos?.length ?? 0) - 1;

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center gap-4 px-5 py-4 hover:bg-gray-lightest/60 transition-colors border-b border-border-primary last:border-0 text-left group"
    >
      {firstPhoto ? (
        <div className="relative w-11 h-11 rounded-xl overflow-hidden flex-shrink-0 bg-gray-lightest border border-border-primary">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={firstPhoto}
            alt=""
            className="w-full h-full object-cover"
            loading="lazy"
          />
          {extraPhotos > 0 && (
            <span className="absolute bottom-0.5 right-0.5 text-[9px] font-bold bg-black/65 text-white rounded-md px-1 py-0.5 leading-none">
              +{extraPhotos}
            </span>
          )}
        </div>
      ) : (
        <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 bg-bonfire/10 text-bonfire">
          <BonfireIcon id="violations" size={15} />
        </div>
      )}

      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-text-primary truncate">{record.typeName}</p>
        <p className="text-xs text-text-secondary mt-0.5 truncate">
          {record.address} · {record.description}
        </p>
      </div>

      <StatusPill status={record.status} />

      <span className="text-xs text-text-secondary flex-shrink-0 hidden lg:block">
        {record.submittedDate}
        {fineSuffix}
      </span>

      <ChevronRight size={14} className="text-text-secondary flex-shrink-0" />
    </button>
  );
}

// ─── Violation Detail Panel ───────────────────────────────────────────────────

function ViolationDetailPanel({ record, types, onClose, onUpdate }: {
  record: ViolationRecord;
  types: ViolationType[];
  onClose: () => void;
  onUpdate: (updated: ViolationRecord) => void;
}) {
  const [noteText, setNoteText]           = useState("");
  const [adminDetails, setAdminDetails]   = useState(record.adminDetails ?? "");
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [actionDetails, setActionDetails] = useState("");
  const [lightboxIdx, setLightboxIdx]     = useState<number | null>(null);

  const photos = record.photos ?? [];

  const typeObj = types.find((t) => t.id === record.typeId);

  const canWarn    = record.status === "open" || (record.status === "warned" && record.warningsIssued < record.warningsAllowed);
  const canFine    = (record.status === "open" && record.warningsAllowed === 0) || record.status === "warned";
  const canResolve = record.status !== "resolved";
  const canMarkPaid = record.status === "fined" && !record.finePaid;

  const escalateDays = typeObj?.autoEscalateDays ?? 0;

  function confirmAction(action: PendingAction) {
    if (!action) return;
    const details = actionDetails.trim();

    const ADMIN = "Sarah M.";
    const TODAY = "Today";

    if (action === "warn") {
      const newIssued = record.warningsIssued + 1;
      const moreWarnings = newIssued < record.warningsAllowed;
      const autoEscalateAt = (moreWarnings && escalateDays > 0) ? `in ${escalateDays} days` : undefined;
      const base = `Warning ${newIssued} issued via app notification.`;
      const text = details ? `${base} Details: ${details}` : base;
      const note: ViolationNote = { date: TODAY, text, by: ADMIN, action: "warning" };
      onUpdate({
        ...record,
        adminDetails: adminDetails || record.adminDetails,
        warningsIssued: newIssued,
        status: "warned",
        autoEscalateAt,
        lastActionBy: ADMIN,
        lastActionAt: TODAY,
        notes: [...record.notes, note],
      });
    } else if (action === "fine") {
      const amount = typeObj?.feeAmount ?? 0;
      const base = `$${amount} fine issued. Payment due within 30 days.`;
      const text = details ? `${base} Details: ${details}` : base;
      const note: ViolationNote = { date: TODAY, text, by: ADMIN, action: "fine" };
      onUpdate({
        ...record,
        adminDetails: adminDetails || record.adminDetails,
        status: "fined",
        fineAmount: amount,
        finePaid: false,
        autoEscalateAt: undefined,
        lastActionBy: ADMIN,
        lastActionAt: TODAY,
        notes: [...record.notes, note],
      });
    } else if (action === "resolve") {
      const base = "Violation marked as resolved.";
      const text = details ? `${base} Notes: ${details}` : base;
      const note: ViolationNote = { date: TODAY, text, by: ADMIN, action: "resolved" };
      onUpdate({
        ...record,
        adminDetails: adminDetails || record.adminDetails,
        status: "resolved",
        resolvedDate: TODAY,
        autoEscalateAt: undefined,
        lastActionBy: ADMIN,
        lastActionAt: TODAY,
        notes: [...record.notes, note],
      });
    }

    setPendingAction(null);
    setActionDetails("");
  }

  function markPaid() {
    const note: ViolationNote = { date: "Today", text: `$${record.fineAmount} fine marked as paid.`, by: "Sarah M.", action: "note" };
    onUpdate({ ...record, finePaid: true, notes: [...record.notes, note] });
  }

  function saveAdminDetails() {
    onUpdate({ ...record, adminDetails: adminDetails.trim() || undefined });
  }

  function addNote() {
    if (!noteText.trim()) return;
    const note: ViolationNote = { date: "Today", text: noteText.trim(), by: "Sarah M.", action: "note" };
    onUpdate({ ...record, notes: [...record.notes, note] });
    setNoteText("");
  }

  const NOTE_ICONS: Record<string, React.ReactNode> = {
    warning:  <AlertTriangle size={12} className="text-orange-500"     />,
    fine:     <DollarSign    size={12} className="text-bonfire"        />,
    resolved: <CheckCircle2  size={12} className="text-cypress"        />,
    note:     <StickyNote    size={12} className="text-text-secondary" />,
  };

  const ACTION_CONFIGS = {
    warn: {
      label:       `Issue Warning ${record.warningsIssued + 1}`,
      icon:        <AlertTriangle size={14} />,
      detailsHint: "Describe the specific violation observed (optional — included in the notice to the household)",
      placeholder: "e.g. Grass measured approx. 9 inches on the south-facing lawn area",
      btnClass:    "border-orange-300 bg-orange-50 hover:bg-orange-100 text-orange-700",
      confirmClass:"bg-orange-600 hover:bg-orange-700 text-white",
    },
    fine: {
      label:       `Issue $${typeObj?.feeAmount ?? 0} Fine`,
      icon:        <DollarSign size={14} />,
      detailsHint: "Add context about why the fine is being issued (optional — included in the notice to the household)",
      placeholder: "e.g. Third offense this season. Previous warnings on Mar 15 and Apr 1 did not result in compliance.",
      btnClass:    "border-bonfire/30 bg-bonfire/8 hover:bg-bonfire/15 text-bonfire",
      confirmClass:"bg-bonfire hover:bg-bonfire/90 text-white",
    },
    resolve: {
      label:       "Mark Resolved",
      icon:        <CheckCircle2 size={14} />,
      detailsHint: "Note why this violation is being resolved (optional)",
      placeholder: "e.g. Property brought into compliance on inspection.",
      btnClass:    "border-cypress/30 bg-cypress/8 hover:bg-cypress/15 text-cypress",
      confirmClass:"bg-cypress hover:bg-cypress/90 text-white",
    },
  };

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]" onClick={onClose} />
      <div className="fixed right-0 top-0 z-50 h-full w-full max-w-lg bg-white shadow-modal flex flex-col animate-slide-in" role="dialog" aria-modal="true">

        {/* Header */}
        <div className="flex items-start justify-between px-5 py-4 border-b border-border-primary flex-shrink-0">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-sm font-bold text-text-primary">{record.typeName}</p>
              <StatusPill status={record.status} />
            </div>
            <p className="text-xs text-text-secondary mt-0.5">{record.address} · Reported {record.submittedDate}</p>
          </div>
          <button type="button" onClick={onClose} className="w-7 h-7 rounded-lg hover:bg-gray-lightest flex items-center justify-center text-text-secondary flex-shrink-0 ml-3">
            <X size={15} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">

          {/* Cited residence / reporter context */}
          <div className="rounded-2xl border border-border-primary bg-gray-lightest/40 px-4 py-3.5 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-bonfire/10 flex items-center justify-center flex-shrink-0">
              {record.anonymous ? <EyeOff size={17} className="text-bonfire" /> : <BonfireIcon id="directory" size={17} className="text-bonfire" />}
            </div>
            <div>
              {record.anonymous ? (
                <>
                  <p className="text-sm font-bold text-text-primary">Reported anonymously</p>
                  <p className="text-xs text-text-secondary mt-0.5">Reporter identity is hidden per community privacy policy</p>
                  <p className="text-xs font-semibold text-text-primary mt-2">{record.address}</p>
                  <p className="text-[10px] text-text-secondary uppercase tracking-wide mt-0.5">Cited residence</p>
                </>
              ) : (
                <>
                  <p className="text-[10px] font-bold text-text-secondary uppercase tracking-wide">Cited residence</p>
                  <p className="text-sm font-bold text-text-primary">{record.address}</p>
                  {record.linkedContactName && (
                    <p className="text-xs text-text-secondary mt-1">
                      Linked contact: <span className="font-semibold text-text-primary">{record.linkedContactName}</span>
                    </p>
                  )}
                </>
              )}
            </div>
          </div>

          {/* What was reported */}
          <div className="space-y-1.5">
            <p className="text-xs font-bold text-text-secondary uppercase tracking-wide">What was reported</p>
            <div className="rounded-xl border border-border-primary bg-gray-lightest/40 px-4 py-3">
              <p className="text-sm text-text-primary leading-relaxed">{record.description}</p>
            </div>
          </div>

          {/* Submitted photos */}
          {photos.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <p className="text-xs font-bold text-text-secondary uppercase tracking-wide">
                  Submitted photos
                </p>
                <span className="flex items-center gap-1 text-[10px] font-semibold text-text-secondary bg-gray-lightest border border-border-primary rounded-lg px-1.5 py-0.5">
                  <Camera size={10} /> {photos.length}
                </span>
              </div>
              <p className="text-xs text-text-secondary">
                Uploaded by the reporter to confirm the violation. Tap a photo to view full size.
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {photos.map((src, i) => (
                  <button
                    key={src + i}
                    type="button"
                    onClick={() => setLightboxIdx(i)}
                    className="relative aspect-square rounded-xl overflow-hidden border border-border-primary bg-gray-lightest group/photo focus:outline-none focus-visible:ring-2 focus-visible:ring-cypress/35"
                    aria-label={`View photo ${i + 1} of ${photos.length}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt=""
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-200 group-hover/photo:scale-[1.03]"
                    />
                    <span className="absolute top-1 left-1 text-[9px] font-bold text-white bg-black/55 rounded-md px-1 py-0.5 leading-none">
                      {i + 1}/{photos.length}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Admin details — editable */}
          <div className="space-y-1.5">
            <p className="text-xs font-bold text-text-secondary uppercase tracking-wide">Admin details</p>
            <p className="text-xs text-text-secondary">
              Add internal context about this violation — measurements, observations, photos taken, etc. This is for your records only and is not sent to the household.
            </p>
            <textarea
              className="input resize-none text-sm leading-relaxed"
              rows={3}
              placeholder="e.g. Grass measured approx. 10 inches. Photo taken from sidewalk on Apr 12."
              value={adminDetails}
              onChange={(e) => setAdminDetails(e.target.value)}
              onBlur={saveAdminDetails}
            />
          </div>

          {/* Community rule */}
          {typeObj && (
            <div className="rounded-xl border border-border-primary bg-indigo-stroke/5 px-4 py-3">
              <p className="text-xs font-bold text-indigo-stroke mb-1">Community Rule</p>
              <p className="text-xs text-text-secondary leading-relaxed">{typeObj.description}</p>
            </div>
          )}

          {/* Enforcement progress */}
          <div className="space-y-3">
            <p className="text-xs font-bold text-text-secondary uppercase tracking-wide">Enforcement progress</p>
            <div className="rounded-2xl border border-border-primary p-4 space-y-3">
              <WarningLadder
                issued={record.warningsIssued}
                allowed={record.warningsAllowed}
                fineAmount={typeObj?.feeAmount}
                status={record.status}
              />
              <p className="text-xs text-text-secondary">
                {record.warningsAllowed === 0
                  ? "This violation type carries an immediate fine — no warnings."
                  : record.status === "resolved"
                  ? "Violation resolved."
                  : record.status === "fined"
                  ? `Fine of $${record.fineAmount} issued${record.finePaid ? " and paid" : " — payment pending"}.`
                  : record.warningsIssued < record.warningsAllowed
                  ? `${record.warningsAllowed - record.warningsIssued} warning${record.warningsAllowed - record.warningsIssued > 1 ? "s" : ""} remaining before a $${typeObj?.feeAmount ?? 0} fine is issued.`
                  : `All ${record.warningsAllowed} warning${record.warningsAllowed > 1 ? "s" : ""} issued — fine may now be applied.`
                }
              </p>

              {/* Last actioned by */}
              {record.lastActionBy && (
                <div className="flex items-center gap-1.5 pt-1 border-t border-border-primary mt-1">
                  <span className="text-[10px] text-text-secondary">Last action by</span>
                  <span className="text-[10px] font-semibold text-text-primary">{record.lastActionBy}</span>
                  {record.lastActionAt && (
                    <span className="text-[10px] text-text-secondary">· {record.lastActionAt}</span>
                  )}
                </div>
              )}

              {/* Auto-escalation schedule */}
              {record.autoEscalateAt && record.status === "warned" && (
                <div className="flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5">
                  <CalendarClock size={14} className="text-amber-600 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-xs font-bold text-amber-700">Auto-escalation scheduled</p>
                    <p className="text-[10px] text-amber-600 mt-0.5">
                      If not resolved, the next warning will be sent automatically on {record.autoEscalateAt}. Mark as resolved to cancel.
                    </p>
                  </div>
                </div>
              )}

              {/* Fine payment */}
              {record.status === "fined" && (
                <div className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 ${record.finePaid ? "border-cypress/25 bg-cypress/5" : "border-bonfire/25 bg-bonfire/5"}`}>
                  <div className="flex items-center gap-2">
                    <CreditCard size={14} className={record.finePaid ? "text-cypress" : "text-bonfire"} />
                    <div>
                      <p className={`text-xs font-bold ${record.finePaid ? "text-cypress" : "text-bonfire"}`}>
                        ${record.fineAmount} fine {record.finePaid ? "paid" : "outstanding"}
                      </p>
                      {!record.finePaid && <p className="text-[10px] text-text-secondary">Payment due within 30 days</p>}
                    </div>
                  </div>
                  {canMarkPaid && (
                    <button type="button" onClick={markPaid} className="text-xs font-semibold text-cypress hover:underline">Mark paid</button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* ── Actions ── */}
          {(canWarn || canFine || canResolve) && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-text-secondary uppercase tracking-wide">Actions</p>

              {pendingAction ? (
                /* Inline confirm form */
                <div className="rounded-2xl border border-border-primary p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <div className={`w-7 h-7 rounded-xl flex items-center justify-center ${
                      pendingAction === "warn" ? "bg-orange-100 text-orange-600"
                      : pendingAction === "fine" ? "bg-bonfire/10 text-bonfire"
                      : "bg-cypress/10 text-cypress"
                    }`}>
                      {ACTION_CONFIGS[pendingAction].icon}
                    </div>
                    <p className="text-sm font-bold text-text-primary">{ACTION_CONFIGS[pendingAction].label}</p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-text-secondary">
                      Additional details <span className="font-normal">(optional)</span>
                    </label>
                    <p className="text-[11px] text-text-secondary leading-relaxed">{ACTION_CONFIGS[pendingAction].detailsHint}</p>
                    <textarea
                      className="input resize-none text-sm w-full"
                      rows={3}
                      placeholder={ACTION_CONFIGS[pendingAction].placeholder}
                      value={actionDetails}
                      onChange={(e) => setActionDetails(e.target.value)}
                      autoFocus
                    />
                  </div>

                  {pendingAction === "warn" && escalateDays > 0 && record.warningsIssued + 1 < record.warningsAllowed && (
                    <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5">
                      <CalendarClock size={13} className="text-amber-600 mt-0.5 flex-shrink-0" />
                      <p className="text-[11px] text-amber-700 leading-relaxed">
                        Auto-escalation is on for this type — the next warning will be sent automatically in {escalateDays} days if the violation isn't resolved.
                      </p>
                    </div>
                  )}

                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => { setPendingAction(null); setActionDetails(""); }}
                      className="btn-secondary flex-1 py-2 text-sm"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => confirmAction(pendingAction)}
                      className={`flex-1 flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${ACTION_CONFIGS[pendingAction].confirmClass}`}
                    >
                      <Send size={13} /> Confirm & Send
                    </button>
                  </div>
                </div>
              ) : (
                /* Action button grid */
                <div className="grid grid-cols-2 gap-2">
                  {canWarn && (
                    <button
                      type="button"
                      onClick={() => setPendingAction("warn")}
                      className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${ACTION_CONFIGS.warn.btnClass}`}
                    >
                      <AlertTriangle size={14} />
                      Issue Warning {record.warningsIssued + 1}
                    </button>
                  )}
                  {canFine && (
                    <button
                      type="button"
                      onClick={() => setPendingAction("fine")}
                      className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${ACTION_CONFIGS.fine.btnClass}`}
                    >
                      <DollarSign size={14} />
                      Issue ${typeObj?.feeAmount ?? 0} Fine
                    </button>
                  )}
                  {canResolve && (
                    <button
                      type="button"
                      onClick={() => setPendingAction("resolve")}
                      className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors col-span-2 ${ACTION_CONFIGS.resolve.btnClass}`}
                    >
                      <CheckCircle2 size={14} />
                      Mark Resolved
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Activity timeline */}
          <div className="space-y-2">
            <p className="text-xs font-bold text-text-secondary uppercase tracking-wide">Activity</p>
            {record.notes.length === 0 ? (
              <p className="text-xs text-text-secondary px-1">No activity yet.</p>
            ) : (
              <div className="space-y-2">
                {[...record.notes].reverse().map((n, i) => (
                  <div key={i} className="flex items-start gap-3 rounded-xl border border-border-primary bg-white px-3.5 py-3">
                    <div className="w-6 h-6 rounded-lg bg-gray-lightest flex items-center justify-center flex-shrink-0 mt-0.5">
                      {n.action ? NOTE_ICONS[n.action] : <MessageSquare size={12} className="text-text-secondary" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-text-primary leading-relaxed">{n.text}</p>
                      <p className="text-[10px] text-text-secondary mt-1">{n.date} · {n.by}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Add note */}
            <div className="flex gap-2 mt-3">
              <input
                className="input text-sm flex-1"
                placeholder="Add an internal note…"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") addNote(); }}
              />
              <button
                type="button"
                onClick={addNote}
                disabled={!noteText.trim()}
                className="btn-primary px-4 py-2 text-sm disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Photo lightbox */}
      {lightboxIdx !== null && photos[lightboxIdx] && (
        <PhotoLightbox
          photos={photos}
          index={lightboxIdx}
          onClose={() => setLightboxIdx(null)}
          onChange={setLightboxIdx}
        />
      )}
    </>
  );
}

// ─── Photo Lightbox ───────────────────────────────────────────────────────────

function PhotoLightbox({
  photos, index, onClose, onChange,
}: {
  photos: string[];
  index: number;
  onClose: () => void;
  onChange: (next: number) => void;
}) {
  const count = photos.length;
  const prev = () => onChange((index - 1 + count) % count);
  const next = () => onChange((index + 1) % count);

  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft")  prev();
      else if (e.key === "ArrowRight") next();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, count]);

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/85 backdrop-blur-sm flex items-center justify-center p-6"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onClose(); }}
        className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
        aria-label="Close"
      >
        <X size={18} />
      </button>

      <span className="absolute top-4 left-4 text-xs font-semibold text-white/90 bg-white/10 rounded-lg px-2.5 py-1">
        {index + 1} / {count}
      </span>

      {count > 1 && (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); prev(); }}
          className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
          aria-label="Previous photo"
        >
          <ChevronLeft size={20} />
        </button>
      )}

      <div
        className="relative max-w-[92vw] max-h-[86vh] flex items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photos[index]}
          alt=""
          className="max-w-[92vw] max-h-[86vh] rounded-2xl shadow-modal object-contain"
        />
      </div>

      {count > 1 && (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); next(); }}
          className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
          aria-label="Next photo"
        >
          <ChevronRight size={20} />
        </button>
      )}
    </div>
  );
}

// ─── Violation Type Card ──────────────────────────────────────────────────────

function ViolationTypeCard({ type, onEdit, onDelete, onToggle }: {
  type: ViolationType;
  onEdit: (t: ViolationType) => void;
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className={`card p-4 transition-all ${type.active ? "" : "border-dashed border-gray-light bg-gray-lightest/30"}`}>
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className={`text-sm font-bold ${type.active ? "text-text-primary" : "text-text-secondary"}`}>{type.name}</p>
            {!type.active && <span className="text-[10px] font-bold text-text-secondary bg-gray-lightest border border-border-primary px-1.5 py-0.5 rounded-lg">Inactive</span>}
          </div>
          <p className="text-xs text-text-secondary mt-0.5 line-clamp-2 leading-relaxed">{type.description}</p>
        </div>
        <div className="relative flex-shrink-0">
          <button type="button" onClick={() => setMenuOpen(!menuOpen)} className="w-7 h-7 rounded-lg hover:bg-gray-lightest flex items-center justify-center text-text-secondary">
            <MoreHorizontal size={14} />
          </button>
          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-full mt-1 z-20 w-40 rounded-2xl border border-border-primary bg-white shadow-modal py-1 overflow-hidden">
                <button type="button" onClick={() => { onEdit(type); setMenuOpen(false); }} className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-text-primary hover:bg-gray-lightest">
                  <Pencil size={12} className="text-text-secondary" /> Edit type
                </button>
                <div className="h-px bg-border-primary mx-2 my-1" />
                <button type="button" onClick={() => { onDelete(type.id); setMenuOpen(false); }} className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-bonfire hover:bg-bonfire/5">
                  <Trash2 size={12} /> Delete
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Warning ladder preview */}
      <div className="flex items-center gap-2 mb-2.5">
        {type.warningCount === 0 ? (
          <span className="text-xs text-bonfire font-semibold flex items-center gap-1">
            <ShieldAlert size={12} /> Immediate fine — no warnings
          </span>
        ) : (
          <>
            {Array.from({ length: type.warningCount }).map((_, i) => (
              <span key={i} className="flex items-center justify-center w-6 h-6 rounded-lg bg-orange-50 border border-orange-200 text-[9px] font-bold text-orange-700">W{i + 1}</span>
            ))}
            <ChevronRight size={12} className="text-text-secondary" />
            <span className="flex items-center justify-center h-6 rounded-lg bg-bonfire/8 border border-bonfire/20 px-1.5 text-[9px] font-bold text-bonfire">${type.feeAmount}</span>
            <span className="text-[10px] text-text-secondary">
              ({type.warningCount} warning{type.warningCount > 1 ? "s" : ""} then ${type.feeAmount} fine)
            </span>
          </>
        )}
      </div>

      {/* Auto-escalation badge */}
      {type.warningCount > 0 && (
        <div className="flex items-center gap-1.5 mb-3">
          <CalendarClock size={11} className={type.autoEscalateDays > 0 ? "text-amber-500" : "text-text-secondary"} />
          <span className={`text-[10px] font-semibold ${type.autoEscalateDays > 0 ? "text-amber-600" : "text-text-secondary"}`}>
            {type.autoEscalateDays > 0
              ? `Auto-escalates after ${type.autoEscalateDays} days`
              : "Manual escalation only"
            }
          </span>
        </div>
      )}

      <div className="flex items-center justify-between pt-2.5 border-t border-border-primary">
        <p className="text-xs text-text-secondary">
          {type.feeAmount > 0 ? `$${type.feeAmount} fine` : "No fee"}
        </p>
        <div className="flex items-center gap-2.5">
          <span className="text-xs text-text-secondary">{type.active ? "Active" : "Inactive"}</span>
          <BonfireToggle checked={type.active} onChange={() => onToggle(type.id)} label={type.active ? "Deactivate" : "Activate"} />
        </div>
      </div>
    </div>
  );
}

// ─── Violation Type Panel ─────────────────────────────────────────────────────

function ViolationTypePanel({ type, onClose, onSave }: {
  type?: ViolationType;
  onClose: () => void;
  onSave: (t: Omit<ViolationType, "id"> & { id?: string }) => void;
}) {
  const [name, setName]                 = useState(type?.name ?? "");
  const [description, setDescription]   = useState(type?.description ?? "");
  const [warningCount, setWarnings]     = useState(type?.warningCount ?? 1);
  const [feeAmount, setFee]             = useState(type?.feeAmount ?? 50);
  const [active, setActive]             = useState(type?.active ?? true);
  const [autoEscalateDays, setEscalate] = useState(type?.autoEscalateDays ?? 14);

  const isEdit = !!type;

  function handleSave() {
    if (!name.trim()) return;
    onSave({ id: type?.id, name: name.trim(), description: description.trim(), warningCount, feeAmount, active, autoEscalateDays });
    onClose();
  }

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]" onClick={onClose} />
      <div className="fixed right-0 top-0 z-50 h-full w-full max-w-md bg-white shadow-modal flex flex-col animate-slide-in" role="dialog" aria-modal="true">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border-primary flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-bonfire/10 flex items-center justify-center">
              <BonfireIcon id="violations" size={16} className="text-bonfire" />
            </div>
            <p className="text-sm font-bold text-text-primary">{isEdit ? "Edit Violation Type" : "New Violation Type"}</p>
          </div>
          <button type="button" onClick={onClose} className="w-7 h-7 rounded-lg hover:bg-gray-lightest flex items-center justify-center text-text-secondary">
            <X size={15} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          <div>
            <label className="label">Violation type name <span className="text-bonfire">*</span></label>
            <input className="input" placeholder="e.g. Lawn & Landscaping" value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <div>
            <label className="label">Community rule / description</label>
            <textarea className="input resize-none" rows={3} placeholder="Describe the rule that governs this violation type" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>

          {/* Warning count */}
          <div>
            <label className="label mb-2">Warnings before a fine</label>
            <p className="text-xs text-text-secondary mb-3 leading-relaxed">
              How many warnings should a household receive before a fine is issued? Set to 0 to fine immediately.
            </p>
            <div className="grid grid-cols-4 gap-2">
              {[0, 1, 2, 3].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setWarnings(n)}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border py-3 transition-all ${warningCount === n ? "border-cypress/40 bg-cypress/5" : "border-border-primary hover:border-cypress/25"}`}
                >
                  <span className={`text-lg font-bold ${warningCount === n ? "text-cypress" : "text-text-primary"}`}>{n}</span>
                  <span className={`text-[10px] font-semibold ${warningCount === n ? "text-cypress/70" : "text-text-secondary"}`}>
                    {n === 0 ? "Immediate" : n === 1 ? "1 warning" : `${n} warnings`}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Live ladder preview */}
          <div className="rounded-xl bg-gray-lightest/60 border border-border-primary px-4 py-3.5 space-y-2">
            <p className="text-xs font-bold text-text-secondary">Enforcement preview</p>
            <div className="flex items-center gap-2 flex-wrap">
              {warningCount === 0 ? (
                <span className="text-xs font-semibold text-bonfire flex items-center gap-1.5">
                  <ShieldAlert size={13} /> Fine issued immediately — ${feeAmount}
                </span>
              ) : (
                <>
                  {Array.from({ length: warningCount }).map((_, i) => (
                    <React.Fragment key={i}>
                      <span className="flex items-center justify-center w-7 h-7 rounded-xl bg-orange-50 border border-orange-200 text-[10px] font-bold text-orange-700">W{i + 1}</span>
                      <ChevronRight size={12} className="text-text-secondary" />
                    </React.Fragment>
                  ))}
                  <span className="flex items-center justify-center h-7 rounded-xl bg-bonfire/10 border border-bonfire/20 px-2 text-[10px] font-bold text-bonfire">${feeAmount} fine</span>
                </>
              )}
            </div>
          </div>

          {/* Auto-escalation — only shown when warnings > 0 */}
          {warningCount > 0 && (
            <div className="space-y-2">
              <label className="label">Auto-escalation</label>
              <p className="text-xs text-text-secondary leading-relaxed">
                Automatically send the next warning (or issue the fine if all warnings are exhausted) after this many days if the violation hasn't been marked as resolved.
              </p>
              <div className="grid grid-cols-2 gap-2">
                {AUTO_ESCALATE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setEscalate(opt.value)}
                    className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition-all ${autoEscalateDays === opt.value ? "border-cypress/40 bg-cypress/5" : "border-border-primary hover:border-cypress/25"}`}
                  >
                    <CalendarClock size={13} className={autoEscalateDays === opt.value ? "text-cypress" : "text-text-secondary"} />
                    <span className={`text-xs font-semibold ${autoEscalateDays === opt.value ? "text-cypress" : "text-text-primary"}`}>{opt.label}</span>
                  </button>
                ))}
              </div>
              {autoEscalateDays > 0 && (
                <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3">
                  <CalendarClock size={13} className="text-amber-600 mt-0.5 flex-shrink-0" />
                  <p className="text-[11px] text-amber-700 leading-relaxed">
                    After each warning is issued, the system will automatically send the next warning in the sequence {autoEscalateDays} days later — unless the violation is marked as resolved first.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Fee amount */}
          <div>
            <label className="label">Fine amount ($)</label>
            <p className="text-xs text-text-secondary mb-2">Set to 0 for a warning-only violation with no financial penalty.</p>
            <div className="relative">
              <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
              <input
                type="number"
                min={0}
                className="input pl-8"
                placeholder="50"
                value={feeAmount}
                onChange={(e) => setFee(Math.max(0, Number(e.target.value)))}
              />
            </div>
          </div>

          {/* Active */}
          <div className="flex items-center justify-between rounded-xl border border-border-primary bg-bg-base px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-text-primary">Active</p>
              <p className="text-xs text-text-secondary mt-0.5">Residents can report issues tied to this residence-level violation type</p>
            </div>
            <BonfireToggle checked={active} onChange={setActive} label="Active" />
          </div>
        </div>

        <div className="flex items-center gap-3 px-5 py-4 border-t border-border-primary flex-shrink-0">
          <button type="button" onClick={onClose} className="btn-secondary flex-1 py-2.5 text-sm">Cancel</button>
          <button type="button" onClick={handleSave} disabled={!name.trim()} className="btn-primary flex-1 py-2.5 text-sm disabled:opacity-40 disabled:cursor-not-allowed">
            {isEdit ? "Save Changes" : "Create Violation Type"}
          </button>
        </div>
      </div>
    </>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ViolationsPage() {
  const [records, setRecords]   = useState<ViolationRecord[]>(INITIAL_RECORDS);
  const [types, setTypes]       = useState<ViolationType[]>(INITIAL_TYPES);

  const [mainTab, setMainTab]   = useState<"violations" | "types">("violations");
  const [statusFilter, setStatusFilter] = useState<ViolationStatus | "all">("all");
  const [search, setSearch]     = useState("");

  const [selectedRecord, setSelectedRecord] = useState<ViolationRecord | undefined>();
  const [showTypePanel, setShowTypePanel]   = useState(false);
  const [editingType, setEditingType]       = useState<ViolationType | undefined>();

  const nextId = useRef(100);

  function updateRecord(updated: ViolationRecord) {
    setRecords((p) => p.map((r) => r.id === updated.id ? updated : r));
    setSelectedRecord(updated);
  }

  function handleSaveType(t: Omit<ViolationType, "id"> & { id?: string }) {
    if (t.id) {
      setTypes((p) => p.map((x) => x.id === t.id ? { ...x, ...t, id: x.id } : x));
    } else {
      setTypes((p) => [...p, { ...t, id: `vt${nextId.current++}` }]);
    }
  }
  function deleteType(id: string)  { setTypes((p) => p.filter((t) => t.id !== id)); }
  function toggleType(id: string)  { setTypes((p) => p.map((t) => t.id === id ? { ...t, active: !t.active } : t)); }

  const q = search.toLowerCase();
  const filteredRecords = records
    .filter((r) => statusFilter === "all" || r.status === statusFilter)
    .filter((r) => !q || r.typeName.toLowerCase().includes(q) || r.address.toLowerCase().includes(q) || r.description.toLowerCase().includes(q));

  const openCount     = records.filter((r) => r.status === "open").length;
  const warnedCount   = records.filter((r) => r.status === "warned").length;
  const resolvedCount = records.filter((r) => r.status === "resolved").length;
  const unpaidFines   = records.filter((r) => r.status === "fined" && !r.finePaid).length;
  const activeCount   = openCount + warnedCount + records.filter((r) => r.status === "fined").length;

  return (
    <div>
      <Topbar title="Violations" />

      <main className="p-6 space-y-5 max-w-6xl">

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard icon={<BonfireIcon id="violations" size={16} />} tone="bonfire" label="Active violations"   value={activeCount} alert={activeCount > 0} />
          <StatCard icon={<AlertTriangle size={16} />}                tone="amber"   label="Warnings issued"     value={warnedCount} />
          <StatCard icon={<DollarSign size={16} />}                   tone="bonfire" label="Unpaid fines"        value={unpaidFines} alert={unpaidFines > 0} />
          <StatCard icon={<CheckCircle2 size={16} />}                 tone="cypress" label="Resolved (all time)" value={resolvedCount} />
        </div>

        {/* Main tabs */}
        <div className="flex border-b border-border-primary w-fit">
          {([["violations", "Active Violations"], ["types", "Violation Types"]] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setMainTab(key)}
              className={`relative px-4 py-2.5 text-sm font-semibold transition-colors ${mainTab === key ? "text-text-primary" : "text-text-secondary hover:text-text-primary"}`}
            >
              {label}
              {key === "violations" && activeCount > 0 && (
                <span className="ml-1.5 text-[10px] font-bold bg-bonfire/15 text-bonfire rounded-lg px-1.5 py-0.5">{activeCount}</span>
              )}
              {mainTab === key && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-cypress rounded-full" />}
            </button>
          ))}
        </div>

        {/* ── Active Violations ── */}
        {mainTab === "violations" && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex bg-gray-lightest rounded-xl p-0.5 gap-0.5">
                {([["all", "All"], ["open", "Open"], ["warned", "Warned"], ["fined", "Fined"], ["resolved", "Resolved"]] as const).map(([val, label]) => {
                  const cnt = val === "all" ? records.length : records.filter((r) => r.status === val).length;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setStatusFilter(val)}
                      className={`px-3 py-1.5 rounded-[10px] text-xs font-semibold transition-colors flex items-center gap-1.5 ${statusFilter === val ? "bg-white shadow-card text-text-primary" : "text-text-secondary hover:text-text-primary"}`}
                    >
                      {label}
                      {cnt > 0 && (
                        <span className={`text-[10px] font-bold rounded-lg px-1.5 py-0.5 ${
                          val === "open" ? "bg-amber-100 text-amber-700" : "bg-gray-light text-text-secondary"
                        }`}>
                          {cnt}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              <div className="relative flex-1 max-w-xs ml-auto">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
                <input className="input pl-8 py-2 text-sm" placeholder="Search violations…" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
            </div>

            <div className="card overflow-hidden">
              {filteredRecords.length === 0 ? (
                <div className="py-14 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-cypress/10 flex items-center justify-center mx-auto mb-3">
                    <CheckCircle2 size={22} className="text-cypress" />
                  </div>
                  <p className="text-sm font-semibold text-text-primary">No violations found</p>
                  <p className="text-xs text-text-secondary mt-1">
                    {statusFilter === "all" ? "No violations have been reported yet." : `No ${statusFilter} violations.`}
                  </p>
                </div>
              ) : (
                filteredRecords.map((r) => (
                  <ViolationRow key={r.id} record={r} onClick={() => setSelectedRecord(r)} />
                ))
              )}
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-border-primary bg-gray-lightest/40 px-4 py-3">
              <EyeOff size={13} className="text-text-secondary mt-0.5 flex-shrink-0" />
              <p className="text-xs text-text-secondary leading-relaxed">
                Violations submitted through the resident app are anonymous by default. Reporter identity is never disclosed to the cited household or other community members.
              </p>
            </div>
          </div>
        )}

        {/* ── Violation Types ── */}
        {mainTab === "types" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <p className="text-xs text-text-secondary max-w-lg leading-relaxed">
                Violation types define the rules and fine schedule for your community. Each type can have a warning ladder and an optional auto-escalation timer — warnings are sent automatically if a violation isn't resolved in time.
              </p>
              <button
                type="button"
                onClick={() => { setEditingType(undefined); setShowTypePanel(true); }}
                className="btn-primary py-2 px-4 text-sm gap-2 flex-shrink-0"
              >
                <Plus size={14} /> New Violation Type
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {types.map((t) => (
                <ViolationTypeCard
                  key={t.id}
                  type={t}
                  onEdit={(vt) => { setEditingType(vt); setShowTypePanel(true); }}
                  onDelete={deleteType}
                  onToggle={toggleType}
                />
              ))}
            </div>
          </div>
        )}
      </main>

      {selectedRecord && (
        <ViolationDetailPanel
          record={selectedRecord}
          types={types}
          onClose={() => setSelectedRecord(undefined)}
          onUpdate={updateRecord}
        />
      )}

      {showTypePanel && (
        <ViolationTypePanel
          type={editingType}
          onClose={() => { setShowTypePanel(false); setEditingType(undefined); }}
          onSave={handleSaveType}
        />
      )}
    </div>
  );
}
