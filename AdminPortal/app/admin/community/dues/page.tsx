"use client";

import { useState, useMemo, useCallback } from "react";
import { Topbar } from "@/components/dashboard/Topbar";
import { StatCard } from "@/components/dashboard/StatCard";
import { MOCK_COMMUNITY_RESIDENCES } from "@/lib/mock-data";
import {
  BONFIRE_IN_APP_PAYMENT_FEES_COPY,
  BONFIRE_IN_APP_PAYMENT_FEES_COPY_SHORT,
  bonfireAchProcessingFeeUsd,
  bonfireCardProcessingFeeUsd,
} from "@/lib/payment-processing-fees";
import { BonfireIcon } from "@/components/ui/BonfireIcon";
import {
  Plus, X, Check, Search, ChevronDown, ChevronRight,
  CalendarDays, DollarSign, Users, AlertCircle, CheckCircle2,
  MoreHorizontal, Edit3, Eye, Receipt, Building2, TrendingUp,
  Info, Upload, Clock, CreditCard, Landmark, Image as ImageIcon,
  Trash2, ArrowRight
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type PaymentTerms = "yearly" | "quarterly" | "monthly" | "lump-sum";
type FeeHandling = "absorb" | "add-on";
type ReminderOption = "none" | "15" | "5" | "1";

interface LateFee {
  enabled: boolean;
  daysLate: string;
  feeAmount: string;
}

interface PaymentRecord {
  residenceId: string;
  status: "paid" | "unpaid" | "partial" | "late";
  paidDate?: string;
  paidAmount?: number;
  lateFeeApplied?: number;
}

interface DuesItem {
  id: string;
  type: "dues" | "assessment";
  name: string;
  amount: number;
  terms: PaymentTerms;
  dueDate: string;
  notifyDate: string;
  reminders: ReminderOption[];
  feeHandling: FeeHandling;
  lateFees: LateFee[];
  residenceIds: Set<string>;
  payments: PaymentRecord[];
  // Assessment-only
  description?: string;
  imageUrl?: string;
  status: "active" | "upcoming" | "closed";
  year?: number;
}

// ─── Mock data ────────────────────────────────────────────────────────────────

const ALL_HOME_IDS = new Set(MOCK_COMMUNITY_RESIDENCES.map((h) => h.id));

const INITIAL_DUES: DuesItem[] = [
  {
    id: "d1",
    type: "dues",
    name: "Mills Farm HOA 2025 Dues",
    amount: 1475,
    terms: "yearly",
    dueDate: "2025-01-15",
    notifyDate: "2024-12-15",
    reminders: ["15", "5"],
    feeHandling: "absorb",
    lateFees: [
      { enabled: true,  daysLate: "30", feeAmount: "50"  },
      { enabled: false, daysLate: "60", feeAmount: ""    },
      { enabled: false, daysLate: "90", feeAmount: ""    },
    ],
    residenceIds: ALL_HOME_IDS,
    payments: MOCK_COMMUNITY_RESIDENCES.map((home, i) => ({
      residenceId: home.id,
      status: i < 14 ? "paid" : i < 16 ? "late" : "unpaid",
      paidDate: i < 14 ? `Feb ${(i % 14) + 1}, 2025` : undefined,
      paidAmount: i < 14 ? 1475 : undefined,
    })),
    status: "active",
    year: 2025,
  },
  {
    id: "d2",
    type: "assessment",
    name: "Pool Special Assessment",
    amount: 2000,
    terms: "lump-sum",
    dueDate: "2026-03-15",
    notifyDate: "2026-02-01",
    reminders: ["15"],
    feeHandling: "absorb",
    lateFees: [
      { enabled: true,  daysLate: "30", feeAmount: "50"  },
      { enabled: false, daysLate: "60", feeAmount: ""    },
      { enabled: false, daysLate: "90", feeAmount: ""    },
    ],
    residenceIds: ALL_HOME_IDS,
    payments: MOCK_COMMUNITY_RESIDENCES.map((home, i) => ({
      residenceId: home.id,
      status: i < 9 ? "paid" : "unpaid",
      paidDate: i < 9 ? `Mar ${i + 1}, 2026` : undefined,
      paidAmount: i < 9 ? 2000 : undefined,
    })),
    status: "active",
    description: "This special assessment covers the complete renovation of our community pool — including resurfacing, new filtration, and updated safety features.",
    imageUrl: "https://images.unsplash.com/photo-1586015555751-63bb77f4322a?w=800&auto=format&fit=crop",
  },
  {
    id: "d3",
    type: "dues",
    name: "Mills Farm HOA 2026 Dues",
    amount: 1475,
    terms: "yearly",
    dueDate: "2026-01-15",
    notifyDate: "2025-12-15",
    reminders: ["15", "5"],
    feeHandling: "absorb",
    lateFees: [
      { enabled: true,  daysLate: "30", feeAmount: "50"  },
      { enabled: false, daysLate: "60", feeAmount: ""    },
      { enabled: false, daysLate: "90", feeAmount: ""    },
    ],
    residenceIds: ALL_HOME_IDS,
    payments: MOCK_COMMUNITY_RESIDENCES.map((home) => ({
      residenceId: home.id,
      status: "unpaid",
    })),
    status: "upcoming",
    year: 2026,
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const TERMS_LABELS: Record<PaymentTerms, string> = {
  yearly: "Yearly",
  quarterly: "Quarterly",
  monthly: "Monthly",
  "lump-sum": "One-Time",
};

function fmt(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
}

function fmtDate(iso: string) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function calcTermAmount(annual: number, terms: PaymentTerms) {
  if (terms === "quarterly") return annual / 4;
  if (terms === "monthly") return annual / 12;
  return annual;
}

function paidStats(item: DuesItem) {
  const paid = item.payments.filter((p) => p.status === "paid" || p.status === "partial").length;
  const total = item.payments.length;
  const collected = item.payments.reduce((s, p) => s + (p.paidAmount ?? 0), 0);
  return { paid, total, collected, pct: total ? (paid / total) * 100 : 0 };
}

const PAYMENT_STATUS_CONFIG = {
  paid:    { label: "Paid",    bg: "bg-cypress/10", text: "text-cypress",      border: "border-cypress/20" },
  unpaid:  { label: "Unpaid",  bg: "bg-gray-lightest", text: "text-text-secondary", border: "border-gray-light" },
  partial: { label: "Partial", bg: "bg-amber-50",   text: "text-amber-700",   border: "border-amber-200" },
  late:    { label: "Late",    bg: "bg-bonfire/10", text: "text-bonfire",      border: "border-bonfire/20" },
};

// ─── Progress Ring ────────────────────────────────────────────────────────────

function ProgressRing({ pct, size = 52 }: { pct: number; size?: number }) {
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth="6" className="stroke-gray-lightest" />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth="6" strokeDasharray={`${dash} ${circ}`} strokeLinecap="round" className="stroke-cypress transition-all duration-700" />
    </svg>
  );
}

// ─── Dues/Assessment Card ─────────────────────────────────────────────────────

function DuesCard({ item, onView, onEdit }: { item: DuesItem; onView: () => void; onEdit: () => void }) {
  const { paid, total, collected, pct } = paidStats(item);
  const unpaid = total - paid;
  const isUpcoming = item.status === "upcoming";

  return (
    <div className={`card overflow-hidden transition-shadow hover:shadow-card-hover ${isUpcoming ? "border-dashed" : ""}`}>
      {/* Header */}
      <div className="px-5 pt-4 pb-3 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
            item.type === "dues" ? "bg-cypress/10 text-cypress" : "bg-ocean/20 text-ocean"
          }`}>
            {item.type === "dues" ? <BonfireIcon id="dues" size={18} /> : <Receipt size={18} />}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-text-primary truncate">{item.name}</p>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs text-text-secondary">{TERMS_LABELS[item.terms]} · {fmt(item.amount)}</span>
              {isUpcoming && (
                <span className="text-[10px] font-bold bg-amber-100 text-amber-700 border border-amber-200 px-1.5 py-0.5 rounded-lg flex items-center gap-0.5">
                  <Clock size={8} /> Upcoming
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            type="button"
            onClick={onEdit}
            className="flex items-center gap-1 text-xs font-semibold text-text-secondary hover:text-text-primary hover:bg-gray-lightest rounded-lg px-2 py-1 transition-colors"
          >
            <Edit3 size={11} /> Edit
          </button>
          <button
            type="button"
            onClick={onView}
            className="flex items-center gap-1 text-xs font-semibold text-cypress hover:bg-cypress/8 rounded-lg px-2 py-1 transition-colors"
          >
            View <ChevronRight size={12} />
          </button>
        </div>
      </div>

      {/* Stats */}
      {!isUpcoming ? (
        <div className="px-5 pb-4 flex items-center gap-5 border-t border-border-primary pt-4">
          <div className="relative flex-shrink-0">
            <ProgressRing pct={pct} size={56} />
            <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-cypress">
              {Math.round(pct)}%
            </span>
          </div>
          <div className="flex-1 grid grid-cols-2 gap-x-6 gap-y-1">
            <div>
              <p className="text-xs text-text-secondary">Paid</p>
              <p className="text-sm font-bold text-text-primary">{paid} <span className="text-text-secondary font-normal text-xs">/ {total}</span></p>
            </div>
            <div>
              <p className="text-xs text-text-secondary">Collected</p>
              <p className="text-sm font-bold text-cypress">{fmt(collected)}</p>
            </div>
            {unpaid > 0 && (
              <div>
                <p className="text-xs text-text-secondary">Outstanding</p>
                <p className="text-sm font-bold text-bonfire">{unpaid} unpaid</p>
              </div>
            )}
            <div>
              <p className="text-xs text-text-secondary">Due date</p>
              <p className="text-sm font-bold text-text-primary">{fmtDate(item.dueDate)}</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="px-5 pb-4 border-t border-border-primary pt-4">
          <p className="text-xs text-text-secondary leading-relaxed">
            {fmt(item.amount)} due by <span className="font-semibold text-text-primary">{fmtDate(item.dueDate)}</span>.
            Households will be notified on {fmtDate(item.notifyDate)}.
          </p>
          <button type="button" onClick={onEdit} className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-cypress hover:underline">
            <Edit3 size={11} /> Edit details before sending
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Checkbox helper ──────────────────────────────────────────────────────────

function Checkbox({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <label className="flex items-center gap-2.5 cursor-pointer select-none">
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
          checked ? "bg-cypress border-cypress" : "border-gray-medium hover:border-cypress"
        }`}
      >
        {checked && <Check size={11} className="text-white" />}
      </button>
      {label && <span className="text-sm text-text-primary">{label}</span>}
    </label>
  );
}

