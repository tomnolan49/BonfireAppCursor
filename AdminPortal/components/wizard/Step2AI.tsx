"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useDropzone } from "react-dropzone";
import {
  FileText, FileSpreadsheet, Image, Globe, Upload,
  CheckCircle2, Loader2, ChevronDown, ChevronUp, Pencil, Plus, Trash2, Link2
} from "lucide-react";
import { ProgressBar } from "../ui/ProgressBar";
import { MOCK_FILES, MOCK_AMENITIES, MOCK_VIOLATIONS, type MockFile, type ViolationCategory } from "@/lib/mock-data";

const FILE_ICONS: Record<string, React.ReactNode> = {
  pdf: <FileText size={16} className="text-bonfire" />,
  doc: <FileText size={16} className="text-ocean" />,
  xlsx: <FileSpreadsheet size={16} className="text-green-600" />,
  img: <Image size={16} className="text-indigo-stroke" />,
  html: <Globe size={16} className="text-cypress" />,
  url: <Globe size={16} className="text-cypress" />,
};

interface Step2Props {
  communityName: string;
  description: string;
  amenities: typeof MOCK_AMENITIES;
  violations: ViolationCategory[];
  onDescriptionChange: (d: string) => void;
  onAmenitiesChange: (a: typeof MOCK_AMENITIES) => void;
  onViolationsChange: (v: ViolationCategory[]) => void;
  /** Called once when document analysis finishes (residences identified for plan step). */
  onAnalysisComplete?: () => void;
  onNext: () => void;
  onSkip: () => void;
}

type Phase = "upload" | "analyzing" | "done";

