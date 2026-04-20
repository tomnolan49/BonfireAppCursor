"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Topbar } from "@/components/dashboard/Topbar";
import { StatCard } from "@/components/dashboard/StatCard";
import { BonfireIcon } from "@/components/ui/BonfireIcon";
import { BonfireToggle } from "@/components/ui/BonfireToggle";
import {
  Plus, X, Check, Search, MoreHorizontal,
  Camera, DollarSign, Clock, CheckCircle2, XCircle,
  AlertTriangle, Pencil, Trash2, CalendarDays, Info, ChevronRight,
  CalendarClock,
} from "lucide-react";
import {
  MOCK_AMENITY_ITEMS, MOCK_RESERVATIONS,
  type MockAmenityItem, type MockReservation,
} from "@/lib/mock-data";

// ─── Types ─────────────────────────────────────────────────────────────────────
type MainTab        = "reservations" | "amenities";
type ReservationTab = "pending" | "approved" | "completed" | "rejected";

const STATUS_CONFIG: Record<MockReservation["status"], { label: string; color: string; bg: string; border: string; icon: React.ReactNode }> = {
  Pending:   { label: "Pending",   color: "text-amber-700",      bg: "bg-amber-50",          border: "border-amber-200",         icon: <Clock        size={11} /> },
  Approved:  { label: "Approved",  color: "text-cypress",        bg: "bg-cypress/5",         border: "border-cypress/25",        icon: <CheckCircle2 size={11} /> },
  Completed: { label: "Completed", color: "text-text-secondary", bg: "bg-gray-lightest",     border: "border-border-primary",    icon: <Check        size={11} /> },
  Rejected:  { label: "Rejected",  color: "text-bonfire",        bg: "bg-bonfire/8",         border: "border-bonfire/20",        icon: <XCircle      size={11} /> },
};

// Schedule block colours per status
const SCHED_COLOR: Record<MockReservation["status"], string> = {
  Pending:   "bg-amber-100 border-amber-300 text-amber-800",
  Approved:  "bg-cypress/15 border-cypress/30 text-cypress",
  Completed: "bg-gray-light border-border-primary text-text-secondary",
  Rejected:  "bg-bonfire/8 border-bonfire/20 text-bonfire",
};

// ─── Time helpers ──────────────────────────────────────────────────────────────
// Parses "2:00 PM" → fractional hour (14.0)
function parseHourFrac(token: string): number {
  const [timePart, period] = token.trim().split(" ");
  const [h, m] = timePart.split(":").map(Number);
  let hour = h % 12;
  if (period === "PM") hour += 12;
  return hour + (m ?? 0) / 60;
}

// Parses "2:00 PM – 4:00 PM" → { start, end } in fractional hours
function parseSlot(timeSlot: string): { start: number; end: number } {
  const [a, b] = timeSlot.split("–").map((s) => s.trim());
  return { start: parseHourFrac(a), end: parseHourFrac(b) };
}

function fmtHour(h: number): string {
  const hour = Math.floor(h);
  if (hour === 0 || hour === 24) return "12 AM";
  if (hour === 12) return "12 PM";
  return hour < 12 ? `${hour} AM` : `${hour - 12} PM`;
}

// ─── Day Schedule View ─────────────────────────────────────────────────────────
const SCHED_START = 7;   // 7 AM
const SCHED_END   = 22;  // 10 PM
const SCHED_SPAN  = SCHED_END - SCHED_START;