function Radio({ checked, onChange, label }: { checked: boolean; onChange: () => void; label?: string }) {
  return (
    <label className="flex items-center gap-2.5 cursor-pointer select-none">
      <button
        type="button"
        role="radio"
        aria-checked={checked}
        onClick={onChange}
        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
          checked ? "border-cypress" : "border-gray-medium hover:border-cypress"
        }`}
      >
        {checked && <div className="w-2.5 h-2.5 rounded-full bg-cypress" />}
      </button>
      {label && <span className="text-sm text-text-primary">{label}</span>}
    </label>
  );
}

// ─── Section divider ──────────────────────────────────────────────────────────

function SectionDivider({ label, tooltip }: { label: string; tooltip?: string }) {
  return (
    <div className="flex items-center gap-2 pt-1">
      <p className="text-xs font-bold text-text-secondary uppercase tracking-wide">{label}</p>
      {tooltip && (
        <div className="group relative">
          <Info size={12} className="text-text-secondary cursor-help" />
          <div className="absolute bottom-full left-0 mb-1.5 z-30 hidden group-hover:block w-60 rounded-xl bg-text-primary text-white text-xs px-3 py-2 shadow-lg">
            {tooltip}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Late Fee Row ──────────────────────────────────────────────────────────────

function LateFeeRow({
  num, fee, baseAmount, onChange,
}: {
  num: number;
  fee: LateFee;
  baseAmount: number;
  onChange: (f: LateFee) => void;
}) {
  const total = fee.enabled && fee.feeAmount
    ? baseAmount + parseFloat(fee.feeAmount || "0")
    : null;
  return (
    <div className="flex items-start gap-3">
      <div className="mt-1">
        <Checkbox checked={fee.enabled} onChange={(v) => onChange({ ...fee, enabled: v })} />
      </div>
      <div className={`flex-1 space-y-2 transition-opacity ${fee.enabled ? "" : "opacity-40 pointer-events-none"}`}>
        <p className="text-xs font-semibold text-text-primary">Late Fee {num}</p>
        <div className="flex items-start gap-2">
          <div className="flex-1">
            <label className="text-[10px] font-semibold text-text-secondary uppercase tracking-wide">Days late</label>
            <input
              type="number"
              className="input py-2 mt-1 text-sm"
              placeholder="30"
              value={fee.daysLate}
              onChange={(e) => onChange({ ...fee, daysLate: e.target.value })}
            />
          </div>
          <div className="flex-1">
            <label className="text-[10px] font-semibold text-text-secondary uppercase tracking-wide">Fee amount</label>
            <div className="relative mt-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary text-sm">$</span>
              <input
                type="number"
                className="input py-2 pl-7 text-sm"
                placeholder="50.00"
                value={fee.feeAmount}
                onChange={(e) => onChange({ ...fee, feeAmount: e.target.value })}
              />
            </div>
          </div>
          <div className="flex-1">
            <label className="text-[10px] font-semibold text-text-secondary uppercase tracking-wide">Total due</label>
            <div className="rounded-xl border border-border-primary bg-gray-lightest px-3 py-2 mt-1 text-sm text-text-secondary">
              {total ? fmt(total) : "—"}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Residence selector (dues & assessments bill the household) ───────────────

function ResidenceSelector({
  selected, onChange,
}: { selected: Set<string>; onChange: (s: Set<string>) => void }) {
  const [search, setSearch] = useState("");
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return MOCK_COMMUNITY_RESIDENCES.filter((h) =>
      !q
      || h.address.toLowerCase().includes(q)
      || h.unit.toLowerCase().includes(q)
      || h.primaryContactName.toLowerCase().includes(q)
    );
  }, [search]);
  const allSelected = filtered.every((h) => selected.has(h.id));
  function toggleAll() {
    const next = new Set(selected);
    if (allSelected) filtered.forEach((h) => next.delete(h.id));
    else filtered.forEach((h) => next.add(h.id));
    onChange(next);
  }
  function toggle(id: string) {
    const next = new Set(selected);
    next.has(id) ? next.delete(id) : next.add(id);
    onChange(next);
  }
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
          <input className="input pl-9 py-2 text-sm" placeholder="Search residences…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <span className="text-xs font-semibold text-cypress">{selected.size} selected</span>
      </div>
      <div className="rounded-2xl border border-border-primary overflow-hidden">
        <div className="flex items-center gap-3 px-3 py-2.5 bg-bg-base border-b border-border-primary">
          <button type="button" onClick={toggleAll} className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${allSelected && filtered.length > 0 ? "bg-cypress border-cypress" : "border-gray-light hover:border-cypress"}`}>
            {allSelected && filtered.length > 0 && <Check size={9} className="text-white" />}
          </button>
          <span className="text-xs font-bold text-text-secondary uppercase tracking-wide">Residence · {filtered.length}</span>
        </div>
        <div className="max-h-44 overflow-y-auto divide-y divide-border-primary">
          {filtered.map((h, idx) => {
            const colors = ["bg-cypress/15 text-cypress", "bg-ocean/15 text-ocean", "bg-indigo-stroke/15 text-indigo-stroke", "bg-amber-100 text-amber-700", "bg-bonfire/10 text-bonfire"];
            const checked = selected.has(h.id);
            return (
              <div key={h.id} onClick={() => toggle(h.id)} className={`flex items-center gap-3 px-3 py-2.5 cursor-pointer transition-colors ${checked ? "bg-cypress/[0.03]" : "hover:bg-gray-lightest/50"}`}>
                <div className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${checked ? "bg-cypress border-cypress" : "border-gray-light"}`}>
                  {checked && <Check size={9} className="text-white" />}
                </div>
                <div className={`w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0 ${colors[idx % colors.length]}`}>
                  <Building2 size={14} />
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
  );
}

// ─── Create/Edit Dues Panel ───────────────────────────────────────────────────

function DuesPanel({
  item, type, onClose, onSave,
}: {
  item?: DuesItem;
  type: "dues" | "assessment";
  onClose: () => void;
  onSave: (item: DuesItem) => void;
}) {
  const isDues = type === "dues";
  const [name, setName]           = useState(item?.name ?? "");
  const [amount, setAmount]       = useState(item ? String(item.amount) : "");
  const [terms, setTerms]         = useState<PaymentTerms>(item?.terms ?? (isDues ? "yearly" : "lump-sum"));
  const [dueDate, setDueDate]     = useState(item?.dueDate ?? "");
  const [notifyDate, setNotifyDate] = useState(item?.notifyDate ?? "");
  const [reminders, setReminders] = useState<Set<ReminderOption>>(new Set(item?.reminders ?? []));
  const [feeHandling, setFeeHandling] = useState<FeeHandling>(item?.feeHandling ?? "absorb");
  const [lateFees, setLateFees]   = useState<LateFee[]>(item?.lateFees ?? [
    { enabled: false, daysLate: "30", feeAmount: "" },
    { enabled: false, daysLate: "60", feeAmount: "" },
    { enabled: false, daysLate: "90", feeAmount: "" },
  ]);
  const [description, setDescription] = useState(item?.description ?? "");
  const [selected, setSelected]   = useState<Set<string>>(
    item?.residenceIds ?? new Set(MOCK_COMMUNITY_RESIDENCES.map((h) => h.id))
  );

  const amtNum = parseFloat(amount) || 0;
  const termAmt = calcTermAmount(amtNum, terms);

  function toggleReminder(r: ReminderOption) {
    const next = new Set(reminders);
    next.has(r) ? next.delete(r) : next.add(r);
    setReminders(next);
  }

  const isValid = name.trim().length > 0 && amtNum > 0 && dueDate.length > 0 && selected.size > 0;

  function handleSave() {
    const mergedPayments = Array.from(selected).map((id) => {
      const existing = item?.payments.find((p) => p.residenceId === id);
      return existing ?? { residenceId: id, status: "unpaid" as const };
    });
    const base: DuesItem = {
      id: item?.id ?? `d${Date.now()}`,
      type,
      name: name.trim(),
      amount: amtNum,
      terms,
      dueDate,
      notifyDate,
      reminders: Array.from(reminders) as ReminderOption[],
      feeHandling,
      lateFees,
      residenceIds: selected,
      payments: mergedPayments,
      status: item?.status ?? "upcoming",
      description: description || undefined,
      year: item?.year,
      imageUrl: item?.imageUrl,
    };
    onSave(base);
    onClose();
  }

  const termOptions: { value: PaymentTerms; label: string }[] = isDues
    ? [
        { value: "yearly",    label: `Yearly — one payment of ${fmt(amtNum || 0)}` },
        { value: "quarterly", label: `Quarterly — four payments of ${fmt(amtNum / 4 || 0)}` },
        { value: "monthly",   label: `Monthly — twelve payments of ${fmt(amtNum / 12 || 0)}` },
      ]
    : [
        { value: "lump-sum",  label: `One-time — one payment of ${fmt(amtNum || 0)}` },
        { value: "quarterly", label: `Quarterly — four payments of ${fmt(amtNum / 4 || 0)}` },
        { value: "monthly",   label: `Monthly — twelve payments of ${fmt(amtNum / 12 || 0)}` },
      ];

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]" onClick={onClose} />
      <div className="fixed right-0 top-0 z-50 h-full w-full max-w-xl bg-white shadow-modal flex flex-col animate-slide-in" role="dialog" aria-modal="true">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border-primary flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${isDues ? "bg-cypress/10 text-cypress" : "bg-ocean/20 text-ocean"}`}>
              {isDues ? <BonfireIcon id="dues" size={16} /> : <Receipt size={16} />}
            </div>
            <p className="text-sm font-bold text-text-primary">
              {item ? "Edit" : "New"} {isDues ? "Dues" : "Assessment"}
            </p>
          </div>
          <button type="button" onClick={onClose} className="w-7 h-7 rounded-lg hover:bg-gray-lightest flex items-center justify-center text-text-secondary">
            <X size={15} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-border-primary">

          {/* ── Amount ── */}
          <div className="px-5 py-5 space-y-4">
            <SectionDivider label={isDues ? "Dues details" : "Assessment details"} />
            {!isDues && (
              <div>
                <label className="label">Assessment name <span className="text-bonfire">*</span></label>
                <input className="input" placeholder="e.g. Pool Special Assessment" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
            )}
            {isDues && (
              <div>
                <label className="label">Dues name <span className="text-bonfire">*</span></label>
                <input className="input" placeholder="e.g. Mills Farm HOA 2026 Dues" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
            )}
            <div>
              <label className="label">Annual dues amount <span className="text-bonfire">*</span></label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary font-semibold">$</span>
                <input type="number" className="input pl-8" placeholder="1,475.00" value={amount} onChange={(e) => setAmount(e.target.value)} />
              </div>
            </div>

            {/* Payment terms */}
            <div>
              <label className="label">Payment terms</label>
              <div className="space-y-2.5 mt-1">
                {termOptions.map((opt) => (
                  <Radio key={opt.value} checked={terms === opt.value} onChange={() => setTerms(opt.value)} label={opt.label} />
                ))}
              </div>
            </div>
          </div>

          {/* ── Dates ── */}
          <div className="px-5 py-5 space-y-4">
            <SectionDivider
              label="Due date"
              tooltip="The date each residence must submit payment. This repeats with the terms you selected."
            />
            <p className="text-xs text-text-secondary leading-relaxed">
              {isDues
                ? "Select the start date for when each billed residence must submit the first payment. This will repeat each year with the terms you selected."
                : "Select when each billed residence must submit payment for this assessment."}
            </p>
            <div>
              <label className="label">First payment due date <span className="text-bonfire">*</span></label>
              <div className="relative">
                <CalendarDays size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
                <input type="date" className="input pl-9 text-sm" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </div>
            </div>

            <SectionDivider
              label="Notification date"
              tooltip="The date households are notified of the upcoming payment. Typically 30 days before the due date."
            />
            <p className="text-xs text-text-secondary leading-relaxed">
              Once dues are communicated to each residence, the next cycle opens for editing.
            </p>
            <div>
              <label className="label">Notification date</label>
              <div className="relative">
                <CalendarDays size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
                <input type="date" className="input pl-9 text-sm" value={notifyDate} onChange={(e) => setNotifyDate(e.target.value)} />
              </div>
            </div>

            {/* Reminders */}
            <div>
              <label className="label">Payment reminders</label>
              <div className="flex items-center gap-5 mt-1">
                {(["none", "15", "5", "1"] as const).map((r) => {
                  const label = r === "none" ? "None" : r === "1" ? "1 Day" : `${r} Days`;
                  const checked = r === "none" ? reminders.size === 0 : reminders.has(r);
                  return (
                    <Checkbox
                      key={r}
                      checked={checked}
                      onChange={() => {
                        if (r === "none") setReminders(new Set());
                        else toggleReminder(r);
                      }}
                      label={label}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* ── Processing Fees ── */}
          <div className="px-5 py-5 space-y-4">
            <SectionDivider label="Processing fees" />
            <p className="text-xs text-text-secondary leading-relaxed">{BONFIRE_IN_APP_PAYMENT_FEES_COPY}</p>
            <div className="space-y-4">
              <div
                onClick={() => setFeeHandling("absorb")}
                className={`flex items-start gap-3 rounded-2xl border p-3.5 cursor-pointer transition-colors ${feeHandling === "absorb" ? "border-cypress/40 bg-cypress/5" : "border-border-primary hover:bg-gray-lightest/50"}`}
              >
                <div className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${feeHandling === "absorb" ? "border-cypress" : "border-gray-medium"}`}>
                  {feeHandling === "absorb" && <div className="w-2.5 h-2.5 rounded-full bg-cypress" />}
                </div>
                <div>
                  <p className="text-sm font-semibold text-text-primary">Absorb in dues payment</p>
                  <p className="text-xs text-text-secondary mt-0.5 leading-relaxed">
                    Household pays only the set amount. The association nets the payment minus processor fees
                    {amtNum > 0
                      ? ` — about ${fmt(amtNum - bonfireAchProcessingFeeUsd(amtNum))} after a typical ACH payment, or ${fmt(amtNum - bonfireCardProcessingFeeUsd(amtNum))} after a card payment, when the household pays ${fmt(amtNum)}.`
                      : " (examples appear after you enter an amount)."}
                  </p>
                </div>
              </div>
              <div
                onClick={() => setFeeHandling("add-on")}
                className={`flex items-start gap-3 rounded-2xl border p-3.5 cursor-pointer transition-colors ${feeHandling === "add-on" ? "border-cypress/40 bg-cypress/5" : "border-border-primary hover:bg-gray-lightest/50"}`}
              >
                <div className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${feeHandling === "add-on" ? "border-cypress" : "border-gray-medium"}`}>
                  {feeHandling === "add-on" && <div className="w-2.5 h-2.5 rounded-full bg-cypress" />}
                </div>
                <div>
                  <p className="text-sm font-semibold text-text-primary">Add on top of dues payment</p>
                  <p className="text-xs text-text-secondary mt-0.5 leading-relaxed">
                    Household pays the set amount plus Stripe fees at checkout (card or ACH). The community receives the
                    full billed amount{amtNum > 0 ? ` (${fmt(amtNum)} before any late fees).` : " once you enter an amount."}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* ── Late Fees ── */}
          <div className="px-5 py-5 space-y-4">
            <SectionDivider
              label="Late fees"
              tooltip="Add up to 3 escalating late fees for payments not made on time. Each adds onto the original amount."
            />
            <p className="text-xs text-text-secondary leading-relaxed">
              Add up to three late fees for payments not submitted on time.
            </p>
            <div className="space-y-5">
              {lateFees.map((fee, i) => (
                <LateFeeRow
                  key={i}
                  num={i + 1}
                  fee={fee}
                  baseAmount={termAmt}
                  onChange={(f) => setLateFees((prev) => prev.map((lf, j) => j === i ? f : lf))}
                />
              ))}
            </div>
          </div>

          {/* ── Assessment details (assessment only) ── */}
          {!isDues && (
            <div className="px-5 py-5 space-y-4">
              <SectionDivider label="Household-facing content" tooltip="This is what members at each residence see in the app when viewing this assessment." />
              <p className="text-xs text-text-secondary leading-relaxed">
                Add a description so households understand what this assessment is for.
              </p>
              <div>
                <label className="label">Description</label>
                <textarea className="input resize-none min-h-[90px] text-sm" placeholder="Explain the assessment to your community…" value={description} onChange={(e) => setDescription(e.target.value)} />
              </div>
              <div>
                <label className="label">Image (optional)</label>
                <div className="border-2 border-dashed border-cypress/30 rounded-2xl bg-cypress/5 hover:border-cypress/60 hover:bg-cypress/10 transition-colors cursor-pointer p-6 text-center">
                  <ImageIcon size={22} className="text-cypress mx-auto mb-2" />
                  <p className="text-sm font-bold text-cypress">Choose photo to upload</p>
                  <p className="text-xs text-text-secondary mt-1">JPG or PNG, max 5 MB</p>
                </div>
              </div>
            </div>
          )}

          {/* ── Recipients ── */}
          <div className="px-5 py-5 space-y-3">
            <SectionDivider label="Assign to residences" />
            <ResidenceSelector selected={selected} onChange={setSelected} />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-t border-border-primary bg-white flex-shrink-0">
          <p className="text-xs text-text-secondary">{selected.size} residence{selected.size !== 1 ? "s" : ""} assigned</p>
          <div className="flex items-center gap-3">
            <button type="button" onClick={onClose} className="btn-secondary text-sm">Cancel</button>
            <button type="button" onClick={handleSave} disabled={!isValid} className="btn-primary text-sm px-5 disabled:opacity-50 disabled:cursor-not-allowed">
              {item ? "Save changes" : `Create ${isDues ? "Dues" : "Assessment"}`}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

// ─── Payment Details Panel ────────────────────────────────────────────────────

function PaymentDetailsPanel({ item, onClose }: { item: DuesItem; onClose: () => void }) {
  const [tab, setTab] = useState<"unpaid" | "paid" | "late">("unpaid");
  const [search, setSearch] = useState("");

  const homeMap = useMemo(() => {
    const m: Record<string, (typeof MOCK_COMMUNITY_RESIDENCES)[number]> = {};
    MOCK_COMMUNITY_RESIDENCES.forEach((h) => { m[h.id] = h; });
    return m;
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return item.payments
      .filter((p) => {
        if (tab === "paid") return p.status === "paid" || p.status === "partial";
        if (tab === "late") return p.status === "late";
        return p.status === "unpaid";
      })
      .filter((p) => {
        if (!q) return true;
        const h = homeMap[p.residenceId];
        if (!h) return false;
        return h.address.toLowerCase().includes(q)
          || h.primaryContactName.toLowerCase().includes(q)
          || h.unit.toLowerCase().includes(q);
      });
  }, [item.payments, tab, search, homeMap]);

  const { paid, total, collected } = paidStats(item);
  const late = item.payments.filter((p) => p.status === "late").length;
  const unpaid = item.payments.filter((p) => p.status === "unpaid").length;

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]" onClick={onClose} />
      <div className="fixed right-0 top-0 z-50 h-full w-full max-w-xl bg-white shadow-modal flex flex-col animate-slide-in" role="dialog" aria-modal="true">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border-primary flex-shrink-0">
          <div>
            <p className="text-sm font-bold text-text-primary">{item.name}</p>
            <p className="text-xs text-text-secondary">{TERMS_LABELS[item.terms]} · {fmt(item.amount)}/residence · Due {fmtDate(item.dueDate)}</p>
          </div>
          <button type="button" onClick={onClose} className="w-7 h-7 rounded-lg hover:bg-gray-lightest flex items-center justify-center text-text-secondary">
            <X size={15} />
          </button>
        </div>

        {/* Summary row */}
        <div className="grid grid-cols-4 divide-x divide-border-primary border-b border-border-primary flex-shrink-0">
          {[
            { label: "Paid",       value: String(paid),    color: "text-cypress"        },
            { label: "Unpaid",     value: String(unpaid),  color: "text-text-secondary" },
            { label: "Late",       value: String(late),    color: "text-bonfire"        },
            { label: "Collected",  value: fmt(collected),  color: "text-cypress"        },
          ].map((s) => (
            <div key={s.label} className="px-4 py-3 text-center">
              <p className={`text-base font-bold ${s.color}`}>{s.value}</p>
              <p className="text-[10px] text-text-secondary">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Tabs + Search */}
        <div className="px-5 pt-4 pb-0 flex-shrink-0 space-y-3">
          <div className="flex items-center gap-1 border-b border-border-primary w-fit">
            {([
              { key: "unpaid", label: `Unpaid (${unpaid})` },
              { key: "late",   label: `Late (${late})` },
              { key: "paid",   label: `Paid (${paid})` },
            ] as const).map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`relative px-3 py-2 text-xs font-semibold transition-colors ${tab === t.key ? "text-text-primary" : "text-text-secondary hover:text-text-primary"}`}
              >
                {t.label}
                {tab === t.key && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-cypress rounded-full" />}
              </button>
            ))}
          </div>
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
            <input className="input pl-9 py-2 text-sm w-full" placeholder="Search residences…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>

        {/* Residence list */}
        <div className="flex-1 overflow-y-auto px-5 py-3 space-y-2">
          {filtered.length === 0 ? (
            <div className="py-10 text-center">
              <CheckCircle2 size={32} className="text-cypress mx-auto mb-2 opacity-40" />
              <p className="text-sm text-text-secondary">No residences in this category</p>
            </div>
          ) : (
            filtered.map((p) => {
              const h = homeMap[p.residenceId];
              if (!h) return null;
              const sc = PAYMENT_STATUS_CONFIG[p.status];
              const initColors = ["bg-cypress/15 text-cypress", "bg-ocean/15 text-ocean", "bg-indigo-stroke/15 text-indigo-stroke", "bg-amber-100 text-amber-700"];
              const idx = MOCK_COMMUNITY_RESIDENCES.findIndex((x) => x.id === h.id);
              return (
                <div key={p.residenceId} className="card px-4 py-3 flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${initColors[idx % initColors.length]}`}>
                    <Building2 size={16} className="text-current" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-text-primary truncate">{h.address}</p>
                    <p className="text-xs text-text-secondary truncate">
                      Primary: {h.primaryContactName}
                      {h.memberIds.length > 1 ? ` · ${h.memberIds.length} linked accounts` : ""}
                    </p>
                    {p.paidDate && <p className="text-xs text-cypress mt-0.5">Paid {p.paidDate}</p>}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {p.paidAmount && <span className="text-xs font-bold text-text-primary">{fmt(p.paidAmount)}</span>}
                    <span className={`text-[10px] font-bold rounded-lg px-2 py-0.5 border ${sc.bg} ${sc.text} ${sc.border}`}>{sc.label}</span>
                    <button className="w-6 h-6 rounded hover:bg-gray-lightest flex items-center justify-center text-text-secondary">
                      <MoreHorizontal size={12} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer actions */}
        <div className="px-5 py-4 border-t border-border-primary bg-white flex-shrink-0 flex items-center gap-3">
          <button type="button" className="btn-secondary text-sm gap-1.5 flex-1">
            <Users size={13} /> Remind unpaid residences
          </button>
          <button type="button" className="btn-primary text-sm gap-1.5 flex-1">
            <DollarSign size={13} /> Mark all as paid
          </button>
        </div>
      </div>
    </>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function DuesPage() {
  const [items, setItems] = useState<DuesItem[]>(INITIAL_DUES);
  const [createType, setCreateType] = useState<"dues" | "assessment" | null>(null);
  const [editItem, setEditItem] = useState<DuesItem | null>(null);
  const [viewItem, setViewItem] = useState<DuesItem | null>(null);

  const dues = items.filter((i) => i.type === "dues");
  const assessments = items.filter((i) => i.type === "assessment");

  const totalCollected = items.reduce((s, item) => s + paidStats(item).collected, 0);
  const totalUnpaid = items.reduce((s, item) => {
    const { total, paid } = paidStats(item);
    return s + (total - paid) * item.amount;
  }, 0);
  const pendingCount = items.reduce((s, item) => {
    const { total, paid } = paidStats(item);
    return s + (total - paid);
  }, 0);

  const handleSave = useCallback((updated: DuesItem) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.id === updated.id);
      if (idx >= 0) return prev.map((i, j) => j === idx ? updated : i);
      return [updated, ...prev];
    });
    setEditItem(null);
  }, []);

  return (
    <div>
      <Topbar title="Dues & Assessments" />

      <main className="p-6 space-y-5 max-w-6xl">
        {/* ── Stats ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard icon={<DollarSign size={16} />}  tone="cypress" label="Total collected"     value={fmt(totalCollected)} />
          <StatCard icon={<AlertCircle size={16} />} tone="bonfire" label="Outstanding balance" value={fmt(totalUnpaid)} alert={totalUnpaid > 0} />
          <StatCard icon={<Clock size={16} />}       tone="amber"   label="Pending payments"    value={pendingCount} alert={pendingCount > 0} />
          <StatCard icon={<Receipt size={16} />}     tone="neutral" label="Active items"        value={items.length} />
        </div>

        {/* ── Bank account callout (if not connected) ── */}
        <div className="card px-5 py-4 flex items-center gap-4 border-amber-200 bg-amber-50">
          <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0 text-amber-600">
            <Landmark size={18} />
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold text-amber-900">Connect a bank account to start collecting payments</p>
            <p className="text-xs text-amber-700 mt-0.5">
              Bonfire uses Stripe for secure payment processing. Link your community&apos;s bank account to receive dues
              payments. {BONFIRE_IN_APP_PAYMENT_FEES_COPY_SHORT}
            </p>
          </div>
          <button type="button" className="flex items-center gap-1.5 text-sm font-bold text-amber-700 hover:text-amber-900 flex-shrink-0">
            Connect via Stripe <ArrowRight size={13} />
          </button>
        </div>

        {/* ── Annual Dues ── */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-text-primary">Annual Dues</h2>
              <p className="text-xs text-text-secondary mt-0.5">Recurring yearly payments from all billed residences</p>
            </div>
            <button
              type="button"
              onClick={() => setCreateType("dues")}
              className="btn-primary text-sm py-2 gap-1.5"
            >
              <Plus size={14} /> New Dues
            </button>
          </div>

          {dues.length === 0 ? (
            <div className="card py-12 text-center">
              <div className="w-12 h-12 rounded-2xl bg-cypress/10 flex items-center justify-center mx-auto mb-3">
                <BonfireIcon id="dues" size={22} className="text-cypress" />
              </div>
              <p className="text-sm font-semibold text-text-primary">No dues configured</p>
              <p className="text-xs text-text-secondary mt-1">Set up your community&apos;s annual dues to start collecting payments.</p>
              <button type="button" onClick={() => setCreateType("dues")} className="btn-primary text-sm mt-4 mx-auto gap-1.5">
                <Plus size={14} /> Set Up Dues
              </button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-3">
              {dues.map((item) => (
                <DuesCard
                  key={item.id}
                  item={item}
                  onView={() => setViewItem(item)}
                  onEdit={() => setEditItem(item)}
                />
              ))}
            </div>
          )}
        </div>

        {/* ── Assessments ── */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-text-primary">Special Assessments</h2>
              <p className="text-xs text-text-secondary mt-0.5">One-time or special payment requests for specific projects</p>
            </div>
            <button
              type="button"
              onClick={() => setCreateType("assessment")}
              className="btn-secondary text-sm py-2 gap-1.5"
            >
              <Plus size={14} /> New Assessment
            </button>
          </div>

          {assessments.length === 0 ? (
            <div className="card py-12 text-center border-dashed">
              <div className="w-12 h-12 rounded-2xl bg-gray-lightest flex items-center justify-center mx-auto mb-3">
                <Receipt size={22} className="text-text-secondary" />
              </div>
              <p className="text-sm font-semibold text-text-primary">No assessments yet</p>
              <p className="text-xs text-text-secondary mt-1">Create a special assessment for one-time or project-specific payments.</p>
              <button type="button" onClick={() => setCreateType("assessment")} className="btn-secondary text-sm mt-4 mx-auto gap-1.5">
                <Plus size={14} /> New Assessment
              </button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-3">
              {assessments.map((item) => (
                <DuesCard
                  key={item.id}
                  item={item}
                  onView={() => setViewItem(item)}
                  onEdit={() => setEditItem(item)}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Create panel */}
      {createType && (
        <DuesPanel
          type={createType}
          onClose={() => setCreateType(null)}
          onSave={handleSave}
        />
      )}

      {/* Edit panel */}
      {editItem && (
        <DuesPanel
          item={editItem}
          type={editItem.type}
          onClose={() => setEditItem(null)}
          onSave={handleSave}
        />
      )}

      {/* View details panel */}
      {viewItem && (
        <PaymentDetailsPanel item={viewItem} onClose={() => setViewItem(null)} />
      )}
    </div>
  );
}