export function Step2AI({
  communityName,
  description,
  amenities,
  violations,
  onDescriptionChange,
  onAmenitiesChange,
  onViolationsChange,
  onAnalysisComplete,
  onNext,
  onSkip,
}: Step2Props) {
  const [files, setFiles] = useState<MockFile[]>(MOCK_FILES.map((f) => ({ ...f })));
  const [phase, setPhase] = useState<Phase>("upload");
  const [expandedSnippets, setExpandedSnippets] = useState<Set<string>>(new Set());
  const [editingDesc, setEditingDesc] = useState(false);
  const [activeSection, setActiveSection] = useState<"description" | "amenities" | "violations" | null>(null);
  const [urlInput, setUrlInput] = useState("");
  const urlInputRef = useRef<HTMLInputElement>(null);

  const addUrl = useCallback(() => {
    const raw = urlInput.trim();
    if (!raw) return;
    const url = raw.startsWith("http") ? raw : `https://${raw}`;
    const label = url.replace(/^https?:\/\//, "").split("/")[0];
    const newFile: MockFile = {
      id: `url-${Date.now()}`,
      name: label,
      type: "url",
      size: "URL",
      status: "pending",
      progress: 0,
    };
    setFiles((prev) => [...prev, newFile]);
    setUrlInput("");
    urlInputRef.current?.focus();
  }, [urlInput]);

  const onDrop = useCallback((accepted: File[]) => {
    const newFiles: MockFile[] = accepted.map((f) => ({
      id: `uf-${Date.now()}-${f.name}`,
      name: f.name,
      type: f.name.endsWith(".pdf") ? "pdf" : f.name.endsWith(".xlsx") ? "xlsx" : f.name.endsWith(".doc") || f.name.endsWith(".docx") ? "doc" : "img",
      size: `${(f.size / 1024 / 1024).toFixed(1)} MB`,
      status: "pending" as const,
      progress: 0,
    }));
    setFiles((prev) => [...prev, ...newFiles]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop });

  const startAnalysis = useCallback(() => {
    setPhase("analyzing");
    const delays = [800, 2200, 3800, 5200, 6500];
    files.forEach((f, i) => {
      // Start each file
      setTimeout(() => {
        setFiles((prev) =>
          prev.map((pf) => (pf.id === f.id ? { ...pf, status: "analyzing", progress: 10 } : pf))
        );
        // Fake incremental progress
        const tick = setInterval(() => {
          setFiles((prev) => {
            const cur = prev.find((pf) => pf.id === f.id);
            if (!cur || cur.progress >= 90) { clearInterval(tick); return prev; }
            return prev.map((pf) => pf.id === f.id ? { ...pf, progress: pf.progress + Math.random() * 18 } : pf);
          });
        }, 300);
      }, delays[i] || i * 1200);

      // Finish each file
      setTimeout(() => {
        setFiles((prev) =>
          prev.map((pf) => (pf.id === f.id ? { ...pf, status: "done", progress: 100 } : pf))
        );
      }, (delays[i] || i * 1200) + 2000);
    });

    // After all done, show results
    setTimeout(() => setPhase("done"), 9000);
  }, [files]);

  useEffect(() => {
    if (phase === "done") {
      setActiveSection("description");
      onAnalysisComplete?.();
    }
  }, [phase, onAnalysisComplete]);

  const toggleSnippet = (id: string) => {
    setExpandedSnippets((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleAmenity = (id: string) => {
    onAmenitiesChange(amenities.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a)));
  };

  return (
    <div className="animate-fade-up space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-text-primary">
          {phase === "done" ? "Review AI-generated setup" : "Let Bonfire AI onboard your community"}
        </h2>
        <p className="mt-1.5 text-text-secondary text-sm">
          {phase === "done"
            ? "Everything below was extracted from your documents. Edit anything before continuing."
            : `Upload your community's documents and we'll configure ${communityName || "your community"} instantly.`}
        </p>
      </div>

      {/* Upload area */}
      {phase === "upload" && (
        <>
          {/* File drop zone */}
          <div
            {...getRootProps()}
            className={`rounded-2xl border-2 border-dashed p-8 text-center cursor-pointer transition-all duration-200 ${
              isDragActive ? "border-cypress bg-cypress/5" : "border-border-primary hover:border-cypress/50 hover:bg-gray-lightest/50"
            }`}
          >
            <input {...getInputProps()} />
            <div className="mx-auto mb-4 w-14 h-14 rounded-2xl bg-cypress/10 flex items-center justify-center">
              <Upload size={24} className="text-cypress" />
            </div>
            <p className="font-semibold text-text-primary">Drop files here or click to browse</p>
            <p className="text-sm text-text-secondary mt-1">
              PDFs, Word docs, spreadsheets, images, HTML files
            </p>
          </div>

          {/* URL input */}
          <div className="rounded-xl border border-border-primary bg-white px-4 py-3 flex items-center gap-3">
            <Link2 size={15} className="text-text-secondary flex-shrink-0" />
            <input
              ref={urlInputRef}
              className="flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-secondary outline-none"
              placeholder="Paste a website URL (e.g. https://your-hoa-website.com)"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addUrl(); } }}
            />
            <button
              type="button"
              onClick={addUrl}
              disabled={!urlInput.trim()}
              className="flex-shrink-0 flex items-center gap-1.5 rounded-lg bg-cypress/10 hover:bg-cypress/20 disabled:opacity-40 disabled:cursor-default text-cypress text-xs font-bold px-3 py-1.5 transition-colors"
            >
              <Plus size={13} />
              Add URL
            </button>
          </div>

          {/* File + URL list */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider">
              {files.length} item{files.length !== 1 ? "s" : ""} ready for analysis
            </p>
            {files.map((f) => (
              <div key={f.id} className="card flex items-center gap-3 px-4 py-3">
                {FILE_ICONS[f.type] || <FileText size={16} />}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-text-primary truncate">{f.name}</p>
                  <p className="text-xs text-text-secondary">{f.size}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setFiles((prev) => prev.filter((pf) => pf.id !== f.id))}
                  className="text-text-secondary hover:text-bonfire transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>

          {/* Action row — Analyze button + skip link together */}
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={onSkip}
              className="text-sm font-semibold text-text-secondary hover:text-text-primary underline underline-offset-2 transition-colors"
            >
              Skip — set up manually
            </button>
            <button
              type="button"
              onClick={startAnalysis}
              disabled={files.length === 0}
              className="btn-primary px-8 py-3 text-base gap-2"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-white">
                <path d="M8 2L10.09 6.26L14.85 6.93L11.43 10.27L12.18 15.02L8 12.77L3.82 15.02L4.57 10.27L1.15 6.93L5.91 6.26L8 2Z" fill="currentColor" />
              </svg>
              Analyze with Bonfire AI
            </button>
          </div>
        </>
      )}

      {/* Analyzing phase */}
      {(phase === "analyzing" || phase === "done") && (
        <div className="space-y-3">
          {phase === "analyzing" && (
            <div className="flex items-center gap-3 rounded-xl bg-cypress/5 border border-cypress/20 px-4 py-3">
              <Loader2 size={18} className="text-cypress animate-spin" />
              <p className="text-sm font-semibold text-cypress">
                Bonfire AI is analyzing your documents…
              </p>
            </div>
          )}

          {files.map((f) => (
            <div key={f.id} className="card px-4 py-3 space-y-2">
              <div className="flex items-center gap-3">
                {FILE_ICONS[f.type] || <FileText size={16} />}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-text-primary truncate">{f.name}</p>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      {f.status === "done" ? (
                        <CheckCircle2 size={16} className="text-cypress" />
                      ) : f.status === "analyzing" ? (
                        <Loader2 size={14} className="text-cypress animate-spin" />
                      ) : (
                        <span className="text-xs text-text-secondary">Queued</span>
                      )}
                    </div>
                  </div>
                  {f.status !== "pending" && (
                    <ProgressBar value={f.progress} className="mt-1.5" />
                  )}
                </div>
              </div>

              {/* Extracted snippet */}
              {f.status === "done" && f.extractedSnippet && (
                <div>
                  <button
                    type="button"
                    onClick={() => toggleSnippet(f.id)}
                    className="flex items-center gap-1 text-xs font-semibold text-cypress hover:underline"
                  >
                    {expandedSnippets.has(f.id) ? "Hide" : "Show"} extracted data
                    {expandedSnippets.has(f.id) ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                  </button>
                  {expandedSnippets.has(f.id) && (
                    <div className="mt-2 rounded-lg bg-gray-lightest px-3 py-2.5 text-xs text-text-secondary font-mono leading-relaxed">
                      {f.extractedSnippet}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* AI Results */}
      {phase === "done" && (
        <div className="space-y-4 pt-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-cypress">
            <CheckCircle2 size={16} />
            AI analysis complete — review and edit your community setup below
          </div>

          {/* Description */}
          <ResultSection
            title="Community Description"
            active={activeSection === "description"}
            onToggle={() => setActiveSection(activeSection === "description" ? null : "description")}
          >
            {editingDesc ? (
              <div>
                <textarea
                  className="input min-h-[120px] resize-none leading-relaxed"
                  value={description}
                  onChange={(e) => onDescriptionChange(e.target.value)}
                />
                <button type="button" onClick={() => setEditingDesc(false)} className="btn-primary mt-2 py-2 px-4 text-sm">
                  Save
                </button>
              </div>
            ) : (
              <div className="group relative">
                <p className="text-sm text-text-secondary leading-relaxed">{description}</p>
                <button
                  type="button"
                  onClick={() => setEditingDesc(true)}
                  className="mt-2 flex items-center gap-1 text-xs font-semibold text-cypress hover:underline"
                >
                  <Pencil size={11} /> Edit description
                </button>
              </div>
            )}
          </ResultSection>

          {/* Amenities */}
          <ResultSection
            title={`Amenities (${amenities.filter((a) => a.enabled).length} enabled)`}
            active={activeSection === "amenities"}
            onToggle={() => setActiveSection(activeSection === "amenities" ? null : "amenities")}
          >
            <div className="grid grid-cols-2 gap-2">
              {amenities.map((a) => (
                <label
                  key={a.id}
                  className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 cursor-pointer transition-all duration-150 ${
                    a.enabled ? "border-cypress/40 bg-cypress/5" : "border-border-primary bg-white hover:bg-gray-lightest"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={a.enabled}
                    onChange={() => toggleAmenity(a.id)}
                    className="accent-cypress w-4 h-4"
                  />
                  <span className={`text-sm font-medium ${a.enabled ? "text-text-primary" : "text-text-secondary"}`}>
                    {a.name}
                  </span>
                </label>
              ))}
            </div>
          </ResultSection>

          {/* Violations */}
          <ResultSection
            title={`Violation Categories (${violations.length})`}
            active={activeSection === "violations"}
            onToggle={() => setActiveSection(activeSection === "violations" ? null : "violations")}
          >
            <div className="space-y-2">
              {violations.map((v, i) => (
                <div key={v.id} className="flex items-start gap-2 rounded-xl border border-border-primary bg-gray-lightest/50 px-3 py-2.5">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide">{v.category}</p>
                    <input
                      className="mt-0.5 w-full bg-transparent text-sm text-text-primary outline-none border-b border-transparent focus:border-cypress"
                      value={v.rule}
                      onChange={(e) => {
                        const next = [...violations];
                        next[i] = { ...v, rule: e.target.value };
                        onViolationsChange(next);
                      }}
                    />
                  </div>
                  <span className="flex-shrink-0 text-xs font-semibold text-bonfire bg-bonfire/10 rounded-lg px-2 py-1 mt-0.5">
                    {v.fine}
                  </span>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  onViolationsChange([
                    ...violations,
                    { id: `v${Date.now()}`, category: "New Category", rule: "", fine: "$0" },
                  ])
                }
                className="btn-ghost gap-1.5 text-xs"
              >
                <Plus size={12} /> Add category
              </button>
            </div>
          </ResultSection>
        </div>
      )}

      {phase === "done" && (
        <div className="flex justify-end pt-4">
          <button type="button" onClick={onNext} className="btn-primary px-8 py-3 text-base">
            Continue to Plan Selection
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}

function ResultSection({
  title,
  active,
  onToggle,
  children,
}: {
  title: string;
  active: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className={`card overflow-hidden transition-all duration-200 ${active ? "ring-2 ring-cypress/30" : ""}`}>
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-gray-lightest/50 transition-colors"
      >
        <span className="text-sm font-bold text-text-primary">{title}</span>
        {active ? <ChevronUp size={16} className="text-text-secondary" /> : <ChevronDown size={16} className="text-text-secondary" />}
      </button>
      {active && <div className="px-5 pb-5">{children}</div>}
    </div>
  );
}