function DayScheduleView({
  amenityName,
  reservations,
  focusId,
}: {
  amenityName: string;
  reservations: MockReservation[];
  focusId: string;
}) {
  const hours = Array.from({ length: SCHED_SPAN + 1 }, (_, i) => SCHED_START + i);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold text-text-secondary uppercase tracking-wide">Day schedule — {amenityName}</p>
        <p className="text-[10px] text-text-secondary">7 AM – 10 PM</p>
      </div>

      <div className="rounded-2xl border border-border-primary bg-gray-lightest/30 overflow-hidden">
        <div className="relative" style={{ height: `${SCHED_SPAN * 36}px` }}>

          {/* Hour grid lines + labels */}
          {hours.map((h) => {
            const topPct = ((h - SCHED_START) / SCHED_SPAN) * 100;
            return (
              <div
                key={h}
                className="absolute left-0 right-0 flex items-start"
                style={{ top: `${topPct}%` }}
              >
                <span className="w-12 flex-shrink-0 text-[9px] text-text-secondary font-medium text-right pr-2 -mt-[6px] select-none">
                  {fmtHour(h)}
                </span>
                <div className="flex-1 border-t border-border-primary/60" />
              </div>
            );
          })}

          {/* Reservation blocks */}
          {reservations.map((res) => {
            const isFocus = res.id === focusId;
            let slot: { start: number; end: number };
            try { slot = parseSlot(res.timeSlot); } catch { return null; }

            // clamp to visible range
            const startClamped = Math.max(slot.start, SCHED_START);
            const endClamped   = Math.min(slot.end,   SCHED_END);
            if (endClamped <= startClamped) return null;

            const topPct    = ((startClamped - SCHED_START) / SCHED_SPAN) * 100;
            const heightPct = ((endClamped - startClamped)  / SCHED_SPAN) * 100;

            const colorClass = isFocus
              ? "bg-cypress/20 border-cypress text-cypress ring-2 ring-cypress/30"
              : SCHED_COLOR[res.status];

            return (
              <div
                key={res.id}
                className={`absolute left-12 right-2 rounded-xl border px-2.5 py-1.5 overflow-hidden ${colorClass} ${isFocus ? "z-10" : "z-0"}`}
                style={{
                  top:    `calc(${topPct}% + 1px)`,
                  height: `calc(${heightPct}% - 2px)`,
                  minHeight: "24px",
                }}
              >
                <p className={`text-[10px] font-bold leading-tight truncate ${isFocus ? "text-cypress" : ""}`}>
                  {isFocus ? "▶ " : ""}{res.residentName}
                </p>
                <p className={`text-[9px] leading-tight truncate ${isFocus ? "text-cypress/70" : "opacity-75"}`}>
                  {res.timeSlot}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-3 flex-wrap">
        {[
          { color: "bg-cypress/20 border-cypress",    label: "This reservation" },
          { color: "bg-amber-100 border-amber-300",   label: "Pending"          },
          { color: "bg-cypress/15 border-cypress/30", label: "Approved"         },
          { color: "bg-gray-light border-border-primary", label: "Completed"    },
        ].map((l) => (
          <div key={l.label} className="flex items-center gap-1">
            <div className={`w-2.5 h-2.5 rounded border ${l.color}`} />
            <span className="text-[10px] text-text-secondary">{l.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Reservation Detail Panel ──────────────────────────────────────────────────
function ReservationDetailPanel({
  res,
  allReservations,
  onClose,
  onApprove,
  onReject,
}: {
  res: MockReservation;
  allReservations: MockReservation[];
  onClose: () => void;
  onApprove: () => void;
  onReject: (msg: string) => void;
}) {
  const [rejectMsg, setRejectMsg]       = useState("");
  const [showRejectForm, setRejectForm] = useState(false);
  const cfg = STATUS_CONFIG[res.status];

  // Reservations on the same amenity and date for the schedule
  const sameDayRes = allReservations.filter(
    (r) => r.amenityId === res.amenityId && r.date === res.date && r.status !== "Rejected"
  );

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]" onClick={onClose} />
      <div className="fixed right-0 top-0 z-50 h-full w-full max-w-lg bg-white shadow-modal flex flex-col animate-slide-in" role="dialog" aria-modal="true">

        {/* Header */}
        <div className="flex items-start justify-between px-5 py-4 border-b border-border-primary flex-shrink-0">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-sm font-bold text-text-primary">{res.amenityName}</p>
              <span className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-lg border ${cfg.bg} ${cfg.color} ${cfg.border}`}>
                {cfg.icon} {cfg.label}
              </span>
            </div>
            <p className="text-xs text-text-secondary mt-0.5">{res.date} · {res.timeSlot}</p>
          </div>
          <button type="button" onClick={onClose} className="w-7 h-7 rounded-lg hover:bg-gray-lightest flex items-center justify-center text-text-secondary flex-shrink-0 ml-3">
            <X size={15} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">

          {/* Resident card */}
          <div className="rounded-2xl border border-border-primary bg-gray-lightest/40 px-4 py-3.5 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cypress/10 flex items-center justify-center flex-shrink-0">
              <BonfireIcon id="directory" size={18} className="text-cypress" />
            </div>
            <div>
              <p className="text-sm font-bold text-text-primary">{res.residentName}</p>
              <p className="text-xs text-text-secondary mt-0.5">{res.residentAddress}</p>
              <p className="text-xs text-text-secondary">{res.residentEmail}</p>
            </div>
          </div>

          {/* Reservation details */}
          <div className="rounded-xl border border-border-primary bg-bg-base px-3.5 py-3">
            <p className="text-[10px] font-bold text-text-secondary uppercase tracking-wide mb-1">Date & Time</p>
            <p className="text-sm font-semibold text-text-primary">{res.date}</p>
            <p className="text-xs text-text-secondary">{res.timeSlot}</p>
          </div>

          {/* Admin action attribution */}
          {res.approvedBy && (
            <div className="flex items-start gap-3 rounded-xl border border-cypress/20 bg-cypress/5 px-4 py-3">
              <CheckCircle2 size={14} className="text-cypress mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs font-semibold text-cypress">
                  {res.status === "Completed" ? "Approved" : "Approved"} by {res.approvedBy}
                </p>
                {res.actionDate && <p className="text-[10px] text-text-secondary mt-0.5">{res.actionDate}</p>}
              </div>
            </div>
          )}
          {res.rejectedBy && (
            <div className="flex items-start gap-3 rounded-xl border border-bonfire/20 bg-bonfire/5 px-4 py-3">
              <XCircle size={14} className="text-bonfire mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs font-semibold text-bonfire">Rejected by {res.rejectedBy}</p>
                {res.actionDate && <p className="text-[10px] text-text-secondary mt-0.5">{res.actionDate}</p>}
              </div>
            </div>
          )}

          {/* Fees */}
          {(res.feeAmount || res.depositAmount) && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-text-secondary uppercase tracking-wide">Fees &amp; Deposits</p>
              <div className="space-y-2">
                {res.feeAmount ? (
                  <div className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 ${res.feePaid ? "border-cypress/25 bg-cypress/5" : "border-amber-200 bg-amber-50"}`}>
                    <div className="flex items-center gap-2">
                      <DollarSign size={13} className={res.feePaid ? "text-cypress" : "text-amber-600"} />
                      <p className={`text-xs font-bold ${res.feePaid ? "text-cypress" : "text-amber-700"}`}>
                        ${res.feeAmount} booking fee {res.feePaid ? "paid" : "pending"}
                      </p>
                    </div>
                  </div>
                ) : null}
                {res.depositAmount ? (
                  <div className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 ${res.depositReturned ? "border-cypress/25 bg-cypress/5" : "border-indigo-stroke/20 bg-indigo-stroke/5"}`}>
                    <div className="flex items-center gap-2">
                      <DollarSign size={13} className={res.depositReturned ? "text-cypress" : "text-indigo-stroke"} />
                      <p className={`text-xs font-bold ${res.depositReturned ? "text-cypress" : "text-indigo-stroke"}`}>
                        ${res.depositAmount} deposit {res.depositReturned ? "returned" : "held"}
                      </p>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          )}

          {/* Resident note */}
          {res.note && (
            <div className="space-y-1.5">
              <p className="text-xs font-bold text-text-secondary uppercase tracking-wide">Resident note</p>
              <div className="rounded-xl border border-border-primary bg-gray-lightest/40 px-4 py-3">
                <p className="text-sm text-text-primary leading-relaxed italic">"{res.note}"</p>
              </div>
            </div>
          )}

          {/* ── Day Schedule ── */}
          <DayScheduleView
            amenityName={res.amenityName}
            reservations={sameDayRes}
            focusId={res.id}
          />

          {/* Actions */}
          {res.status === "Pending" && !showRejectForm && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-text-secondary uppercase tracking-wide">Actions</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onApprove}
                  className="flex items-center justify-center gap-2 rounded-xl border border-cypress/30 bg-cypress/8 hover:bg-cypress/15 px-4 py-2.5 text-sm font-semibold text-cypress transition-colors"
                >
                  <CheckCircle2 size={14} /> Approve
                </button>
                <button
                  type="button"
                  onClick={() => setRejectForm(true)}
                  className="flex items-center justify-center gap-2 rounded-xl border border-bonfire/30 bg-bonfire/8 hover:bg-bonfire/15 px-4 py-2.5 text-sm font-semibold text-bonfire transition-colors"
                >
                  <XCircle size={14} /> Reject
                </button>
              </div>
            </div>
          )}

          {/* Reject form */}
          {showRejectForm && (
            <div className="rounded-2xl border border-bonfire/25 bg-bonfire/5 p-4 space-y-3">
              <p className="text-sm font-bold text-bonfire">Reject reservation</p>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-text-secondary">Message to resident <span className="font-normal">(optional)</span></label>
                <textarea
                  className="input resize-none text-sm w-full"
                  rows={3}
                  placeholder="Let them know why the reservation was rejected…"
                  value={rejectMsg}
                  onChange={(e) => setRejectMsg(e.target.value)}
                  autoFocus
                />
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => setRejectForm(false)} className="btn-secondary flex-1 py-2 text-sm">Cancel</button>
                <button
                  type="button"
                  onClick={() => { onReject(rejectMsg); setRejectForm(false); }}
                  className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-bonfire hover:bg-bonfire/90 text-white px-4 py-2 text-sm font-semibold transition-colors"
                >
                  <XCircle size={13} /> Confirm Rejection
                </button>
              </div>
            </div>
          )}

          {/* Submitted at */}
          <p className="text-[11px] text-text-secondary text-center pb-2">Submitted {res.submittedAt}</p>
        </div>
      </div>
    </>
  );
}

// ─── Amenity Card ──────────────────────────────────────────────────────────────
function AmenityCard({
  amenity,
  onEdit,
  onToggleActive,
}: {
  amenity: MockAmenityItem;
  onEdit: (a: MockAmenityItem) => void;
  onToggleActive: (id: string) => void;
}) {
  return (
    <div className={`card overflow-hidden transition-all duration-200 ${!amenity.active ? "opacity-70" : ""}`}>
      {/* Photo */}
      <div className="h-32 bg-gradient-to-br from-gray-light to-gray-lightest flex items-center justify-center">
        {amenity.photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={amenity.photoUrl} alt={amenity.name} className="w-full h-full object-cover" />
        ) : (
          <BonfireIcon id="amenities" size={32} className="text-gray-medium" />
        )}
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <h3 className="text-sm font-bold text-text-primary leading-tight">{amenity.name}</h3>
          <div className="flex items-center gap-1 flex-shrink-0">
            <button
              type="button"
              onClick={() => onEdit(amenity)}
              className="w-7 h-7 rounded-lg hover:bg-gray-lightest flex items-center justify-center text-text-secondary hover:text-text-primary transition-colors"
            >
              <Pencil size={13} />
            </button>
            <button className="w-7 h-7 rounded-lg hover:bg-gray-lightest flex items-center justify-center text-text-secondary hover:text-bonfire transition-colors">
              <MoreHorizontal size={13} />
            </button>
          </div>
        </div>

        <p className="text-xs text-text-secondary leading-relaxed line-clamp-2 mb-3">
          {amenity.shortDescription}
        </p>

        {/* Feature pills */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {amenity.allowReservations && (
            <span className="flex items-center gap-1 text-[10px] font-semibold bg-cypress/8 text-cypress px-2 py-0.5 rounded-lg border border-cypress/20">
              <CalendarDays size={9} /> Reservations
            </span>
          )}
          {amenity.autoApprove && (
            <span className="flex items-center gap-1 text-[10px] font-semibold bg-ocean/10 text-ocean px-2 py-0.5 rounded-lg border border-ocean/20">
              <Check size={9} /> Auto-approve
            </span>
          )}
          {amenity.requiresFee && (
            <span className="flex items-center gap-1 text-[10px] font-semibold bg-amber-50 text-amber-700 px-2 py-0.5 rounded-lg border border-amber-200">
              <DollarSign size={9} /> ${amenity.feeAmount} fee
            </span>
          )}
          {amenity.requiresDeposit && (
            <span className="flex items-center gap-1 text-[10px] font-semibold bg-indigo-stroke/8 text-indigo-stroke px-2 py-0.5 rounded-lg border border-indigo-stroke/20">
              <DollarSign size={9} /> ${amenity.depositAmount} deposit
            </span>
          )}
        </div>

        {amenity.reservationCount > 0 && (
          <p className="mb-3 text-[10px] text-text-secondary">
            {amenity.reservationCount} upcoming reservation{amenity.reservationCount !== 1 ? "s" : ""}
          </p>
        )}

        {/* Active toggle — in footer with label */}
        <div className="flex items-center justify-between pt-2.5 border-t border-border-primary">
          <span className={`text-xs font-semibold ${amenity.active ? "text-cypress" : "text-text-secondary"}`}>
            {amenity.active ? "Active" : "Inactive"}
          </span>
          <BonfireToggle
            checked={amenity.active}
            onChange={() => onToggleActive(amenity.id)}
            label={amenity.active ? "Deactivate amenity" : "Activate amenity"}
          />
        </div>
      </div>
    </div>
  );
}

// ─── Amenity Edit Panel ────────────────────────────────────────────────────────
function AmenityPanel({
  amenity,
  onClose,
  onSave,
}: {
  amenity: MockAmenityItem | null;
  onClose: () => void;
  onSave: (a: MockAmenityItem) => void;
}) {
  const isNew = amenity === null;
  const [form, setForm] = useState<MockAmenityItem>(
    amenity ?? {
      id: `am${Date.now()}`,
      name: "", shortDescription: "", longDescription: "",
      active: true, allowReservations: false, autoApprove: false,
      requiresFee: false, feeAmount: 0, requiresDeposit: false, depositAmount: 0,
      bookingSlotMinutes: 60, maxAdvanceDays: 14, reservationCount: 0,
    }
  );
  const [photoPreview, setPhotoPreview] = useState<string | null>(amenity?.photoUrl ?? null);

  const onDrop = useCallback((files: File[]) => {
    const f = files[0];
    if (!f) return;
    const url = URL.createObjectURL(f);
    setPhotoPreview(url);
    setForm((p) => ({ ...p, photoUrl: url }));
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: { "image/*": [] }, maxFiles: 1 });
  const set = (k: keyof MockAmenityItem, v: unknown) => setForm((p) => ({ ...p, [k]: v }));

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]" onClick={onClose} />
      <div className="fixed right-0 top-0 z-50 h-full w-full max-w-lg bg-white shadow-modal flex flex-col animate-slide-in" role="dialog" aria-modal="true">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border-primary flex-shrink-0">
          <p className="text-sm font-bold text-text-primary">{isNew ? "New Amenity" : `Edit — ${amenity?.name}`}</p>
          <button type="button" onClick={onClose} className="w-7 h-7 rounded-lg hover:bg-gray-lightest flex items-center justify-center text-text-secondary">
            <X size={15} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {/* Active toggle */}
          <div className="flex items-center justify-between rounded-xl border border-border-primary bg-bg-base px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-text-primary">Amenity status</p>
              <p className="text-xs text-text-secondary mt-0.5">Inactive amenities are hidden from residents</p>
            </div>
            <BonfireToggle checked={form.active} onChange={(v) => set("active", v)} label="Amenity status" />
          </div>

          <div>
            <label className="label">Amenity name <span className="text-bonfire">*</span></label>
            <input className="input" placeholder="e.g. Resort Pool" value={form.name} onChange={(e) => set("name", e.target.value)} />
          </div>

          <div>
            <label className="label">Short description <span className="text-bonfire">*</span></label>
            <textarea className="input min-h-[80px] resize-none" placeholder="Brief description shown in the amenity list" value={form.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} />
          </div>

          <div>
            <label className="label">Cover photo <span className="text-text-secondary font-normal">(optional)</span></label>
            <div
              {...getRootProps()}
              className={`rounded-xl border-2 border-dashed cursor-pointer transition-colors overflow-hidden ${isDragActive ? "border-cypress bg-cypress/5" : "border-border-primary hover:border-cypress/50"}`}
            >
              <input {...getInputProps()} />
              {photoPreview ? (
                <div className="relative h-36">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photoPreview} alt="preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setPhotoPreview(null); set("photoUrl", undefined); }}
                    className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/50 text-white flex items-center justify-center"
                  >
                    <X size={11} />
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 py-6 text-text-secondary">
                  <div className="w-10 h-10 rounded-xl bg-gray-lightest flex items-center justify-center">
                    <Camera size={18} />
                  </div>
                  <p className="text-xs font-semibold">Drop photo or click to browse</p>
                  <p className="text-[10px]">Recommended: 1200 × 600 px · JPG or PNG</p>
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="label">Expanded details <span className="text-text-secondary font-normal">(optional)</span></label>
            <textarea className="input min-h-[100px] resize-none" placeholder="Full details, rules, hours, capacity — shown on the amenity detail page" value={form.longDescription ?? ""} onChange={(e) => set("longDescription", e.target.value)} />
          </div>

          <div className="border-t border-border-primary" />

          {/* Reservations */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-sm font-bold text-text-primary">Reservations</p>
                <p className="text-xs text-text-secondary mt-0.5">Allow residents to book this amenity</p>
              </div>
              <BonfireToggle checked={form.allowReservations} onChange={(v) => set("allowReservations", v)} label="Allow reservations" />
            </div>

            {form.allowReservations && (
              <div className="space-y-4 rounded-xl border border-border-primary bg-bg-base p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-start gap-2">
                    <Info size={13} className="text-text-secondary mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-text-primary">Auto-approve reservations</p>
                      <p className="text-[10px] text-text-secondary">Requests are instantly confirmed without admin review</p>
                    </div>
                  </div>
                  <BonfireToggle checked={form.autoApprove} onChange={(v) => set("autoApprove", v)} label="Auto-approve reservations" />
                </div>

                <div>
                  <label className="label">Booking slot duration</label>
                  <select className="input" value={form.bookingSlotMinutes} onChange={(e) => set("bookingSlotMinutes", Number(e.target.value))}>
                    {[30, 60, 90, 120, 180, 240].map((m) => (
                      <option key={m} value={m}>{m >= 60 ? `${m / 60} hour${m > 60 ? "s" : ""}` : `${m} minutes`}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="label">Book up to how many days in advance?</label>
                  <select className="input" value={form.maxAdvanceDays} onChange={(e) => set("maxAdvanceDays", Number(e.target.value))}>
                    {[3, 7, 14, 30, 60, 90].map((d) => <option key={d} value={d}>{d} days</option>)}
                  </select>
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-border-primary" />

          {/* Fees & Deposits */}
          <div>
            <p className="text-sm font-bold text-text-primary mb-1">Fees &amp; Deposits</p>
            <p className="text-xs text-text-secondary mb-4">Optionally require a fee and/or refundable deposit for reservations</p>
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-border-primary bg-bg-base px-4 py-3">
                <p className="text-sm font-semibold text-text-primary">Require a booking fee</p>
                <BonfireToggle checked={form.requiresFee} onChange={(v) => set("requiresFee", v)} label="Require a booking fee" />
              </div>
              {form.requiresFee && (
                <div>
                  <label className="label">Fee amount ($)</label>
                  <div className="relative">
                    <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
                    <input type="number" className="input pl-8" placeholder="75" value={form.feeAmount ?? ""} onChange={(e) => set("feeAmount", Number(e.target.value))} />
                  </div>
                </div>
              )}
              <div className="flex items-center justify-between rounded-xl border border-border-primary bg-bg-base px-4 py-3">
                <p className="text-sm font-semibold text-text-primary">Require a refundable deposit</p>
                <BonfireToggle checked={form.requiresDeposit} onChange={(v) => set("requiresDeposit", v)} label="Require a refundable deposit" />
              </div>
              {form.requiresDeposit && (
                <div>
                  <label className="label">Deposit amount ($)</label>
                  <div className="relative">
                    <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
                    <input type="number" className="input pl-8" placeholder="200" value={form.depositAmount ?? ""} onChange={(e) => set("depositAmount", Number(e.target.value))} />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 px-5 py-4 border-t border-border-primary flex-shrink-0 bg-white">
          {!isNew && (
            <button type="button" className="btn-ghost text-bonfire hover:bg-bonfire/10 gap-1.5 text-sm">
              <Trash2 size={14} /> Delete
            </button>
          )}
          <div className="flex items-center gap-3 ml-auto">
            <button type="button" onClick={onClose} className="btn-secondary text-sm">Cancel</button>
            <button
              type="button"
              onClick={() => onSave(form)}
              disabled={!form.name.trim() || !form.shortDescription.trim()}
              className="btn-primary text-sm px-6"
            >
              <Check size={14} /> {isNew ? "Create amenity" : "Save changes"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

// ─── Reservation Row ───────────────────────────────────────────────────────────
function ReservationRow({
  res,
  onClick,
  onApprove,
  onReject,
}: {
  res: MockReservation;
  onClick: () => void;
  /** When provided (pending rows), renders inline Approve / Reject buttons instead of the status pill. */
  onApprove?: () => void;
  onReject?: () => void;
}) {
  const cfg = STATUS_CONFIG[res.status];
  const hasInlineActions = res.status === "Pending" && !!onApprove && !!onReject;

  return (
    <div className="group flex items-center gap-4 px-5 py-4 hover:bg-gray-lightest/60 transition-colors border-b border-border-primary last:border-0">
      <button
        type="button"
        onClick={onClick}
        className="flex flex-1 min-w-0 items-center gap-4 text-left"
      >
        <div className="w-9 h-9 rounded-xl bg-cypress/10 flex items-center justify-center flex-shrink-0">
          <BonfireIcon id="amenities" size={16} className="text-cypress" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-sm font-semibold text-text-primary">{res.residentName}</p>
            <span className="text-xs text-text-secondary">·</span>
            <p className="text-xs text-text-secondary truncate">{res.amenityName}</p>
          </div>
          <p className="text-xs text-text-secondary mt-0.5 truncate">{res.residentAddress}</p>
        </div>

        <div className="hidden md:block flex-shrink-0 text-right">
          <p className="text-xs font-semibold text-text-primary">{res.date}</p>
          <p className="text-[10px] text-text-secondary">{res.timeSlot}</p>
        </div>
      </button>

      {(res.feeAmount || res.depositAmount) && (
        <div className="hidden lg:flex items-center gap-1 flex-shrink-0">
          {res.feeAmount && (
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border ${res.feePaid ? "bg-cypress/5 text-cypress border-cypress/20" : "bg-amber-50 text-amber-700 border-amber-200"}`}>
              ${res.feeAmount}
            </span>
          )}
        </div>
      )}

      {hasInlineActions ? (
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button
            type="button"
            onClick={onApprove}
            className="flex items-center gap-1 rounded-lg border border-cypress/30 bg-cypress/8 hover:bg-cypress/15 px-2.5 py-1 text-[11px] font-semibold text-cypress transition-colors"
          >
            <CheckCircle2 size={11} /> Approve
          </button>
          <button
            type="button"
            onClick={onReject}
            className="flex items-center gap-1 rounded-lg border border-bonfire/30 bg-bonfire/8 hover:bg-bonfire/15 px-2.5 py-1 text-[11px] font-semibold text-bonfire transition-colors"
          >
            <XCircle size={11} /> Reject
          </button>
        </div>
      ) : (
        <span className={`flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-lg border flex-shrink-0 ${cfg.bg} ${cfg.color} ${cfg.border}`}>
          {cfg.icon} {cfg.label}
        </span>
      )}

      <ChevronRight
        size={14}
        aria-hidden
        className="text-text-secondary flex-shrink-0"
      />
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function AmenitiesPage() {
  // Reservations first
  const [mainTab, setMainTab]     = useState<MainTab>("reservations");
  const [resTab, setResTab]       = useState<ReservationTab>("pending");
  const [amenities, setAmenities] = useState<MockAmenityItem[]>(MOCK_AMENITY_ITEMS);
  const [reservations, setReservations] = useState<MockReservation[]>(MOCK_RESERVATIONS);
  const [editingAmenity, setEditingAmenity]       = useState<MockAmenityItem | null | undefined>(undefined);
  const [selectedReservation, setSelectedReservation] = useState<MockReservation | undefined>();
  const [resSearch, setResSearch] = useState("");

  const toggleActive = (id: string) =>
    setAmenities((prev) => prev.map((a) => a.id === id ? { ...a, active: !a.active } : a));

  const saveAmenity = (updated: MockAmenityItem) => {
    setAmenities((prev) => {
      const idx = prev.findIndex((a) => a.id === updated.id);
      return idx >= 0 ? prev.map((a, i) => i === idx ? updated : a) : [...prev, updated];
    });
    setEditingAmenity(undefined);
  };

  const MOCK_ADMIN = "Sarah Mitchell";
  const TODAY = "Apr 13, 2026";

  const approveReservation = (id: string) => {
    const updated = reservations.map((r) =>
      r.id === id ? { ...r, status: "Approved" as const, approvedBy: MOCK_ADMIN, actionDate: TODAY } : r
    );
    setReservations(updated);
    if (selectedReservation?.id === id) {
      setSelectedReservation(updated.find((r) => r.id === id));
    }
  };

  const rejectReservation = (id: string) => {
    const updated = reservations.map((r) =>
      r.id === id ? { ...r, status: "Rejected" as const, rejectedBy: MOCK_ADMIN, actionDate: TODAY } : r
    );
    setReservations(updated);
    if (selectedReservation?.id === id) {
      setSelectedReservation(updated.find((r) => r.id === id));
    }
  };

  const filteredReservations = reservations.filter((r) => {
    const matchTab =
      resTab === "pending"   ? r.status === "Pending"   :
      resTab === "approved"  ? r.status === "Approved"  :
      resTab === "completed" ? r.status === "Completed" :
      r.status === "Rejected";
    const q = resSearch.toLowerCase();
    return matchTab && (!q || r.residentName.toLowerCase().includes(q) || r.amenityName.toLowerCase().includes(q));
  });

  const pendingCount = reservations.filter((r) => r.status === "Pending").length;

  const approveAllVisiblePending = () => {
    const ids = new Set(filteredReservations.filter((r) => r.status === "Pending").map((r) => r.id));
    if (ids.size === 0) return;
    const updated = reservations.map((r) =>
      ids.has(r.id)
        ? { ...r, status: "Approved" as const, approvedBy: MOCK_ADMIN, actionDate: TODAY }
        : r
    );
    setReservations(updated);
    if (selectedReservation && ids.has(selectedReservation.id)) {
      setSelectedReservation(updated.find((r) => r.id === selectedReservation.id));
    }
  };

  return (
    <div>
      <Topbar title="Amenities" />

      <main className="p-6 space-y-5 max-w-6xl">
        {/* Summary stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard icon={<BonfireIcon id="amenities" size={16} />} tone="cypress" label="Total amenities"   value={amenities.length} />
          <StatCard icon={<CheckCircle2 size={16} />}                tone="emerald" label="Active"            value={amenities.filter((a) => a.active).length} />
          <StatCard icon={<Clock size={16} />}                       tone="amber"   label="Pending requests"  value={pendingCount} alert={pendingCount > 0} />
          <StatCard icon={<CalendarClock size={16} />}               tone="indigo"  label="With reservations" value={amenities.filter((a) => a.allowReservations).length} />
        </div>

        {/* Main tabs — Reservations first */}
        <div className="flex items-center gap-1 border-b border-border-primary w-fit">
          {(["reservations", "amenities"] as MainTab[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setMainTab(t)}
              className={`relative px-4 py-2.5 text-sm font-semibold capitalize transition-colors ${
                mainTab === t ? "text-text-primary" : "text-text-secondary hover:text-text-primary"
              }`}
            >
              {t === "reservations" ? "Reservations" : "Amenities"}
              {t === "reservations" && pendingCount > 0 && (
                <span className="ml-1.5 text-[10px] font-bold bg-bonfire text-white rounded-lg px-1.5 py-0.5">{pendingCount}</span>
              )}
              {mainTab === t && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-cypress rounded-full" />}
            </button>
          ))}
        </div>

        {/* ── Reservations tab ── */}
        {mainTab === "reservations" && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 flex-wrap">
              {/* Sub-tabs */}
              <div className="flex bg-gray-lightest rounded-xl p-0.5 gap-0.5">
                {([
                  { key: "pending",   label: "Pending",   count: reservations.filter((r) => r.status === "Pending").length },
                  { key: "approved",  label: "Approved",  count: reservations.filter((r) => r.status === "Approved").length },
                  { key: "completed", label: "Completed", count: reservations.filter((r) => r.status === "Completed").length },
                  { key: "rejected",  label: "Rejected",  count: reservations.filter((r) => r.status === "Rejected").length },
                ] as const).map(({ key, label, count }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setResTab(key)}
                    className={`px-3 py-1.5 rounded-[10px] text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                      resTab === key ? "bg-white shadow-card text-text-primary" : "text-text-secondary hover:text-text-primary"
                    }`}
                  >
                    {label}
                    {count > 0 && (
                      <span className={`text-[10px] font-bold rounded-lg px-1.5 py-0.5 ${
                        key === "pending" ? "bg-amber-100 text-amber-700" : "bg-gray-light text-text-secondary"
                      }`}>
                        {count}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              <div className="relative flex-1 max-w-xs ml-auto">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
                <input
                  className="input pl-8 py-2 text-sm"
                  placeholder="Search by resident or amenity…"
                  value={resSearch}
                  onChange={(e) => setResSearch(e.target.value)}
                />
              </div>
            </div>

            {resTab === "pending" && filteredReservations.length > 0 && (
              <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
                <AlertTriangle size={14} className="text-amber-600 flex-shrink-0" />
                <p className="text-sm text-amber-800 flex-1">
                  <span className="font-semibold">{filteredReservations.length} reservation{filteredReservations.length !== 1 ? "s" : ""}</span> awaiting your approval.
                </p>
                <button
                  type="button"
                  onClick={approveAllVisiblePending}
                  className="flex items-center gap-1.5 rounded-lg bg-cypress hover:bg-cypress/90 text-white px-3 py-1.5 text-xs font-semibold transition-colors flex-shrink-0"
                >
                  <CheckCircle2 size={12} /> Approve all
                </button>
              </div>
            )}

            <div className="card overflow-hidden">
              {filteredReservations.length === 0 ? (
                <div className="py-14 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-cypress/10 flex items-center justify-center mx-auto mb-3">
                    <CalendarClock size={22} className="text-cypress" />
                  </div>
                  <p className="text-sm font-semibold text-text-primary">No {resTab} reservations</p>
                </div>
              ) : (
                filteredReservations.map((r) => (
                  <ReservationRow
                    key={r.id}
                    res={r}
                    onClick={() => setSelectedReservation(r)}
                    onApprove={resTab === "pending" ? () => approveReservation(r.id) : undefined}
                    onReject={resTab === "pending" ? () => rejectReservation(r.id) : undefined}
                  />
                ))
              )}
            </div>
          </div>
        )}

        {/* ── Amenities tab ── */}
        {mainTab === "amenities" && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <p className="text-sm font-semibold text-text-secondary">
                {amenities.filter((a) => a.active).length} active · {amenities.filter((a) => !a.active).length} inactive
              </p>
              <button
                type="button"
                onClick={() => setEditingAmenity(null)}
                className="ml-auto btn-primary text-sm gap-1.5"
              >
                <Plus size={14} /> Add Amenity
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {amenities.map((a) => (
                <AmenityCard key={a.id} amenity={a} onEdit={setEditingAmenity} onToggleActive={toggleActive} />
              ))}
              <button
                type="button"
                onClick={() => setEditingAmenity(null)}
                className="rounded-2xl border-2 border-dashed border-cypress/40 bg-cypress/3 hover:bg-cypress/8 hover:border-cypress/60 transition-colors flex flex-col items-center justify-center gap-2 min-h-[220px] text-cypress/70 hover:text-cypress"
              >
                <div className="w-10 h-10 rounded-xl bg-cypress/10 flex items-center justify-center">
                  <Plus size={20} />
                </div>
                <span className="text-sm font-semibold">Add Amenity</span>
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Edit / Create panel */}
      {editingAmenity !== undefined && (
        <AmenityPanel
          amenity={editingAmenity}
          onClose={() => setEditingAmenity(undefined)}
          onSave={saveAmenity}
        />
      )}

      {/* Reservation detail panel */}
      {selectedReservation && (
        <ReservationDetailPanel
          res={selectedReservation}
          allReservations={reservations}
          onClose={() => setSelectedReservation(undefined)}
          onApprove={() => approveReservation(selectedReservation.id)}
          onReject={() => rejectReservation(selectedReservation.id)}
        />
      )}
    </div>
  );
}
