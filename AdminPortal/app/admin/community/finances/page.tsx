"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Topbar } from "@/components/dashboard/Topbar";
import { BonfireIcon } from "@/components/ui/BonfireIcon";
import {
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  Download,
  FileSpreadsheet,
  History,
  Info,
  Link2,
  Plus,
  Plug,
  RotateCcw,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
  X,
} from "lucide-react";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

interface IncomeRow {
  id: string;
  label: string;
  amount: number;
}

interface ExpenseRow {
  id: string;
  title: string;
  vendor: string;
  amount: number;
  date: string; // yyyy-mm-dd
}

interface YearData {
  cashOnHand: number;
  /** null = auto-computed from prior year snapshot. */
  cashYoYPct: number | null;
  priorYearExpenses: number;
  priorExpensesYoYPct: number | null;
  income: IncomeRow[];
  expenses: ExpenseRow[];
}

type YearMap = Record<number, YearData>;

interface Publication {
  id: string;
  publishedAt: Date;
  publishedBy: string;
  years: YearMap;
  /** Per-year summary of what changed in this publication. */
  changeSummary: Record<number, string[]>;
}

type IntegrationStatus = "disconnected" | "connecting" | "connected";

interface Integration {
  id: "quickbooks" | "xero" | "wave" | "stripe";
  name: string;
  description: string;
  color: string;
  initials: string;
}

const INTEGRATIONS: Integration[] = [
  {
    id: "quickbooks",
    name: "QuickBooks Online",
    description: "Pull income and expenses directly from your chart of accounts.",
    color: "#2CA01C",
    initials: "qb",
  },
  {
    id: "xero",
    name: "Xero",
    description: "Sync monthly balances and top expense categories automatically.",
    color: "#13B5EA",
    initials: "xe",
  },
  {
    id: "wave",
    name: "Wave",
    description: "Free bookkeeping platform — pull P&L into Bonfire.",
    color: "#1F7AE0",
    initials: "wv",
  },
  {
    id: "stripe",
    name: "Stripe",
    description: "Import dues processing fees and payout history.",
    color: "#635BFF",
    initials: "st",
  },
];

const ADMIN_NAME = "Tom Nolan";

/* -------------------------------------------------------------------------- */
/*  Seed data                                                                 */
/* -------------------------------------------------------------------------- */

function seed(): YearMap {
  return {
    2023: {
      cashOnHand: 632_400,
      cashYoYPct: 5, // manual — no 2022 snapshot available
      priorYearExpenses: 54_100,
      priorExpensesYoYPct: 2,
      income: [
        { id: "i23-1", label: "HOA Dues", amount: 510_000 },
        { id: "i23-2", label: "Assessment", amount: 95_000 },
        { id: "i23-3", label: "Interest", amount: 1_820 },
      ],
      expenses: [
        { id: "e23-1", title: "Landscaping common areas", vendor: "Green Lawn Mowing Inc.", amount: 21_000, date: "2023-06-05" },
        { id: "e23-2", title: "Security", vendor: "SFA Security Service", amount: 23_400, date: "2023-03-20" },
        { id: "e23-3", title: "Management Fees", vendor: "Checking Account ****2934", amount: 2_500, date: "2023-01-03" },
      ],
    },
    2024: {
      cashOnHand: 684_000,
      cashYoYPct: null, // auto-computed from 2023
      priorYearExpenses: 56_200,
      priorExpensesYoYPct: null,
      income: [
        { id: "i24-1", label: "HOA Dues", amount: 548_000 },
        { id: "i24-2", label: "Assessment", amount: 120_000 },
        { id: "i24-3", label: "Interest", amount: 2_140 },
      ],
      expenses: [
        { id: "e24-1", title: "Landscaping common areas", vendor: "Green Lawn Mowing Inc.", amount: 22_500, date: "2024-06-03" },
        { id: "e24-2", title: "Security", vendor: "SFA Security Service", amount: 25_000, date: "2024-03-21" },
        { id: "e24-3", title: "Management Fees", vendor: "Checking Account ****2934", amount: 2_500, date: "2024-01-02" },
      ],
    },
    2025: {
      cashOnHand: 765_923,
      cashYoYPct: null,
      priorYearExpenses: 54_500,
      priorExpensesYoYPct: null,
      income: [
        { id: "i25-1", label: "HOA Dues", amount: 580_000 },
        { id: "i25-2", label: "Assessment", amount: 183_000 },
        { id: "i25-3", label: "Interest", amount: 2_923 },
      ],
      expenses: [
        { id: "e25-1", title: "Landscaping common areas", vendor: "Green Lawn Mowing Inc.", amount: 24_000, date: "2025-06-01" },
        { id: "e25-2", title: "Security", vendor: "SFA Security Service", amount: 27_000, date: "2025-03-23" },
        { id: "e25-3", title: "Management Fees", vendor: "Checking Account ****2934", amount: 2_500, date: "2025-01-01" },
      ],
    },
  };
}

const YEAR_OPTIONS = [2023, 2024, 2025];

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

const DONUT_PALETTE = [
  "#027471", // cypress
  "#d4654a", // bonfire coral
  "#0ea5e9", // ocean
  "#8b5cf6", // violet
  "#f59e0b", // amber
  "#10b981", // emerald
];

function colorFor(idx: number): string {
  return DONUT_PALETTE[idx % DONUT_PALETTE.length];
}

function fmtMoney(n: number): string {
  if (!Number.isFinite(n)) return "$0";
  return `$${Math.round(n).toLocaleString("en-US")}`;
}

function fmtShortDate(iso: string): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  if (!y || !m || !d) return iso;
  return `${Number(m)}/${Number(d)}/${y.slice(2)}`;
}

