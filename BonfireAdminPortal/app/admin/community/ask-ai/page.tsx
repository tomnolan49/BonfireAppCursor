"use client";

import { useState } from "react";
import { Topbar } from "@/components/dashboard/Topbar";
import { BonfireIcon } from "@/components/ui/BonfireIcon";
import { BonfireToggle } from "@/components/ui/BonfireToggle";
import { SearchAIOverlay } from "@/components/dashboard/SearchAIOverlay";
import {
  Plus, X, Upload, Link2, FileText, File, Image as ImageIcon,
  Globe, CheckCircle2, AlertCircle, Clock, MoreHorizontal,
  Zap, ShoppingCart, RefreshCw, Trash2,
  ChevronDown, Info, ExternalLink, FilePlus
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type SourceStatus = "active" | "processing" | "error" | "excluded";
type SourceType   = "pdf" | "doc" | "spreadsheet" | "image" | "url" | "text" | "auto";

interface KnowledgeSource {
  id: string;
  name: string;
  type: SourceType;
  status: SourceStatus;
  size?: string;
  addedDate: string;
  tokens: number;
  included: boolean;
  description?: string;
}

// ─── Mock data ────────────────────────────────────────────────────────────────

const INITIAL_SOURCES: KnowledgeSource[] = [
  { id: "s1", name: "Covenants-Restrictions.pdf",    type: "pdf",         status: "active",     size: "2.1 MB", addedDate: "Jan 12, 2026", tokens: 84_200,  included: true,  description: "CC&R document from initial AI onboarding" },
  { id: "s2", name: "Rules-Regulations-2025.pdf",    type: "pdf",         status: "active",     size: "847 KB", addedDate: "Jan 12, 2026", tokens: 31_540,  included: true,  description: "Community rules and regulations" },
  { id: "s3", name: "Residents-2026.xlsx",            type: "spreadsheet", status: "active",     size: "156 KB", addedDate: "Jan 12, 2026", tokens: 18_900,  included: true,  description: "Resident roster from AI onboarding" },
  { id: "s4", name: "Amenities-Map.jpg",              type: "image",       status: "active",     size: "1.2 MB", addedDate: "Jan 12, 2026", tokens: 4_200,   included: true,  description: "Community amenity map" },
  { id: "s5", name: "millsfarmhoa.com",               type: "url",         status: "active",     addedDate: "Jan 14, 2026", tokens: 22_400,  included: true,  description: "Community website (crawled 14 pages)" },
  { id: "s6", name: "Board-Meeting-Minutes-Q1.pdf",   type: "pdf",         status: "active",     size: "320 KB", addedDate: "Feb 3, 2026",  tokens: 12_100,  included: true  },
  { id: "s7", name: "Architectural-Guidelines.pdf",   type: "pdf",         status: "processing", size: "1.8 MB", addedDate: "Apr 11, 2026", tokens: 0,       included: false },
  { id: "s8", name: "Pool-Renovation-FAQ.pdf",        type: "pdf",         status: "error",      size: "214 KB", addedDate: "Apr 9, 2026",  tokens: 0,       included: false, description: "Failed: file appears to be password-protected" },
  { id: "s9", name: "Newsletter-Archive-2024.pdf",    type: "pdf",         status: "active",     size: "4.2 MB", addedDate: "Mar 18, 2026", tokens: 96_800,  included: false, description: "Excluded from AI corpus to save tokens" },
];

// Token plan data
const TOKEN_PLAN = {
  used:  847_320,
  total: 1_000_000,
  resetDate: "May 1, 2026",
  plan: "Starter",
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function fmtTokens(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000)     return `${(n / 1_000).toFixed(0)}K`;
  return String(n);
}

const TYPE_ICONS: Record<SourceType, React.ReactNode> = {
  pdf:         <FileText  size={14} className="text-bonfire"      />,
  doc:         <File      size={14} className="text-ocean"        />,
  spreadsheet: <FileText  size={14} className="text-cypress"      />,
  image:       <ImageIcon size={14} className="text-indigo-stroke"/>,
  url:         <Globe     size={14} className="text-amber-600"    />,
  text:        <FileText  size={14} className="text-text-secondary"/>,
  auto:        <BonfireIcon id="ask-ai" size={14} className="text-cypress" />,
};

const TYPE_BG: Record<SourceType, string> = {
  pdf:         "bg-bonfire/10",
  doc:         "bg-ocean/10",
  spreadsheet: "bg-cypress/10",
  image:       "bg-indigo-stroke/10",
  url:         "bg-amber-50",
  text:        "bg-gray-lightest",
  auto:        "bg-cypress/10",
};

const STATUS_CONFIG: Record<SourceStatus, { label: string; icon: React.ReactNode; bg: string; text: string; border: string }> = {
  active:     { label: "Active",      icon: <CheckCircle2 size={10} />, bg: "bg-cypress/10",     text: "text-cypress",      border: "border-cypress/20" },
  processing: { label: "Processing",  icon: <Clock        size={10} />, bg: "bg-amber-50",        text: "text-amber-700",    border: "border-amber-200"  },
  error:      { label: "Error",       icon: <AlertCircle  size={10} />, bg: "bg-bonfire/10",      text: "text-bonfire",      border: "border-bonfire/20" },
  excluded:   { label: "Excluded",    icon: <X            size={10} />, bg: "bg-gray-lightest",   text: "text-text-secondary", border: "border-gray-light" },
};

// ─── Add Source Panel ─────────────────────────────────────────────────────────

function AddSourcePanel({ onClose, onAdd }: { onClose: () => void; onAdd: (s: KnowledgeSource) => void }) {
  const [tab, setTab] = useState<"file" | "url" | "text">("file");
  const [url, setUrl]   = useState("");
  const [text, setText] = useState("");
  const [textName, setTextName] = useState("");
  const [dragging, setDragging] = useState(false);

  function handleAdd() {
    if (tab === "url" && url.trim()) {
      onAdd({ id: `s${Date.now()}`, name: url.trim().replace(/^https?:\/\//, ""), type: "url", status: "processing", addedDate: "Just now", tokens: 0, included: false });
    } else if (tab === "text" && text.trim() && textName.trim()) {
      onAdd({ id: `s${Date.now()}`, name: textName.trim(), type: "text", status: "processing", addedDate: "Just now", tokens: 0, included: false, description: text.substring(0, 120) });
    }
    onClose();
  }

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]" onClick={onClose} />
      <div className="fixed right-0 top-0 z-50 h-full w-full max-w-md bg-white shadow-modal flex flex-col animate-slide-in" role="dialog" aria-modal="true">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border-primary flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-cypress/10 flex items-center justify-center">
              <FilePlus size={16} className="text-cypress" />
            </div>
            <p className="text-sm font-bold text-text-primary">Add Knowledge Source</p>
          </div>
          <button type="button" onClick={onClose} className="w-7 h-7 rounded-lg hover:bg-gray-lightest flex items-center justify-center text-text-secondary">
            <X size={15} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border-primary flex-shrink-0">
          {(["file", "url", "text"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`flex-1 py-3 text-sm font-semibold capitalize transition-colors relative ${tab === t ? "text-text-primary" : "text-text-secondary hover:text-text-primary"}`}
            >
              {t === "file" ? "Upload File" : t === "url" ? "Website / URL" : "Paste Text"}
              {tab === t && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-cypress rounded-full" />}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
          {tab === "file" && (
            <div>
              <p className="text-xs text-text-secondary mb-3 leading-relaxed">
                Upload PDFs, Word docs, spreadsheets, or images. Bonfire AI will extract and index the content into your community&apos;s knowledge base.
              </p>
              <div
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => { e.preventDefault(); setDragging(false); }}
                className={`border-2 border-dashed rounded-2xl p-8 text-center transition-colors cursor-pointer ${dragging ? "border-cypress bg-cypress/10" : "border-cypress/30 bg-cypress/5 hover:border-cypress/60 hover:bg-cypress/10"}`}
              >
                <Upload size={24} className="text-cypress mx-auto mb-3" />
                <p className="text-sm font-bold text-cypress">Drop files here or click to browse</p>
                <p className="text-xs text-text-secondary mt-1">PDF, DOCX, XLSX, JPG, PNG — max 25 MB each</p>
              </div>
              <div className="mt-4 space-y-2">
                <p className="text-[10px] font-bold text-text-secondary uppercase tracking-wide">Supported file types</p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { icon: <FileText size={13} className="text-bonfire" />,       label: "PDF documents"    },
                    { icon: <File     size={13} className="text-ocean" />,         label: "Word docs (.docx)" },
                    { icon: <FileText size={13} className="text-cypress" />,       label: "Excel / CSV"      },
                    { icon: <ImageIcon size={13} className="text-indigo-stroke" />, label: "Images (JPG, PNG)" },
                  ].map((f) => (
                    <div key={f.label} className="flex items-center gap-2 rounded-xl bg-gray-lightest px-3 py-2">
                      {f.icon}
                      <span className="text-xs text-text-secondary">{f.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === "url" && (
            <div className="space-y-4">
              <p className="text-xs text-text-secondary leading-relaxed">
                Add a website URL and Bonfire AI will crawl and index its content. Great for community websites, HOA portals, or linked documents.
              </p>
              <div>
                <label className="label">Website or document URL</label>
                <div className="relative">
                  <Link2 size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
                  <input
                    className="input pl-8"
                    placeholder="https://millsfarmhoa.com"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                  />
                </div>
              </div>
              <div className="rounded-2xl bg-bg-base border border-border-primary px-4 py-3 space-y-1.5">
                <p className="text-xs font-bold text-text-primary flex items-center gap-1.5"><Info size={11} className="text-cypress" /> How URL indexing works</p>
                <p className="text-xs text-text-secondary leading-relaxed">Bonfire AI will crawl up to 50 pages from the given domain and extract text content. Dynamic content (JavaScript-rendered pages) may not be fully indexed. Re-index at any time to refresh.</p>
              </div>
            </div>
          )}

          {tab === "text" && (
            <div className="space-y-4">
              <p className="text-xs text-text-secondary leading-relaxed">
                Paste any text — FAQs, policies, notes, or custom instructions — that you want Bonfire AI to know about your community.
              </p>
              <div>
                <label className="label">Source name</label>
                <input className="input" placeholder="e.g. Pool Rules FAQ" value={textName} onChange={(e) => setTextName(e.target.value)} />
              </div>
              <div>
                <label className="label">Content</label>
                <textarea
                  className="input resize-none min-h-[160px] text-sm leading-relaxed"
                  placeholder="Paste your text here…"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
                <p className="text-[10px] text-text-secondary mt-1">{text.length} characters</p>
              </div>
            </div>
          )}
        </div>

        <div className="px-5 py-4 border-t border-border-primary flex-shrink-0 flex items-center gap-3">
          <button type="button" onClick={onClose} className="btn-secondary flex-1 text-sm">Cancel</button>
          <button
            type="button"
            onClick={handleAdd}
            disabled={tab === "url" ? !url.trim() : tab === "text" ? !text.trim() || !textName.trim() : false}
            className="btn-primary flex-1 text-sm disabled:opacity-50"
          >
            {tab === "file" ? "Choose file" : "Add to knowledge base"}
          </button>
        </div>
      </div>
    </>
  );
}

// ─── Source Row ───────────────────────────────────────────────────────────────

function SourceRow({
  source, onToggle, onDelete,
}: {
  source: KnowledgeSource;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const isProcessing = source.status === "processing";
  const isError = source.status === "error";

  return (
    <div className={`flex items-center gap-4 px-4 py-3.5 rounded-2xl border transition-all ${
      source.included
        ? "border-border-primary bg-white hover:shadow-card"
        : "border-dashed border-gray-light bg-gray-lightest/30"
    }`}>
      {/* File type icon */}
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${TYPE_BG[source.type]} ${source.included ? "" : "opacity-50"}`}>
        {TYPE_ICONS[source.type]}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-semibold truncate ${source.included ? "text-text-primary" : "text-text-secondary"}`}>
          {source.name}
        </p>
        <div className="flex items-center gap-3 mt-0.5 flex-wrap">
          {source.size && <span className="text-xs text-text-secondary">{source.size}</span>}
          <span className="text-xs text-text-secondary">Added {source.addedDate}</span>
          {source.tokens > 0 && (
            <span className="text-xs text-text-secondary flex items-center gap-0.5">
              <Zap size={9} className="text-cypress" /> {fmtTokens(source.tokens)} tokens
            </span>
          )}
          {isError && source.description && (
            <span className="text-xs text-bonfire flex items-center gap-0.5">
              <AlertCircle size={9} /> {source.description}
            </span>
          )}
        </div>
      </div>

      {/* ── Status badges (non-interactive) ── */}
      {isProcessing && (
        <span className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-1.5 flex-shrink-0">
          <Clock size={11} className="animate-spin-slow" /> Indexing…
        </span>
      )}
      {isError && (
        <button
          type="button"
          onClick={() => onDelete()}
          className="flex items-center gap-1.5 text-xs font-semibold text-bonfire bg-bonfire/10 border border-bonfire/20 rounded-xl px-3 py-1.5 flex-shrink-0 hover:bg-bonfire/20 transition-colors"
        >
          <AlertCircle size={11} /> Failed — remove
        </button>
      )}

      {/* ── Corpus toggle ── */}
      {!isProcessing && !isError && (
        <BonfireToggle
          checked={source.included}
          onChange={onToggle}
          label={source.included ? "Remove from AI corpus" : "Add to AI corpus"}
        />
      )}

      {/* Overflow menu */}
      <div className="relative flex-shrink-0">
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          className="w-7 h-7 rounded-lg hover:bg-gray-lightest flex items-center justify-center text-text-secondary"
        >
          <MoreHorizontal size={14} />
        </button>
        {menuOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
            <div className="absolute right-0 top-full mt-1 z-20 w-44 rounded-2xl border border-border-primary bg-white shadow-modal py-1 overflow-hidden">
              {source.type === "url" && (
                <button type="button" onClick={() => setMenuOpen(false)} className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-text-primary hover:bg-gray-lightest">
                  <RefreshCw size={12} className="text-text-secondary" /> Re-index URL
                </button>
              )}
              <button type="button" onClick={() => { onDelete(); setMenuOpen(false); }} className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-bonfire hover:bg-bonfire/5">
                <Trash2 size={12} /> Remove source
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

const INITIAL_AI_SETTINGS = [
  { id: "search",    label: "Search & discovery",      desc: "Residents can search community documents and get AI answers in the app",             enabled: true  },
  { id: "admin",     label: "Admin AI assistance",      desc: "Enable AI suggestions and drafting tools throughout the admin portal",               enabled: true  },
  { id: "summarize", label: "Auto-summarize documents", desc: "Automatically generate plain-language summaries when new files are added",           enabled: true  },
  { id: "violation", label: "Violation detection",      desc: "AI scans community rules and flags potential violations from resident submissions",   enabled: false },
  { id: "notif",     label: "Smart notifications",      desc: "AI suggests optimal send times and personalized content for notifications",          enabled: false },
];

export default function AskAIPage() {
  const [sources, setSources] = useState<KnowledgeSource[]>(INITIAL_SOURCES);
  const [showAdd, setShowAdd] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [filterTab, setFilterTab] = useState<"all" | "active" | "error">("all");
  const [aiSettings, setAiSettings] = useState(INITIAL_AI_SETTINGS);

  function toggleAiSetting(id: string) {
    setAiSettings((prev) => prev.map((s) => s.id === id ? { ...s, enabled: !s.enabled } : s));
  }

  const activeSources  = sources.filter((s) => s.status === "active" && s.included);
  const processingCount = sources.filter((s) => s.status === "processing").length;
  const errorCount     = sources.filter((s) => s.status === "error").length;
  const totalTokensUsed = activeSources.reduce((s, x) => s + x.tokens, 0);
  const tokenPct = (TOKEN_PLAN.used / TOKEN_PLAN.total) * 100;
  const tokenNearLimit = tokenPct >= 80;

  const filtered = sources.filter((s) => {
    if (filterTab === "active") return s.status === "active";
    if (filterTab === "error")  return s.status === "error" || s.status === "processing";
    return true;
  });

  function toggleSource(id: string) {
    setSources((prev) => prev.map((s) => s.id === id ? { ...s, included: !s.included } : s));
  }

  function deleteSource(id: string) {
    setSources((prev) => prev.filter((s) => s.id !== id));
  }

  function addSource(s: KnowledgeSource) {
    setSources((prev) => [s, ...prev]);
  }

  return (
    <div>
      <Topbar title="AI Knowledge Base" />

      <main className="p-6 space-y-5 max-w-6xl">

        {/* ── Token Usage Card ── */}
        <div className={`card overflow-hidden ${tokenNearLimit ? "border-amber-200" : ""}`}>
          <div className={`px-5 py-4 border-b flex items-start justify-between gap-4 ${tokenNearLimit ? "bg-amber-50 border-amber-200" : "bg-bg-base border-border-primary"}`}>
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${tokenNearLimit ? "bg-amber-100 text-amber-600" : "bg-cypress/10 text-cypress"}`}>
                <Zap size={18} />
              </div>
              <div>
                <p className="text-sm font-bold text-text-primary">AI Token Usage</p>
                <p className="text-xs text-text-secondary">{TOKEN_PLAN.plan} plan · Resets {TOKEN_PLAN.resetDate}</p>
              </div>
            </div>
            <div className="text-right flex-shrink-0">
              <p className={`text-lg font-bold ${tokenNearLimit ? "text-amber-700" : "text-text-primary"}`}>
                {fmtTokens(TOKEN_PLAN.used)} <span className="text-sm font-normal text-text-secondary">/ {fmtTokens(TOKEN_PLAN.total)}</span>
              </p>
              <p className="text-xs text-text-secondary">{Math.round(tokenPct)}% used</p>
            </div>
          </div>

          <div className="px-5 py-4 space-y-4">
            {/* Progress bar */}
            <div>
              <div className="h-2.5 w-full rounded-full bg-gray-lightest overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${tokenNearLimit ? "bg-amber-500" : "bg-cypress"}`}
                  style={{ width: `${Math.min(tokenPct, 100)}%` }}
                />
              </div>
              <div className="flex items-center justify-between mt-1.5">
                <p className="text-[10px] text-text-secondary">{fmtTokens(TOKEN_PLAN.used)} used in indexed sources</p>
                <p className="text-[10px] text-text-secondary">{fmtTokens(TOKEN_PLAN.total - TOKEN_PLAN.used)} remaining</p>
              </div>
            </div>

            {/* Stats row — nested inside the Token Usage card */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: "Active sources",   value: String(activeSources.length),   color: "text-cypress"      },
                { label: "Processing",        value: String(processingCount),         color: "text-amber-600"    },
                { label: "Errors",            value: String(errorCount),              color: errorCount > 0 ? "text-bonfire" : "text-text-secondary" },
                { label: "Corpus tokens",     value: fmtTokens(totalTokensUsed),     color: "text-text-primary" },
              ].map((s) => (
                <div key={s.label} className="rounded-xl bg-bg-base border border-border-primary px-3 py-2.5 text-center">
                  <p className={`text-base font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-[10px] text-text-secondary">{s.label}</p>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3">
              {tokenNearLimit && (
                <div className="flex-1 flex items-center gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2">
                  <AlertCircle size={13} className="text-amber-600 flex-shrink-0" />
                  <p className="text-xs text-amber-700 flex-1">You&apos;re approaching your token limit. Add more tokens to keep AI responses running smoothly.</p>
                </div>
              )}
              <button type="button" className="flex items-center gap-2 btn-secondary text-sm flex-shrink-0">
                <ShoppingCart size={13} /> Buy more tokens
              </button>
              <button type="button" className="flex items-center gap-2 btn-secondary text-sm flex-shrink-0">
                <ChevronDown size={13} /> Upgrade plan
              </button>
            </div>
          </div>
        </div>

        {/* ── How AI Search works callout ── */}
        <div className="card px-5 py-4 flex items-start gap-4 border-cypress/20 bg-cypress/5">
          <div className="w-9 h-9 rounded-xl bg-cypress/15 flex items-center justify-center flex-shrink-0 mt-0.5">
            <BonfireIcon id="ask-ai" size={16} className="text-cypress" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold text-cypress">How AI Knowledge works</p>
            <p className="text-xs text-text-secondary mt-1 leading-relaxed">
              Every document, URL, and piece of text you add here becomes part of your community&apos;s AI knowledge base. When you or your residents search or ask questions via the Bonfire app, the AI uses this corpus to give accurate, community-specific answers.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowSearch(true)}
            className="flex items-center gap-1.5 text-xs font-bold text-cypress hover:underline flex-shrink-0 mt-0.5"
          >
            Try AI Search <ExternalLink size={11} />
          </button>
        </div>

        {/* ── Knowledge Sources ── */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-text-primary">Knowledge Sources</h2>
              <p className="text-xs text-text-secondary mt-0.5">Documents, URLs, and text that Bonfire AI uses to answer questions</p>
            </div>
            <button
              type="button"
              onClick={() => setShowAdd(true)}
              className="btn-primary text-sm py-2 gap-1.5"
            >
              <Plus size={14} /> Add Source
            </button>
          </div>

          {/* Filter tabs */}
          <div className="flex items-center gap-1 border-b border-border-primary">
            {(["all", "active", "error"] as const).map((t) => {
              const labels: Record<typeof t, string> = {
                all:    `All (${sources.length})`,
                active: `Active (${sources.filter((s) => s.status === "active").length})`,
                error:  `Needs attention (${processingCount + errorCount})`,
              };
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setFilterTab(t)}
                  className={`relative px-3 py-2.5 text-xs font-semibold transition-colors ${filterTab === t ? "text-text-primary" : "text-text-secondary hover:text-text-primary"}`}
                >
                  {labels[t]}
                  {t === "error" && (processingCount + errorCount) > 0 && (
                    <span className="ml-1 w-1.5 h-1.5 rounded-full bg-bonfire inline-block align-middle" />
                  )}
                  {filterTab === t && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-cypress rounded-full" />}
                </button>
              );
            })}
          </div>

          {/* Source list */}
          <div className="space-y-2">
            {/* Active included sources */}
            {filtered.some((s) => s.included) && (
              <p className="text-[10px] font-bold text-text-secondary uppercase tracking-wide px-1 pt-1">Included in AI corpus</p>
            )}
            {filtered.filter((s) => s.included).map((s) => (
              <SourceRow key={s.id} source={s} onToggle={() => toggleSource(s.id)} onDelete={() => deleteSource(s.id)} />
            ))}

            {/* Excluded / non-included */}
            {filtered.some((s) => !s.included) && (
              <p className="text-[10px] font-bold text-text-secondary uppercase tracking-wide px-1 pt-3">Not included</p>
            )}
            {filtered.filter((s) => !s.included).map((s) => (
              <SourceRow key={s.id} source={s} onToggle={() => toggleSource(s.id)} onDelete={() => deleteSource(s.id)} />
            ))}
          </div>

          {/* Empty state */}
          {filtered.length === 0 && (
            <div className="py-12 text-center card">
              <div className="w-12 h-12 rounded-2xl bg-cypress/10 flex items-center justify-center mx-auto mb-3">
                <BonfireIcon id="ask-ai" size={22} className="text-cypress" />
              </div>
              <p className="text-sm font-semibold text-text-primary">No sources yet</p>
              <p className="text-xs text-text-secondary mt-1">Add documents, URLs, or text to build your AI knowledge base.</p>
              <button type="button" onClick={() => setShowAdd(true)} className="btn-primary text-sm mt-4 mx-auto gap-1.5">
                <Plus size={14} /> Add First Source
              </button>
            </div>
          )}
        </div>

        {/* ── AI Settings ── */}
        <div className="card px-5 py-5 space-y-4">
          <div>
            <h2 className="text-sm font-bold text-text-primary">AI Behavior Settings</h2>
            <p className="text-xs text-text-secondary mt-0.5">Control how Bonfire AI responds to your community</p>
          </div>

          {aiSettings.map((setting) => (
            <div key={setting.id} className="flex items-center justify-between gap-4 py-2 border-b border-border-primary last:border-0">
              <div className="flex-1">
                <p className="text-sm font-semibold text-text-primary">{setting.label}</p>
                <p className="text-xs text-text-secondary mt-0.5 leading-relaxed">{setting.desc}</p>
              </div>
              <BonfireToggle
                checked={setting.enabled}
                onChange={() => toggleAiSetting(setting.id)}
                label={setting.label}
              />
            </div>
          ))}
        </div>
      </main>

      {/* Add source panel */}
      {showAdd && <AddSourcePanel onClose={() => setShowAdd(false)} onAdd={addSource} />}

      {/* AI Search overlay (Try AI Search button) */}
      {showSearch && <SearchAIOverlay onClose={() => setShowSearch(false)} />}
    </div>
  );
}