function daysAgo(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

function relTime(d: Date): string {
  const diffMs = Date.now() - d.getTime();
  const mins = Math.max(0, Math.round(diffMs / 60_000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return hours === 1 ? "1 hour ago" : `${hours} hours ago`;
  const days = Math.round(hours / 24);
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function snapshotEqual(a: YearData | undefined, b: YearData | undefined): boolean {
  if (!a || !b) return a === b;
  return JSON.stringify(a) === JSON.stringify(b);
}

function cloneYear(y: YearData): YearData {
  return JSON.parse(JSON.stringify(y)) as YearData;
}

function cloneYears(ys: YearMap): YearMap {
  const out: YearMap = {};
  for (const k of Object.keys(ys)) out[Number(k)] = cloneYear(ys[Number(k)]);
  return out;
}

/* ------------------------------ YoY resolver ------------------------------ */

interface ResolvedYoY {
  value: number; // what gets displayed/published
  isAuto: boolean; // whether value comes from auto-compute
  autoValue: number | null; // what auto would produce (null = can't compute)
}

function computeAutoCashYoY(year: number, years: YearMap): number | null {
  const curr = years[year];
  const prev = years[year - 1];
  if (!curr || !prev || !prev.cashOnHand) return null;
  return Math.round(((curr.cashOnHand - prev.cashOnHand) / prev.cashOnHand) * 100);
}

function computeAutoExpYoY(year: number, years: YearMap): number | null {
  const curr = years[year];
  const prev = years[year - 1];
  if (!curr || !prev || !prev.priorYearExpenses) return null;
  return Math.round(
    ((curr.priorYearExpenses - prev.priorYearExpenses) / prev.priorYearExpenses) * 100
  );
}

function resolveCashYoY(year: number, years: YearMap): ResolvedYoY {
  const curr = years[year];
  const autoValue = computeAutoCashYoY(year, years);
  if (curr.cashYoYPct === null || curr.cashYoYPct === undefined) {
    return { value: autoValue ?? 0, isAuto: true, autoValue };
  }
  return { value: curr.cashYoYPct, isAuto: false, autoValue };
}

function resolveExpYoY(year: number, years: YearMap): ResolvedYoY {
  const curr = years[year];
  const autoValue = computeAutoExpYoY(year, years);
  if (curr.priorExpensesYoYPct === null || curr.priorExpensesYoYPct === undefined) {
    return { value: autoValue ?? 0, isAuto: true, autoValue };
  }
  return { value: curr.priorExpensesYoYPct, isAuto: false, autoValue };
}

/* ------------------------------ Change summary ---------------------------- */

function summarizeYearChanges(prev: YearData | undefined, next: YearData): string[] {
  const notes: string[] = [];
  if (!prev) {
    notes.push("Initial publication");
    return notes;
  }
  if (prev.cashOnHand !== next.cashOnHand) {
    notes.push(`Cash on hand → ${fmtMoney(next.cashOnHand)}`);
  }
  if (prev.priorYearExpenses !== next.priorYearExpenses) {
    notes.push(`Prior-year expenses → ${fmtMoney(next.priorYearExpenses)}`);
  }
  const prevIncTotal = prev.income.reduce((s, r) => s + r.amount, 0);
  const nextIncTotal = next.income.reduce((s, r) => s + r.amount, 0);
  if (prevIncTotal !== nextIncTotal || prev.income.length !== next.income.length) {
    const added = next.income.length - prev.income.length;
    if (added !== 0) {
      notes.push(
        `Income categories ${added > 0 ? "+" : ""}${added} (${next.income.length} total)`
      );
    } else {
      notes.push("Income amounts updated");
    }
  }
  const prevExpTotal = prev.expenses.reduce((s, r) => s + r.amount, 0);
  const nextExpTotal = next.expenses.reduce((s, r) => s + r.amount, 0);
  if (prevExpTotal !== nextExpTotal || prev.expenses.length !== next.expenses.length) {
    const added = next.expenses.length - prev.expenses.length;
    if (added !== 0) {
      notes.push(
        `Expenses ${added > 0 ? "+" : ""}${added} (${next.expenses.length} tracked)`
      );
    } else {
      notes.push("Expense amounts updated");
    }
  }
  if (notes.length === 0) notes.push("No number changes");
  return notes;
}

/* -------------------------------- CSV parse ------------------------------- */

function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (c === "," && !inQuotes) {
      out.push(cur.trim());
      cur = "";
    } else {
      cur += c;
    }
  }
  out.push(cur.trim());
  return out;
}

interface CsvParseResult {
  income: IncomeRow[];
  expenses: ExpenseRow[];
  warnings: string[];
}

function parseCsvForImport(text: string, idPrefix: string): CsvParseResult {
  const warnings: string[] = [];
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length === 0) {
    return { income: [], expenses: [], warnings: ["The file is empty."] };
  }
  const header = splitCsvLine(lines[0]).map((s) => s.toLowerCase());
  const typeIdx = header.indexOf("type");
  const labelIdx = header.indexOf("label");
  const amountIdx = header.indexOf("amount");
  const vendorIdx = header.indexOf("vendor");
  const dateIdx = header.indexOf("date");
  if (typeIdx < 0 || labelIdx < 0 || amountIdx < 0) {
    warnings.push(
      "Missing header row. Expected columns: type, label, amount, vendor, date."
    );
    return { income: [], expenses: [], warnings };
  }

  const income: IncomeRow[] = [];
  const expenses: ExpenseRow[] = [];
  let counter = 0;
  for (let i = 1; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    const type = (cols[typeIdx] || "").toLowerCase();
    const label = cols[labelIdx] || "";
    const amountRaw = (cols[amountIdx] || "").replace(/[^\d.-]/g, "");
    const amount = Number(amountRaw) || 0;
    if (!type || !label) continue;
    counter += 1;
    if (type === "income") {
      income.push({ id: `${idPrefix}-inc-${counter}`, label, amount });
    } else if (type === "expense") {
      const vendor = vendorIdx >= 0 ? cols[vendorIdx] || "" : "";
      const date = dateIdx >= 0 ? cols[dateIdx] || "" : "";
      expenses.push({ id: `${idPrefix}-exp-${counter}`, title: label, vendor, amount, date });
    } else {
      warnings.push(`Row ${i + 1}: unrecognized type "${type}" (expected income or expense).`);
    }
  }
  if (income.length === 0 && expenses.length === 0) {
    warnings.push("No valid rows found.");
  }
  return { income, expenses, warnings };
}

/* -------------------------------------------------------------------------- */
/*  Money + percent inputs                                                    */
/* -------------------------------------------------------------------------- */

function MoneyInput({
  value,
  onChange,
  placeholder,
  className,
  size = "md",
}: {
  value: number;
  onChange: (next: number) => void;
  placeholder?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const [local, setLocal] = useState<string>(value ? String(value) : "");

  useEffect(() => {
    const next = value ? String(value) : "";
    setLocal((prev) => (prev === next ? prev : next));
  }, [value]);

  const sizeClasses =
    size === "lg"
      ? "py-3 text-xl font-bold"
      : size === "sm"
        ? "py-1.5 text-sm"
        : "py-2.5 text-sm";

  return (
    <div className="relative">
      <span
        className={`absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none ${
          size === "lg" ? "text-xl font-bold" : "text-sm"
        }`}
      >
        $
      </span>
      <input
        type="text"
        inputMode="numeric"
        value={local ? Number(local).toLocaleString("en-US") : ""}
        placeholder={placeholder}
        onChange={(e) => {
          const raw = e.target.value.replace(/[^\d]/g, "");
          setLocal(raw);
          onChange(raw === "" ? 0 : Number(raw));
        }}
        className={`input pl-7 ${sizeClasses} ${className ?? ""}`}
      />
    </div>
  );
}

function PercentInput({
  value,
  onChange,
  disabled,
}: {
  value: number;
  onChange: (next: number) => void;
  disabled?: boolean;
}) {
  const [local, setLocal] = useState<string>(String(value));

  useEffect(() => {
    const next = String(value);
    setLocal((prev) => (prev === next ? prev : next));
  }, [value]);

  return (
    <div className="relative w-full">
      <input
        type="text"
        inputMode="numeric"
        disabled={disabled}
        value={local}
        onChange={(e) => {
          const raw = e.target.value.replace(/[^\d-]/g, "").replace(/(.)-+/g, "$1");
          setLocal(raw);
          if (raw === "" || raw === "-") {
            onChange(0);
            return;
          }
          const n = Number(raw);
          if (Number.isFinite(n)) onChange(n);
        }}
        className={`input py-2 text-sm pr-7 ${disabled ? "bg-gray-lightest/70 text-text-secondary" : ""}`}
      />
      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary text-sm pointer-events-none">
        %
      </span>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  YoY control — auto from history or manual override                        */
/* -------------------------------------------------------------------------- */

function YoYControl({
  label,
  manualValue,
  autoValue,
  sourceYear,
  onChange,
  positiveIsGood,
}: {
  label: string;
  manualValue: number | null;
  autoValue: number | null;
  sourceYear: number;
  onChange: (next: number | null) => void;
  positiveIsGood: boolean;
}) {
  const isAuto = manualValue === null || manualValue === undefined;
  const resolved = isAuto ? (autoValue ?? 0) : manualValue;
  const autoAvailable = autoValue !== null && autoValue !== undefined;

  const isGood = positiveIsGood ? resolved >= 0 : resolved <= 0;
  const arrow = resolved >= 0 ? "↑" : "↓";
  const toneClass = isGood ? "text-emerald-700" : "text-bonfire";

  return (
    <div>
      <div className="flex items-center gap-2">
        <span className="text-xs text-text-secondary shrink-0">{label}</span>
        <div className="flex-1 max-w-[120px]">
          <PercentInput
            value={resolved}
            disabled={isAuto}
            onChange={(v) => {
              if (isAuto) return;
              onChange(v);
            }}
          />
        </div>
        <span className={`inline-flex items-center text-xs font-semibold ${toneClass}`}>
          {resolved >= 0 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
        </span>
      </div>

      <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
        {isAuto ? (
          <>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-cypress bg-cypress/10 border border-cypress/20 rounded-md px-1.5 py-0.5">
              <Sparkles size={9} /> Auto
            </span>
            <span className="text-[11px] text-text-secondary">
              {autoAvailable
                ? `Calculated from ${sourceYear}: ${Math.abs(autoValue!)}% ${arrow}`
                : `No ${sourceYear} data to compare`}
            </span>
            <button
              type="button"
              onClick={() => onChange(autoAvailable ? autoValue! : 0)}
              className="ml-auto text-[11px] font-semibold text-text-secondary hover:text-text-primary"
            >
              Override
            </button>
          </>
        ) : (
          <>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-text-primary bg-gray-lightest border border-border-primary rounded-md px-1.5 py-0.5">
              Manual
            </span>
            <button
              type="button"
              disabled={!autoAvailable}
              onClick={() => onChange(null)}
              className="ml-auto text-[11px] font-semibold text-cypress hover:text-cypress-dark disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1"
              title={
                autoAvailable
                  ? `Reset to auto from ${sourceYear}`
                  : `Publish a ${sourceYear} snapshot first`
              }
            >
              <Wand2 size={11} />
              Use auto{autoAvailable ? ` (${Math.abs(autoValue!)}% ${arrow})` : ""}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Import modal                                                              */
/* -------------------------------------------------------------------------- */

function ImportModal({
  open,
  onClose,
  activeYear,
  onApplyCsv,
  integrations,
  onToggleIntegration,
}: {
  open: boolean;
  onClose: () => void;
  activeYear: number;
  onApplyCsv: (
    result: CsvParseResult,
    opts: { replace: boolean }
  ) => void;
  integrations: Record<string, IntegrationStatus>;
  onToggleIntegration: (id: Integration["id"]) => void;
}) {
  const [tab, setTab] = useState<"spreadsheet" | "integrations">("spreadsheet");
  const [fileName, setFileName] = useState<string>("");
  const [parsed, setParsed] = useState<CsvParseResult | null>(null);
  const [mode, setMode] = useState<"replace" | "append">("append");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) {
      setFileName("");
      setParsed(null);
      setMode("append");
      setTab("spreadsheet");
    }
  }, [open]);

  if (!open) return null;

  const onFilePicked = async (file: File) => {
    setFileName(file.name);
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (ext === "xlsx" || ext === "xls") {
      setParsed({
        income: [],
        expenses: [],
        warnings: [
          "Excel workbooks aren't parsed yet. In Excel, use File → Save As → CSV and upload that here.",
        ],
      });
      return;
    }
    const text = await file.text();
    setParsed(parseCsvForImport(text, `csv-${Date.now()}`));
  };

  const apply = () => {
    if (!parsed) return;
    onApplyCsv(parsed, { replace: mode === "replace" });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative w-full max-w-2xl max-h-[90vh] bg-white rounded-2xl shadow-card overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-border-primary flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cypress/10 flex items-center justify-center">
              <Download size={18} className="text-cypress" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-text-primary">
                Import {activeYear} finances
              </h2>
              <p className="text-xs text-text-secondary mt-0.5">
                Bring numbers in from a spreadsheet or a connected accounting service.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-gray-lightest text-text-secondary hover:text-text-primary flex items-center justify-center"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-5 pt-3 border-b border-border-primary flex gap-1">
          {(
            [
              { id: "spreadsheet", label: "Spreadsheet", Icon: FileSpreadsheet },
              { id: "integrations", label: "Integrations", Icon: Plug },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-2 text-sm font-semibold rounded-t-lg inline-flex items-center gap-1.5 border-b-2 ${
                tab === t.id
                  ? "border-cypress text-cypress"
                  : "border-transparent text-text-secondary hover:text-text-primary"
              }`}
            >
              <t.Icon size={14} />
              {t.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {tab === "spreadsheet" ? (
            <>
              <div className="rounded-xl border border-border-primary bg-bg-base px-4 py-3">
                <p className="text-xs font-bold uppercase tracking-wide text-text-secondary mb-2">
                  Expected format
                </p>
                <pre className="text-[11px] text-text-primary bg-white border border-border-primary rounded-lg p-2.5 overflow-x-auto font-mono leading-relaxed">{`type,label,amount,vendor,date
income,HOA Dues,580000,,
income,Assessment,183000,,
expense,Landscaping,24000,Green Lawn Mowing Inc.,2025-06-01
expense,Security,27000,SFA Security Service,2025-03-23`}</pre>
                <p className="text-[11px] text-text-secondary mt-2 leading-relaxed">
                  Works with exports from Excel (Save As → CSV), Google Sheets, or any
                  bookkeeping tool that offers a category + amount export.
                </p>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.xlsx,.xls,text/csv"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onFilePicked(f);
                  e.target.value = "";
                }}
              />

              {!parsed ? (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full rounded-xl border-2 border-dashed border-border-primary bg-gray-lightest/40 hover:border-cypress/40 hover:bg-cypress/5 transition-colors px-5 py-8 flex flex-col items-center gap-2"
                >
                  <div className="w-10 h-10 rounded-xl bg-white border border-border-primary flex items-center justify-center">
                    <Upload size={18} className="text-cypress" />
                  </div>
                  <p className="text-sm font-semibold text-text-primary">
                    Choose a spreadsheet
                  </p>
                  <p className="text-xs text-text-secondary">CSV, XLSX, or XLS</p>
                </button>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-border-primary bg-white px-4 py-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileSpreadsheet size={16} className="text-cypress shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-text-primary truncate">
                          {fileName}
                        </p>
                        <p className="text-[11px] text-text-secondary">
                          {parsed.income.length} income · {parsed.expenses.length} expenses
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setParsed(null);
                        setFileName("");
                      }}
                      className="text-[11px] font-semibold text-text-secondary hover:text-text-primary"
                    >
                      Change file
                    </button>
                  </div>

                  {parsed.warnings.length > 0 && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 space-y-1">
                      {parsed.warnings.map((w, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-amber-900">
                          <AlertCircle size={13} className="shrink-0 mt-0.5" />
                          <span className="leading-relaxed">{w}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {(parsed.income.length > 0 || parsed.expenses.length > 0) && (
                    <>
                      {/* Preview */}
                      <div className="rounded-xl border border-border-primary overflow-hidden">
                        <div className="px-4 py-2 bg-bg-base border-b border-border-primary">
                          <p className="text-[11px] font-bold uppercase tracking-wide text-text-secondary">
                            Preview
                          </p>
                        </div>
                        <div className="max-h-52 overflow-y-auto divide-y divide-border-primary">
                          {parsed.income.map((r) => (
                            <div
                              key={r.id}
                              className="px-4 py-2 flex items-center justify-between text-xs"
                            >
                              <span className="inline-flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-cypress" />
                                <span className="font-semibold text-text-primary">{r.label}</span>
                                <span className="text-text-secondary text-[10px]">income</span>
                              </span>
                              <span className="font-semibold text-text-primary">
                                {fmtMoney(r.amount)}
                              </span>
                            </div>
                          ))}
                          {parsed.expenses.map((r) => (
                            <div
                              key={r.id}
                              className="px-4 py-2 flex items-center justify-between text-xs"
                            >
                              <span className="inline-flex items-center gap-2 min-w-0">
                                <span className="w-1.5 h-1.5 rounded-full bg-bonfire" />
                                <span className="font-semibold text-text-primary truncate">
                                  {r.title}
                                </span>
                                <span className="text-text-secondary text-[10px]">expense</span>
                              </span>
                              <span className="font-semibold text-text-primary">
                                {fmtMoney(r.amount)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Mode */}
                      <div className="grid grid-cols-2 gap-2">
                        {(
                          [
                            { id: "append", label: "Add to existing", desc: "Append rows." },
                            {
                              id: "replace",
                              label: `Replace ${activeYear}`,
                              desc: "Overwrite current rows.",
                            },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setMode(opt.id)}
                            className={`text-left rounded-xl border px-3 py-2.5 transition-colors ${
                              mode === opt.id
                                ? "border-cypress bg-cypress/5"
                                : "border-border-primary bg-white hover:bg-gray-lightest"
                            }`}
                          >
                            <p className="text-sm font-semibold text-text-primary">
                              {opt.label}
                            </p>
                            <p className="text-[11px] text-text-secondary mt-0.5">{opt.desc}</p>
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}
            </>
          ) : (
            <>
              <p className="text-xs text-text-secondary leading-relaxed">
                Connect a bookkeeping or payments service to pull numbers automatically.
                Connections are per-community and can be disabled at any time.
              </p>
              <div className="space-y-2">
                {INTEGRATIONS.map((svc) => {
                  const status = integrations[svc.id] ?? "disconnected";
                  return (
                    <div
                      key={svc.id}
                      className="rounded-xl border border-border-primary bg-white px-4 py-3 flex items-center gap-3"
                    >
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-xs shrink-0"
                        style={{ backgroundColor: svc.color }}
                      >
                        {svc.initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-text-primary">{svc.name}</p>
                        <p className="text-[11px] text-text-secondary truncate">
                          {svc.description}
                        </p>
                      </div>
                      {status === "connected" ? (
                        <button
                          type="button"
                          onClick={() => onToggleIntegration(svc.id)}
                          className="text-xs font-semibold text-text-secondary hover:text-bonfire inline-flex items-center gap-1"
                        >
                          <Link2 size={12} /> Disconnect
                        </button>
                      ) : status === "connecting" ? (
                        <span className="text-xs font-semibold text-text-secondary inline-flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-cypress animate-pulse" />
                          Connecting…
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onToggleIntegration(svc.id)}
                          className="btn-secondary !py-1.5 !px-3 text-xs"
                        >
                          Connect
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
              <p className="text-[11px] text-text-secondary leading-relaxed">
                Once connected, you&apos;ll be able to map accounts to Bonfire&apos;s income and
                expense categories, then refresh on demand or on a schedule.
              </p>
            </>
          )}
        </div>

        {/* Footer */}
        {tab === "spreadsheet" && (
          <div className="px-5 py-3 border-t border-border-primary bg-bg-base flex items-center justify-end gap-2">
            <button type="button" onClick={onClose} className="btn-ghost">
              Cancel
            </button>
            <button
              type="button"
              onClick={apply}
              disabled={
                !parsed ||
                parsed.income.length + parsed.expenses.length === 0
              }
              className="btn-primary"
            >
              <Upload size={14} />
              {mode === "replace" ? `Replace ${activeYear}` : `Add to ${activeYear}`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

export default function FinancesAdminPage() {
  const [years, setYears] = useState<YearMap>(seed);
  const [published, setPublished] = useState<YearMap>(seed);
  const [lastPublishedAt, setLastPublishedAt] = useState<Date | null>(daysAgo(5));
  const [activeYear, setActiveYear] = useState<number>(2025);
  const [yearMenuOpen, setYearMenuOpen] = useState(false);
  const [justPublished, setJustPublished] = useState(false);
  const [importOpen, setImportOpen] = useState(false);

  const [history, setHistory] = useState<Publication[]>(() =>
    [
      {
        id: "pub-seed-2",
        publishedAt: daysAgo(5),
        publishedBy: ADMIN_NAME,
        years: seed(),
        changeSummary: {
          2025: ["Updated Q2 reconciliation", "3 income categories, 3 expenses"],
        },
      },
      {
        id: "pub-seed-1",
        publishedAt: daysAgo(95),
        publishedBy: "Sarah Mitchell",
        years: (() => {
          const s = seed();
          delete (s as Partial<YearMap>)[2025];
          return s;
        })(),
        changeSummary: { 2024: ["Year-end close for 2024"] },
      },
    ] as Publication[]
  );

  const [integrations, setIntegrations] = useState<Record<string, IntegrationStatus>>({
    quickbooks: "disconnected",
    xero: "disconnected",
    wave: "disconnected",
    stripe: "disconnected",
  });

  const nextIdRef = useRef(0);
  const newId = useCallback((prefix: string) => {
    nextIdRef.current += 1;
    return `${prefix}-${Date.now()}-${nextIdRef.current}`;
  }, []);

  const data = years[activeYear];

  const cashYoY = useMemo(() => resolveCashYoY(activeYear, years), [activeYear, years]);
  const expYoY = useMemo(() => resolveExpYoY(activeYear, years), [activeYear, years]);

  const hasChanges = useMemo(() => {
    return !snapshotEqual(data, published[activeYear]);
  }, [data, published, activeYear]);

  const anyYearChanged = useMemo(() => {
    return YEAR_OPTIONS.some((y) => !snapshotEqual(years[y], published[y]));
  }, [years, published]);

  /* ----------------------------- Mutations ------------------------------- */

  const patchYear = useCallback(
    (patch: Partial<YearData>) =>
      setYears((prev) => ({ ...prev, [activeYear]: { ...prev[activeYear], ...patch } })),
    [activeYear]
  );

  const updateIncome = useCallback(
    (id: string, patch: Partial<IncomeRow>) =>
      setYears((prev) => ({
        ...prev,
        [activeYear]: {
          ...prev[activeYear],
          income: prev[activeYear].income.map((r) => (r.id === id ? { ...r, ...patch } : r)),
        },
      })),
    [activeYear]
  );

  const addIncome = useCallback(() => {
    setYears((prev) => ({
      ...prev,
      [activeYear]: {
        ...prev[activeYear],
        income: [...prev[activeYear].income, { id: newId("inc"), label: "", amount: 0 }],
      },
    }));
  }, [activeYear, newId]);

  const removeIncome = useCallback(
    (id: string) =>
      setYears((prev) => ({
        ...prev,
        [activeYear]: {
          ...prev[activeYear],
          income: prev[activeYear].income.filter((r) => r.id !== id),
        },
      })),
    [activeYear]
  );

  const updateExpense = useCallback(
    (id: string, patch: Partial<ExpenseRow>) =>
      setYears((prev) => ({
        ...prev,
        [activeYear]: {
          ...prev[activeYear],
          expenses: prev[activeYear].expenses.map((r) => (r.id === id ? { ...r, ...patch } : r)),
        },
      })),
    [activeYear]
  );

  const addExpense = useCallback(() => {
    const today = new Date();
    const iso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    setYears((prev) => ({
      ...prev,
      [activeYear]: {
        ...prev[activeYear],
        expenses: [
          ...prev[activeYear].expenses,
          { id: newId("exp"), title: "", vendor: "", amount: 0, date: iso },
        ],
      },
    }));
  }, [activeYear, newId]);

  const removeExpense = useCallback(
    (id: string) =>
      setYears((prev) => ({
        ...prev,
        [activeYear]: {
          ...prev[activeYear],
          expenses: prev[activeYear].expenses.filter((r) => r.id !== id),
        },
      })),
    [activeYear]
  );

  /* ----------------------------- Publish flow ---------------------------- */

  const publish = useCallback(() => {
    const snapshot = cloneYears(years);
    const changeSummary: Record<number, string[]> = {};
    for (const y of YEAR_OPTIONS) {
      if (!snapshotEqual(years[y], published[y])) {
        changeSummary[y] = summarizeYearChanges(published[y], years[y]);
      }
    }
    setPublished(snapshot);
    setLastPublishedAt(new Date());
    setHistory((prev) => [
      {
        id: `pub-${Date.now()}`,
        publishedAt: new Date(),
        publishedBy: ADMIN_NAME,
        years: snapshot,
        changeSummary,
      },
      ...prev,
    ]);
    setJustPublished(true);
    window.setTimeout(() => setJustPublished(false), 2200);
  }, [years, published]);

  const discard = useCallback(() => {
    setYears((prev) => ({ ...prev, [activeYear]: cloneYear(published[activeYear]) }));
  }, [published, activeYear]);

  const restorePublication = useCallback(
    (pub: Publication) => {
      const restored: YearMap = {};
      for (const y of YEAR_OPTIONS) {
        restored[y] = pub.years[y] ? cloneYear(pub.years[y]) : cloneYear(years[y]);
      }
      setYears(restored);
    },
    [years]
  );

  /* ----------------------------- Import handler -------------------------- */

  const applyCsvImport = useCallback(
    (result: CsvParseResult, opts: { replace: boolean }) => {
      setYears((prev) => {
        const curr = prev[activeYear];
        const nextIncome = opts.replace
          ? result.income
          : [...curr.income, ...result.income];
        const nextExpenses = opts.replace
          ? result.expenses.length
            ? result.expenses
            : curr.expenses
          : [...curr.expenses, ...result.expenses];
        return {
          ...prev,
          [activeYear]: {
            ...curr,
            // Only replace income if we received any; same guard above for expenses
            income:
              opts.replace && result.income.length === 0 ? curr.income : nextIncome,
            expenses: nextExpenses,
          },
        };
      });
    },
    [activeYear]
  );

  /* ----------------------------- Integrations ---------------------------- */

  const toggleIntegration = useCallback((id: Integration["id"]) => {
    setIntegrations((prev) => {
      const current = prev[id];
      if (current === "connected") return { ...prev, [id]: "disconnected" };
      if (current === "connecting") return prev;
      return { ...prev, [id]: "connecting" };
    });
    // Simulate a connection flow completing.
    window.setTimeout(() => {
      setIntegrations((prev) => (prev[id] === "connecting" ? { ...prev, [id]: "connected" } : prev));
    }, 1100);
  }, []);

  /* ----------------------------- Derived --------------------------------- */

  const totalIncome = useMemo(
    () => data.income.reduce((sum, r) => sum + (Number.isFinite(r.amount) ? r.amount : 0), 0),
    [data.income]
  );

  const totalExpenses = useMemo(
    () => data.expenses.reduce((sum, r) => sum + (Number.isFinite(r.amount) ? r.amount : 0), 0),
    [data.expenses]
  );

  const donutGradient = useMemo(() => {
    if (totalIncome <= 0) return "conic-gradient(#e9e5e2 0deg 360deg)";
    let acc = 0;
    const stops: string[] = [];
    data.income.forEach((row, idx) => {
      const pct = row.amount / totalIncome;
      const start = acc * 360;
      const end = (acc + pct) * 360;
      stops.push(`${colorFor(idx)} ${start}deg ${end}deg`);
      acc += pct;
    });
    return `conic-gradient(${stops.join(", ")})`;
  }, [data.income, totalIncome]);

  const topExpensesPreview = useMemo(() => {
    return [...data.expenses]
      .filter((e) => e.title.trim().length > 0)
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);
  }, [data.expenses]);

  const priorYear = activeYear - 1;

  const connectedCount = Object.values(integrations).filter((s) => s === "connected").length;

  /* ----------------------------- Render ---------------------------------- */

  return (
    <div>
      <Topbar title="Finances" />

      <main className="p-6">
        <div className="max-w-6xl mx-auto flex flex-col xl:flex-row gap-6">
          {/* ------------------------------------------------------------ */}
          {/*  Main column                                                 */}
          {/* ------------------------------------------------------------ */}
          <div className="flex-1 min-w-0 space-y-6">
            <p className="text-sm text-text-secondary max-w-2xl">
              Keep residents informed with a simple snapshot of community finances. Edit
              the numbers here, then publish to update the Finances section of the resident
              app. Past publications are saved so year-over-year changes are calculated
              automatically.
            </p>

            {/* Year + Import row */}
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setYearMenuOpen((o) => !o)}
                    className="inline-flex items-center gap-2 rounded-xl border border-border-primary bg-white pl-4 pr-3 py-2 text-sm font-semibold text-text-primary hover:bg-gray-lightest transition-colors"
                  >
                    <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wide">
                      Snapshot
                    </span>
                    <span>{activeYear}</span>
                    <ChevronDown size={14} className="text-text-secondary" />
                  </button>
                  {yearMenuOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-10"
                        onClick={() => setYearMenuOpen(false)}
                      />
                      <div className="absolute left-0 mt-1.5 min-w-[180px] rounded-xl border border-border-primary bg-white shadow-card p-1 z-20">
                        {YEAR_OPTIONS.map((y) => {
                          const dirty = !snapshotEqual(years[y], published[y]);
                          return (
                            <button
                              key={y}
                              onClick={() => {
                                setActiveYear(y);
                                setYearMenuOpen(false);
                              }}
                              className={`w-full flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm ${
                                y === activeYear
                                  ? "bg-cypress/10 text-cypress font-semibold"
                                  : "text-text-primary hover:bg-gray-lightest"
                              }`}
                            >
                              <span>{y} snapshot</span>
                              {dirty && (
                                <span className="text-[10px] font-bold text-bonfire bg-bonfire/10 border border-bonfire/20 rounded-md px-1.5 py-0.5">
                                  Draft
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setImportOpen(true)}
                  className="btn-secondary !py-2"
                >
                  <Download size={14} /> Import
                  {connectedCount > 0 && (
                    <span className="ml-1 text-[10px] font-bold text-cypress bg-cypress/10 border border-cypress/20 rounded-md px-1.5 py-0.5">
                      {connectedCount} connected
                    </span>
                  )}
                </button>
              </div>

              <div className="text-xs text-text-secondary">
                {hasChanges ? (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-bonfire" />
                    Unpublished draft for {activeYear}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-cypress">
                    <CheckCircle2 size={13} />
                    Live in resident app
                  </span>
                )}
              </div>
            </div>

            {/* ----------------------------------------------------------- */}
            {/*  Summary stats                                              */}
            {/* ----------------------------------------------------------- */}
            <section className="card overflow-hidden">
              <div className="px-5 py-4 border-b border-border-primary bg-bg-base">
                <h2 className="text-sm font-bold text-text-primary">Summary numbers</h2>
                <p className="text-xs text-text-secondary mt-0.5">
                  Two headline stats shown at the top of Finances in the resident app.
                  Year-over-year changes are computed from past publications.
                </p>
              </div>
              <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Cash on hand */}
                <div className="rounded-xl border border-border-primary bg-gray-lightest/40 p-4">
                  <label className="block text-xs font-bold uppercase tracking-wide text-text-secondary mb-2">
                    Cash on hand
                  </label>
                  <MoneyInput
                    value={data.cashOnHand}
                    onChange={(v) => patchYear({ cashOnHand: v })}
                    size="lg"
                    placeholder="0"
                  />
                  <div className="mt-3">
                    <YoYControl
                      label="Year over year"
                      manualValue={data.cashYoYPct}
                      autoValue={cashYoY.autoValue}
                      sourceYear={priorYear}
                      onChange={(v) => patchYear({ cashYoYPct: v })}
                      positiveIsGood={true}
                    />
                  </div>
                </div>

                {/* Prior-year expenses */}
                <div className="rounded-xl border border-border-primary bg-gray-lightest/40 p-4">
                  <label className="block text-xs font-bold uppercase tracking-wide text-text-secondary mb-2">
                    {priorYear} total expenses
                  </label>
                  <MoneyInput
                    value={data.priorYearExpenses}
                    onChange={(v) => patchYear({ priorYearExpenses: v })}
                    size="lg"
                    placeholder="0"
                  />
                  <div className="mt-3">
                    <YoYControl
                      label="Year over year"
                      manualValue={data.priorExpensesYoYPct}
                      autoValue={expYoY.autoValue}
                      sourceYear={priorYear}
                      onChange={(v) => patchYear({ priorExpensesYoYPct: v })}
                      positiveIsGood={false}
                    />
                  </div>
                </div>
              </div>
              <div className="px-5 pb-4">
                <div className="flex items-start gap-2 rounded-lg border border-cypress/20 bg-cypress/5 px-3 py-2">
                  <Info size={13} className="text-cypress shrink-0 mt-0.5" />
                  <p className="text-xs text-text-secondary leading-relaxed">
                    YoY is calculated automatically when a snapshot exists for the previous
                    year. Override manually if you want to show something different.
                  </p>
                </div>
              </div>
            </section>

            {/* ----------------------------------------------------------- */}
            {/*  Income                                                     */}
            {/* ----------------------------------------------------------- */}
            <section className="card overflow-hidden">
              <div className="px-5 py-4 border-b border-border-primary bg-bg-base flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-text-primary">{activeYear} income</h2>
                  <p className="text-xs text-text-secondary mt-0.5">
                    Shown as a donut chart with legend. Add categories as they apply.
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-bold uppercase tracking-wide text-text-secondary">
                    Total
                  </div>
                  <div className="text-lg font-bold text-text-primary">{fmtMoney(totalIncome)}</div>
                </div>
              </div>

              <div className="p-5 space-y-3">
                {data.income.length === 0 && (
                  <p className="text-sm text-text-secondary italic">No income categories yet.</p>
                )}

                {data.income.map((row, idx) => (
                  <div
                    key={row.id}
                    className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-xl border border-border-primary bg-white px-3 py-2.5"
                  >
                    <span
                      aria-hidden="true"
                      className="w-3 h-3 rounded-full shrink-0 mt-1 sm:mt-0"
                      style={{ backgroundColor: colorFor(idx) }}
                    />
                    <input
                      type="text"
                      className="input py-2 text-sm flex-1 min-w-0"
                      placeholder="Category (e.g. HOA Dues)"
                      value={row.label}
                      onChange={(e) => updateIncome(row.id, { label: e.target.value })}
                    />
                    <div className="sm:w-44 w-full">
                      <MoneyInput
                        value={row.amount}
                        onChange={(v) => updateIncome(row.id, { amount: v })}
                        size="sm"
                        placeholder="Amount"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeIncome(row.id)}
                      className="w-8 h-8 rounded-lg text-text-secondary hover:bg-bonfire/10 hover:text-bonfire flex items-center justify-center shrink-0 self-start sm:self-auto"
                      aria-label={`Remove ${row.label || "category"}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addIncome}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-cypress hover:text-cypress-dark"
                >
                  <Plus size={14} /> Add income category
                </button>
              </div>
            </section>

            {/* ----------------------------------------------------------- */}
            {/*  Top expenses                                               */}
            {/* ----------------------------------------------------------- */}
            <section className="card overflow-hidden">
              <div className="px-5 py-4 border-b border-border-primary bg-bg-base flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-text-primary">
                    Top expenses in {activeYear}
                  </h2>
                  <p className="text-xs text-text-secondary mt-0.5">
                    Your five biggest line items appear in the resident app, sorted by amount.
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-bold uppercase tracking-wide text-text-secondary">
                    Tracked
                  </div>
                  <div className="text-lg font-bold text-text-primary">
                    {fmtMoney(totalExpenses)}
                  </div>
                </div>
              </div>

              <div className="p-5 space-y-3">
                {data.expenses.length === 0 && (
                  <p className="text-sm text-text-secondary italic">No expenses tracked yet.</p>
                )}

                {data.expenses.map((row) => (
                  <div
                    key={row.id}
                    className="rounded-xl border border-border-primary bg-white p-3 space-y-2.5"
                  >
                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <input
                        type="text"
                        className="input py-2 text-sm flex-1 min-w-0"
                        placeholder="Expense title (e.g. Landscaping common areas)"
                        value={row.title}
                        onChange={(e) => updateExpense(row.id, { title: e.target.value })}
                      />
                      <input
                        type="text"
                        className="input py-2 text-sm flex-1 min-w-0"
                        placeholder="Vendor or account (optional)"
                        value={row.vendor}
                        onChange={(e) => updateExpense(row.id, { vendor: e.target.value })}
                      />
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center">
                      <div className="sm:w-44 w-full">
                        <MoneyInput
                          value={row.amount}
                          onChange={(v) => updateExpense(row.id, { amount: v })}
                          size="sm"
                          placeholder="Amount"
                        />
                      </div>
                      <input
                        type="date"
                        className="input py-2 text-sm sm:w-44 w-full"
                        value={row.date}
                        onChange={(e) => updateExpense(row.id, { date: e.target.value })}
                      />
                      <div className="flex-1" />
                      <button
                        type="button"
                        onClick={() => removeExpense(row.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-text-secondary hover:text-bonfire self-end sm:self-auto"
                      >
                        <Trash2 size={13} /> Remove
                      </button>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={addExpense}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-cypress hover:text-cypress-dark"
                >
                  <Plus size={14} /> Add expense
                </button>
              </div>
            </section>

            {/* ----------------------------------------------------------- */}
            {/*  Live preview                                               */}
            {/* ----------------------------------------------------------- */}
            <section className="card overflow-hidden">
              <div className="px-5 py-4 border-b border-border-primary bg-bg-base flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-cypress/10 flex items-center justify-center shrink-0">
                  <Smartphone size={18} className="text-cypress" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-text-primary">Resident app preview</h2>
                  <p className="text-xs text-text-secondary mt-0.5">
                    This is what members will see in the Finances section on their phone.
                  </p>
                </div>
              </div>

              <div className="p-5 bg-[#f0ece9]">
                <div className="max-w-sm mx-auto space-y-3">
                  {/* Summary */}
                  <div className="rounded-2xl bg-white p-4 shadow-card">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-[11px] font-semibold text-text-secondary uppercase tracking-wide">
                          Cash On Hand
                        </p>
                        <p className="text-xl font-bold text-text-primary mt-1">
                          {fmtMoney(data.cashOnHand)}
                        </p>
                        <p
                          className={`text-[11px] font-semibold mt-0.5 ${
                            cashYoY.value >= 0 ? "text-emerald-700" : "text-bonfire"
                          }`}
                        >
                          {Math.abs(cashYoY.value)}% YoY {cashYoY.value >= 0 ? "↑" : "↓"}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] font-semibold text-text-secondary uppercase tracking-wide">
                          {priorYear} Expenses
                        </p>
                        <p className="text-xl font-bold text-text-primary mt-1">
                          {fmtMoney(data.priorYearExpenses)}
                        </p>
                        <p
                          className={`text-[11px] font-semibold mt-0.5 ${
                            expYoY.value <= 0 ? "text-emerald-700" : "text-bonfire"
                          }`}
                        >
                          {Math.abs(expYoY.value)}% YoY {expYoY.value >= 0 ? "↑" : "↓"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Income donut */}
                  <div className="rounded-2xl bg-white p-4 shadow-card">
                    <p className="text-sm font-bold text-text-primary mb-3">{activeYear} Income</p>
                    <div className="flex items-center gap-4">
                      <div
                        className="relative w-[92px] h-[92px] rounded-full shrink-0"
                        style={{ background: donutGradient }}
                        aria-hidden="true"
                      >
                        <div className="absolute inset-[14px] rounded-full bg-white" />
                      </div>
                      <ul className="flex-1 space-y-1.5 min-w-0">
                        {data.income.length === 0 && (
                          <li className="text-xs text-text-secondary italic">No categories.</li>
                        )}
                        {data.income.map((row, idx) => (
                          <li
                            key={row.id}
                            className="flex items-center gap-2 text-xs min-w-0"
                          >
                            <span
                              aria-hidden="true"
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: colorFor(idx) }}
                            />
                            <span className="truncate text-text-primary flex-1 min-w-0">
                              {row.label || (
                                <span className="italic text-text-secondary">Category</span>
                              )}
                            </span>
                            <span className="font-semibold text-text-primary">
                              {fmtMoney(row.amount)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Top expenses */}
                  <div className="rounded-2xl bg-white p-4 shadow-card">
                    <p className="text-sm font-bold text-text-primary mb-3">
                      Top Expenses in {activeYear}
                    </p>
                    {topExpensesPreview.length === 0 ? (
                      <p className="text-xs text-text-secondary italic">No expenses published yet.</p>
                    ) : (
                      <ul className="divide-y divide-border-primary">
                        {topExpensesPreview.map((row) => (
                          <li key={row.id} className="flex items-start justify-between gap-3 py-2">
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-text-primary truncate">
                                {row.title}
                              </p>
                              {row.vendor && (
                                <p className="text-xs text-text-secondary truncate">{row.vendor}</p>
                              )}
                            </div>
                            <div className="text-right shrink-0">
                              <p className="text-sm font-bold text-text-primary">
                                {fmtMoney(row.amount)}
                              </p>
                              <p className="text-[10px] text-text-secondary">
                                {fmtShortDate(row.date)}
                              </p>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* ----------------------------------------------------------- */}
            {/*  Publication history                                        */}
            {/* ----------------------------------------------------------- */}
            <section className="card overflow-hidden">
              <div className="px-5 py-4 border-b border-border-primary bg-bg-base flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-cypress/10 flex items-center justify-center shrink-0">
                  <History size={18} className="text-cypress" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-text-primary">Publication history</h2>
                  <p className="text-xs text-text-secondary mt-0.5">
                    Every publish is saved. Restore a previous snapshot to roll back or to
                    use it as the starting point for a new draft.
                  </p>
                </div>
              </div>
              <div className="divide-y divide-border-primary">
                {history.length === 0 && (
                  <div className="px-5 py-6 text-center">
                    <p className="text-sm text-text-secondary">No publications yet.</p>
                  </div>
                )}
                {history.map((pub, idx) => {
                  const yearsInPub = Object.keys(pub.changeSummary)
                    .map(Number)
                    .sort((a, b) => b - a);
                  return (
                    <div key={pub.id} className="px-5 py-4 flex items-start gap-3">
                      <div className="relative flex flex-col items-center shrink-0 pt-0.5">
                        <div className="w-2.5 h-2.5 rounded-full bg-cypress ring-4 ring-cypress/15" />
                        {idx < history.length - 1 && (
                          <div className="w-px flex-1 bg-border-primary mt-1" style={{ minHeight: 28 }} />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3 flex-wrap">
                          <div>
                            <p className="text-sm font-semibold text-text-primary">
                              {idx === 0 ? "Latest publication" : relTime(pub.publishedAt)}
                            </p>
                            <p className="text-[11px] text-text-secondary flex items-center gap-1.5 mt-0.5">
                              <Clock size={11} />
                              {pub.publishedAt.toLocaleString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                                hour: "numeric",
                                minute: "2-digit",
                              })}
                              <span className="text-text-secondary">· by {pub.publishedBy}</span>
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => restorePublication(pub)}
                            className="text-xs font-semibold text-cypress hover:text-cypress-dark inline-flex items-center gap-1"
                          >
                            <RotateCcw size={12} /> Restore to draft
                          </button>
                        </div>

                        <div className="mt-2 space-y-1.5">
                          {yearsInPub.length === 0 ? (
                            <p className="text-xs text-text-secondary">No detailed notes.</p>
                          ) : (
                            yearsInPub.map((y) => (
                              <div
                                key={y}
                                className="flex items-start gap-2 text-xs text-text-secondary"
                              >
                                <span className="text-[10px] font-bold uppercase tracking-wide text-text-primary bg-gray-lightest border border-border-primary rounded-md px-1.5 py-0.5 shrink-0">
                                  {y}
                                </span>
                                <span className="leading-relaxed">
                                  {pub.changeSummary[y].join(" · ")}
                                </span>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* ------------------------------------------------------------ */}
          {/*  Sidebar                                                     */}
          {/* ------------------------------------------------------------ */}
          <aside className="xl:w-80 shrink-0 space-y-4">
            <div className="card p-5 xl:sticky xl:top-20">
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-9 h-9 rounded-xl bg-cypress/10 flex items-center justify-center">
                  <BonfireIcon id="finances" size={18} className="text-cypress" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-text-primary">Publish status</h3>
                  <p className="text-[11px] text-text-secondary">
                    Pushes changes to the resident app.
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-border-primary bg-gray-lightest/40 px-3 py-2.5 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary">Last published</span>
                  <span className="font-semibold text-text-primary">
                    {lastPublishedAt ? relTime(lastPublishedAt) : "Never"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary">Unpublished years</span>
                  <span
                    className={`font-semibold ${anyYearChanged ? "text-bonfire" : "text-text-primary"}`}
                  >
                    {YEAR_OPTIONS.filter(
                      (y) => !snapshotEqual(years[y], published[y])
                    ).join(", ") || "None"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-text-secondary">Snapshots stored</span>
                  <span className="font-semibold text-text-primary">{history.length}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={publish}
                disabled={!anyYearChanged}
                className="btn-primary w-full mt-3"
              >
                <Upload size={14} /> {justPublished ? "Published!" : "Publish updates"}
              </button>

              <button
                type="button"
                onClick={discard}
                disabled={!hasChanges}
                className="btn-ghost w-full mt-1.5 !justify-center"
              >
                <RotateCcw size={14} /> Discard changes to {activeYear}
              </button>

              {justPublished && (
                <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 mt-3">
                  <CheckCircle2 size={14} className="text-emerald-700 shrink-0 mt-0.5" />
                  <p className="text-xs text-emerald-900 leading-relaxed">
                    Numbers are now live in the resident app.
                  </p>
                </div>
              )}
            </div>

            {/* Tips */}
            <div className="card p-4">
              <h3 className="text-sm font-bold text-text-primary mb-2">Tips</h3>
              <ul className="space-y-2 text-xs text-text-secondary leading-relaxed">
                <li className="flex gap-2">
                  <span className="text-cypress mt-0.5">•</span>
                  Update after every reconciliation (monthly works well).
                </li>
                <li className="flex gap-2">
                  <span className="text-cypress mt-0.5">•</span>
                  Only top-level categories — residents don&apos;t need every transaction.
                </li>
                <li className="flex gap-2">
                  <span className="text-cypress mt-0.5">•</span>
                  Connect an accounting service to save time on every publish.
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </main>

      <ImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        activeYear={activeYear}
        onApplyCsv={applyCsvImport}
        integrations={integrations}
        onToggleIntegration={toggleIntegration}
      />
    </div>
  );
}
