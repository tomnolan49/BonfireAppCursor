"use client";

import { useState, useRef } from "react";
import { Topbar } from "@/components/dashboard/Topbar";
import { StatCard } from "@/components/dashboard/StatCard";
import { BonfireIcon } from "@/components/ui/BonfireIcon";
import { BonfireToggle } from "@/components/ui/BonfireToggle";
import {
  Plus, X, Search, MoreHorizontal, FileText, Upload,
  CreditCard, GripVertical, Pencil, Trash2, CheckCircle2,
  XCircle, Clock, ChevronDown, DollarSign, ChevronRight,
  AlertCircle, File,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type RequestStatus = "pending" | "approved" | "rejected";
type SectionType   = "text" | "files" | "payment";
type FeeHandling   = "absorb" | "add-on";

interface FormSection {
  id: string;
  type: SectionType;
  title: string;
  instructions: string;
  required: boolean;
  // payment fields
  feeAmount?: number;
  feeHandling?: FeeHandling;
  costDetails?: string;
}

interface RequestTemplate {
  id: string;
  name: string;
  description: string;
  instructions: string;
  active: boolean;
  sections: FormSection[];
}

interface IncomingRequest {
  id: string;
  typeId: string;
  typeName: string;
  /** Street address of the residence this request applies to. */
  residenceAddress: string;
  /** App user who submitted the form (may be owner, co-owner, tenant, etc.). */
  submittedByName: string;
  submittedByInitials: string;
  submittedDate: string;
  status: RequestStatus;
  approvedDate?: string;
  approvedBy?: string;
  rejectedDate?: string;
  rejectedBy?: string;
  rejectionMessage?: string;
  responses: Record<string, string | string[]>;
  hasPayment: boolean;
  feeAmount: number;
  paymentMethod?: string;
}

// ─── Mock data ────────────────────────────────────────────────────────────────

const INITIAL_TEMPLATES: RequestTemplate[] = [
  {
    id: "t1",
    name: "Home Architectural Change",
    description: "Submit plans for additions like decks, pools, or windows for review",
    instructions: "Please provide as much detail as possible. This helps the approval committee evaluate your request accurately and efficiently.",
    active: true,
    sections: [
      { id: "s1", type: "text",    title: "Project Details",       instructions: "Tell us about your plans — include size, location, and materials.", required: true },
      { id: "s2", type: "files",   title: "Supporting Documents",  instructions: "Upload blueprints, renderings, or building plans to support your request.", required: true },
      { id: "s3", type: "payment", title: "Application Fee",       instructions: "", required: false, feeAmount: 100, feeHandling: "absorb", costDetails: "If your request is approved you will be charged $100." },
    ],
  },
  {
    id: "t2",
    name: "Fence & Gate Installation",
    description: "Request approval to install or modify fencing on your property",
    instructions: "Include a property survey showing fence placement and material samples if available.",
    active: true,
    sections: [
      { id: "s1", type: "text",  title: "Project Details",  instructions: "Describe the fence type, materials, height, and proposed location.", required: true },
      { id: "s2", type: "files", title: "Plans & Photos",   instructions: "Upload site survey, fence design, or photos of similar installations.", required: false },
    ],
  },
  {
    id: "t3",
    name: "Landscaping Change",
    description: "Request approval for significant landscaping modifications visible from the street",
    instructions: "Minor maintenance does not require approval. Changes visible from the street or common areas do.",
    active: true,
    sections: [
      { id: "s1", type: "text",  title: "Description",    instructions: "Describe the landscaping changes you plan to make.", required: true },
      { id: "s2", type: "files", title: "Photos / Plans", instructions: "Upload before photos and your design plans.", required: false },
    ],
  },
  {
    id: "t4",
    name: "Solar Panel Installation",
    description: "Submit plans for solar panel installation on your property",
    instructions: "All solar installations must comply with HOA guidelines. Include manufacturer specifications and the installation plan.",
    active: false,
    sections: [
      { id: "s1", type: "text",    title: "System Details",       instructions: "Describe the solar system including panel count, placement, and installer.", required: true },
      { id: "s2", type: "files",   title: "Technical Documents",  instructions: "Upload system specifications and installation plans.", required: true },
      { id: "s3", type: "payment", title: "Review Fee",           instructions: "", required: false, feeAmount: 50, feeHandling: "add-on", costDetails: "" },
    ],
  },
];

const INITIAL_REQUESTS: IncomingRequest[] = [
  {
    id: "r1", typeId: "t1", typeName: "Home Architectural Change",
    residenceAddress: "1247 Millbrook Way", submittedByName: "Tom Nolan",      submittedByInitials: "TN",
    submittedDate: "Apr 10, 2026",  status: "pending",   hasPayment: true, feeAmount: 100, paymentMethod: "**** 2319",
    responses: {
      "Project Details": "I plan to add a 12×8 ft wooden deck to the back of my home. The deck will be elevated 2 ft off the ground with a simple railing for safety, using pressure-treated wood stained in a natural finish to match the house. Construction is scheduled to begin on July 1, 2026, and should take approximately two weeks.",
      "Supporting Documents": ["Deck-Blueprints.pdf", "Material-Spec.pdf"],
    },
  },
  {
    id: "r2", typeId: "t2", typeName: "Fence & Gate Installation",
    residenceAddress: "892 Ashford Glen Dr", submittedByName: "Maria Chen",     submittedByInitials: "MC",
    submittedDate: "Apr 8, 2026",   status: "pending",   hasPayment: false, feeAmount: 0,
    responses: {
      "Project Details": "Installing a 6-foot wooden privacy fence along the back and side property lines. The fence will be cedar wood with a natural stain finish matching neighboring homes. Contractor is licensed and insured.",
      "Plans & Photos": ["Site-Survey.pdf", "Fence-Design.jpg"],
    },
  },
  {
    id: "r3", typeId: "t1", typeName: "Home Architectural Change",
    residenceAddress: "3341 Cotswold Valley Rd", submittedByName: "James Whitfield", submittedByInitials: "JW",
    submittedDate: "Apr 5, 2026",   status: "pending",   hasPayment: true, feeAmount: 100, paymentMethod: "**** 4421",
    responses: {
      "Project Details": "Adding a sunroom extension to the rear of the property, approximately 15×12 ft. Foundation will be concrete slab, walls will match existing brick exterior. The project complies with all HOA architectural standards.",
      "Supporting Documents": ["Sunroom-Plans.pdf", "Brick-Sample.jpg", "Contractor-License.pdf"],
    },
  },
  {
    id: "r4", typeId: "t3", typeName: "Landscaping Change",
    residenceAddress: "562 Millstream Ct", submittedByName: "Sandra Park",    submittedByInitials: "SP",
    submittedDate: "Mar 28, 2026",  status: "approved",  approvedDate: "Apr 2, 2026", approvedBy: "Sarah Mitchell", hasPayment: false, feeAmount: 0,
    responses: {
      "Description": "Replacing front lawn grass with native drought-tolerant plants and decorative stone. The design complies with HOA aesthetic guidelines.",
      "Photos / Plans": ["Landscape-Design.pdf"],
    },
  },
  {
    id: "r5", typeId: "t1", typeName: "Home Architectural Change",
    residenceAddress: "1809 Briar Ridge Ln", submittedByName: "Derek Howard",   submittedByInitials: "DH",
    submittedDate: "Mar 20, 2026",  status: "rejected",  rejectedDate: "Mar 27, 2026", rejectedBy: "Marcus Johnson",
    rejectionMessage: "The proposed pergola height exceeds community guidelines of 10 ft. Please revise plans and resubmit with updated dimensions.",
    hasPayment: true, feeAmount: 100, paymentMethod: "**** 8801",
    responses: {
      "Project Details": "Installing a 14-foot tall pergola in the backyard with string lights.",
      "Supporting Documents": ["Pergola-Design.jpg"],
    },
  },
];

const AVATAR_COLORS = [
  "bg-cypress/15 text-cypress",
  "bg-ocean/15 text-ocean",
  "bg-indigo-stroke/15 text-indigo-stroke",
  "bg-amber-100 text-amber-700",
  "bg-bonfire/10 text-bonfire",
];

const STATUS_CONFIG: Record<RequestStatus, { label: string; icon: React.ReactNode; bg: string; text: string; border: string }> = {
  pending:  { label: "Pending",  icon: <Clock      size={10} />, bg: "bg-amber-50",    text: "text-amber-700",   border: "border-amber-200"    },
  approved: { label: "Approved", icon: <CheckCircle2 size={10} />, bg: "bg-cypress/8", text: "text-cypress",     border: "border-cypress/20"   },
  rejected: { label: "Rejected", icon: <XCircle    size={10} />, bg: "bg-bonfire/10",  text: "text-bonfire",     border: "border-bonfire/20"   },
};

const SECTION_ICONS: Record<SectionType, React.ReactNode> = {
  text:    <FileText   size={15} className="text-indigo-stroke" />,
  files:   <Upload     size={15} className="text-cyan-600"      />,
  payment: <CreditCard size={15} className="text-cypress"       />,
};

const SECTION_BG: Record<SectionType, string> = {
  text:    "bg-indigo-stroke/10",
  files:   "bg-cyan-50",
  payment: "bg-cypress/10",
};

const SECTION_TYPE_LABELS: Record<SectionType, string> = {
  text:    "Text Entry",
  files:   "File Uploads",
  payment: "Payment",
};

// ─── Request Row ──────────────────────────────────────────────────────────────

function RequestRow({
  req, idx, onClick,
}: {
  req: IncomingRequest;
  idx: number;
  onClick: () => void;
}) {
  const cfg = STATUS_CONFIG[req.status];
  const color = AVATAR_COLORS[idx % AVATAR_COLORS.length];

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center gap-4 px-5 py-4 hover:bg-gray-lightest/60 transition-colors border-b border-border-primary last:border-0 text-left"
    >
      {/* Avatar */}
      <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${color}`}>
        {req.submittedByInitials}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-sm font-semibold text-text-primary truncate">{req.residenceAddress}</p>
          <span className="text-xs text-text-secondary">·</span>
          <p className="text-xs text-text-secondary truncate">Submitted by {req.submittedByName}</p>
        </div>
        <p className="text-xs text-text-secondary mt-0.5">{req.typeName} · Submitted {req.submittedDate}</p>
      </div>

      {/* Status */}
      <span className={`flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-lg border flex-shrink-0 ${cfg.bg} ${cfg.text} ${cfg.border}`}>
        {cfg.icon} {cfg.label}
      </span>

      {req.hasPayment && (
        <span className="text-[10px] font-bold text-green-700 bg-green-50 border border-green-200 px-2 py-0.5 rounded-lg flex-shrink-0">
          ${req.feeAmount} fee
        </span>
      )}

      <ChevronRight size={14} className="text-text-secondary flex-shrink-0" />
    </button>
  );
}

// ─── Request Detail Panel ──────────────────────────────────────────────────────

function RequestDetailPanel({
  req, onClose, onApprove, onReject,
}: {
  req: IncomingRequest;
  onClose: () => void;
  onApprove: (id: string) => void;
  onReject: (id: string, msg: string) => void;
}) {
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectMsg, setRejectMsg] = useState("");
  const cfg = STATUS_CONFIG[req.status];

  function fileExt(name: string) {
    return name.split(".").pop()?.toUpperCase() ?? "FILE";
  }

  const extColors: Record<string, string> = {
    PDF: "bg-red-50 text-red-600", JPG: "bg-cyan-50 text-cyan-600", JPEG: "bg-cyan-50 text-cyan-600",
    PNG: "bg-cyan-50 text-cyan-600", PDF2: "bg-blue-50 text-blue-600",
  };

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]" onClick={onClose} />
      <div className="fixed right-0 top-0 z-50 h-full w-full max-w-lg bg-white shadow-modal flex flex-col animate-slide-in" role="dialog" aria-modal="true">

        {/* Header */}
        <div className="flex items-start justify-between px-5 py-4 border-b border-border-primary flex-shrink-0">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-sm font-bold text-text-primary">{req.typeName}</p>
              <span className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-lg border ${cfg.bg} ${cfg.text} ${cfg.border}`}>
                {cfg.icon} {cfg.label}
              </span>
            </div>
            <p className="text-xs text-text-secondary mt-0.5">Submitted {req.submittedDate}</p>
          </div>
          <button type="button" onClick={onClose} className="w-7 h-7 rounded-lg hover:bg-gray-lightest flex items-center justify-center text-text-secondary flex-shrink-0 ml-3">
            <X size={15} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">

          {/* Residence & submitter */}
          <div className="rounded-2xl border border-border-primary bg-gray-lightest/40 px-4 py-3.5 flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${AVATAR_COLORS[0]}`}>
              {req.submittedByInitials}
            </div>
            <div>
              <p className="text-[10px] font-bold text-text-secondary uppercase tracking-wide">Residence</p>
              <p className="text-sm font-bold text-text-primary">{req.residenceAddress}</p>
              <p className="text-xs text-text-secondary mt-1">
                Submitted by <span className="font-semibold text-text-primary">{req.submittedByName}</span>
              </p>
            </div>
          </div>

          {/* Approved / Rejected notice */}
          {req.status === "approved" && (
            <div className="flex items-start gap-3 rounded-2xl border border-cypress/25 bg-cypress/5 px-4 py-3">
              <CheckCircle2 size={15} className="text-cypress mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-cypress">Approved on {req.approvedDate}</p>
                {req.approvedBy && (
                  <p className="text-xs text-text-secondary mt-0.5">by {req.approvedBy} · Primary contacts at the residence have been notified.</p>
                )}
              </div>
            </div>
          )}
          {req.status === "rejected" && (
            <div className="flex items-start gap-3 rounded-2xl border border-bonfire/25 bg-bonfire/5 px-4 py-3">
              <XCircle size={15} className="text-bonfire mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-bonfire">Rejected on {req.rejectedDate}</p>
                {req.rejectedBy && (
                  <p className="text-xs text-text-secondary mt-0.5">by {req.rejectedBy}</p>
                )}
                {req.rejectionMessage && (
                  <p className="text-xs text-text-secondary mt-1.5 leading-relaxed border-t border-bonfire/15 pt-1.5">"{req.rejectionMessage}"</p>
                )}
              </div>
            </div>
          )}

          {/* Form responses */}
          {Object.entries(req.responses).map(([field, value]) => (
            <div key={field} className="space-y-1.5">
              <p className="text-xs font-bold text-text-secondary uppercase tracking-wide">{field}</p>
              {Array.isArray(value) ? (
                <div className="space-y-2">
                  {value.map((fname) => {
                    const ext = fileExt(fname);
                    const col = extColors[ext] ?? "bg-gray-lightest text-text-secondary";
                    return (
                      <div key={fname} className="flex items-center gap-3 rounded-xl border border-border-primary px-3.5 py-2.5">
                        <div className={`text-[10px] font-bold px-2 py-0.5 rounded-lg flex-shrink-0 ${col}`}>{ext}</div>
                        <p className="text-sm text-text-primary flex-1 min-w-0 truncate">{fname}</p>
                        <button className="text-xs font-semibold text-cypress hover:underline flex-shrink-0">View</button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-xl border border-border-primary bg-gray-lightest/40 px-4 py-3">
                  <p className="text-sm text-text-primary leading-relaxed">{value}</p>
                </div>
              )}
            </div>
          ))}

          {/* Payment */}
          {req.hasPayment && (
            <div className="space-y-1.5">
              <p className="text-xs font-bold text-text-secondary uppercase tracking-wide">Request Costs</p>
              <div className="rounded-2xl border border-border-primary px-4 py-3.5 space-y-3">
                <div>
                  <p className="text-sm font-bold text-text-primary">${req.feeAmount} application fee</p>
                  <p className="text-xs text-text-secondary mt-0.5">Charged upon approval</p>
                </div>
                {req.paymentMethod && (
                  <div className="flex items-center gap-3 rounded-xl border border-border-primary bg-gray-lightest/40 px-3 py-2.5">
                    <CreditCard size={16} className="text-text-secondary flex-shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-text-primary">Saved card {req.paymentMethod}</p>
                      <p className="text-[10px] text-text-secondary">Will be charged on approval</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Hint */}
          {req.status === "pending" && (
            <p className="text-xs text-text-secondary leading-relaxed flex items-start gap-1.5">
              <AlertCircle size={12} className="text-text-secondary flex-shrink-0 mt-0.5" />
              After rejecting, you&apos;ll be able to include a custom message sent to the submitter and residence contacts.
            </p>
          )}
        </div>

        {/* Footer actions */}
        {req.status === "pending" && (
          <div className="flex items-center gap-3 px-5 py-4 border-t border-border-primary flex-shrink-0">
            <button
              type="button"
              onClick={() => setShowRejectModal(true)}
              className="btn-secondary flex-1 py-2.5 text-sm text-bonfire border-bonfire/25 hover:bg-bonfire/5"
            >
              Reject Request
            </button>
            <button
              type="button"
              onClick={() => { onApprove(req.id); onClose(); }}
              className="btn-primary flex-1 py-2.5 text-sm"
            >
              Approve Request
            </button>
          </div>
        )}
      </div>

      {/* Rejection modal */}
      {showRejectModal && (
        <>
          <div className="fixed inset-0 z-[60] bg-black/20" onClick={() => setShowRejectModal(false)} />
          <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[70] w-full max-w-sm bg-white rounded-3xl border border-border-primary shadow-modal p-6 animate-fade-up">
            <div className="flex items-center justify-between mb-1">
              <p className="text-sm font-bold text-text-primary">Reject Request</p>
              <button type="button" onClick={() => setShowRejectModal(false)} className="w-7 h-7 rounded-lg hover:bg-gray-lightest flex items-center justify-center text-text-secondary">
                <X size={14} />
              </button>
            </div>
            <p className="text-xs text-text-secondary mb-4">Are you sure you want to reject this request?</p>
            <div>
              <label className="label">Include a message with rejection <span className="text-text-secondary font-normal">(optional)</span></label>
              <textarea
                className="input resize-none"
                rows={4}
                placeholder="Enter your message to the household…"
                value={rejectMsg}
                onChange={(e) => setRejectMsg(e.target.value)}
              />
            </div>
            <div className="flex gap-3 mt-4">
              <button type="button" onClick={() => setShowRejectModal(false)} className="btn-secondary flex-1 py-2.5 text-sm">Cancel</button>
              <button
                type="button"
                onClick={() => { onReject(req.id, rejectMsg); setShowRejectModal(false); onClose(); }}
                className="flex-1 py-2.5 text-sm rounded-xl bg-bonfire text-white font-semibold hover:bg-bonfire/90 transition-colors"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
}

// ─── Template Card ─────────────────────────────────────────────────────────────

function TemplateCard({
  template, onEdit, onDelete, onToggleActive,
}: {
  template: RequestTemplate;
  onEdit: (t: RequestTemplate) => void;
  onDelete: (id: string) => void;
  onToggleActive: (id: string) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const paySection = template.sections.find((s) => s.type === "payment");

  return (
    <div className={`card p-4 transition-all ${template.active ? "border-border-primary" : "border-dashed border-gray-light bg-gray-lightest/30"}`}>
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className={`text-sm font-bold ${template.active ? "text-text-primary" : "text-text-secondary"}`}>{template.name}</p>
            {!template.active && (
              <span className="text-[10px] font-bold text-text-secondary bg-gray-lightest border border-border-primary px-1.5 py-0.5 rounded-lg">Inactive</span>
            )}
          </div>
          <p className="text-xs text-text-secondary mt-0.5 line-clamp-2 leading-relaxed">{template.description}</p>
        </div>
        <div className="relative flex-shrink-0">
          <button type="button" onClick={() => setMenuOpen(!menuOpen)} className="w-7 h-7 rounded-lg hover:bg-gray-lightest flex items-center justify-center text-text-secondary">
            <MoreHorizontal size={14} />
          </button>
          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-full mt-1 z-20 w-40 rounded-2xl border border-border-primary bg-white shadow-modal py-1 overflow-hidden">
                <button type="button" onClick={() => { onEdit(template); setMenuOpen(false); }} className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-text-primary hover:bg-gray-lightest">
                  <Pencil size={12} className="text-text-secondary" /> Edit template
                </button>
                <div className="h-px bg-border-primary mx-2 my-1" />
                <button type="button" onClick={() => { onDelete(template.id); setMenuOpen(false); }} className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-bonfire hover:bg-bonfire/5">
                  <Trash2 size={12} /> Delete
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Section pills */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        {template.sections.map((s) => (
          <span key={s.id} className={`flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-lg border ${
            s.type === "text"    ? "bg-indigo-stroke/8 text-indigo-stroke border-indigo-stroke/20" :
            s.type === "files"   ? "bg-cyan-50 text-cyan-700 border-cyan-200" :
            "bg-cypress/8 text-cypress border-cypress/20"
          }`}>
            {SECTION_ICONS[s.type]}
            {s.type === "payment" ? `$${s.feeAmount ?? 0} fee` : SECTION_TYPE_LABELS[s.type]}
          </span>
        ))}
        {paySection && (
          <span className="text-[10px] font-semibold text-text-secondary ml-0.5">
            · {paySection.feeHandling === "absorb" ? "Fee absorbed by HOA" : "Fee paid by submitter"}
          </span>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-2.5 border-t border-border-primary">
        <p className="text-xs text-text-secondary">{template.sections.length} form section{template.sections.length !== 1 ? "s" : ""}</p>
        <div className="flex items-center gap-2.5">
          <span className="text-xs text-text-secondary">{template.active ? "Active" : "Inactive"}</span>
          <BonfireToggle
            checked={template.active}
            onChange={() => onToggleActive(template.id)}
            label={template.active ? "Deactivate template" : "Activate template"}
          />
        </div>
      </div>
    </div>
  );
}

// ─── Section Editor Row ──────────────────────────────────────────────────────

function SectionEditorRow({
  section, onChange, onDelete,
}: {
  section: FormSection;
  onChange: (s: FormSection) => void;
  onDelete: () => void;
}) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="rounded-2xl border border-border-primary bg-white overflow-hidden">
      {/* Section header */}
      <div className="flex items-center gap-3 px-4 py-3 bg-gray-lightest/50">
        <GripVertical size={14} className="text-gray-medium cursor-grab flex-shrink-0" />
        <div className={`w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0 ${SECTION_BG[section.type]}`}>
          {SECTION_ICONS[section.type]}
        </div>
        <button type="button" onClick={() => setExpanded(!expanded)} className="flex-1 flex items-center gap-2 text-left min-w-0">
          <p className="text-sm font-semibold text-text-primary truncate">{section.title || SECTION_TYPE_LABELS[section.type]}</p>
          <ChevronDown size={14} className={`text-text-secondary flex-shrink-0 transition-transform ${expanded ? "" : "-rotate-90"}`} />
        </button>
        <button type="button" onClick={onDelete} className="w-6 h-6 rounded-lg hover:bg-bonfire/10 flex items-center justify-center text-text-secondary hover:text-bonfire flex-shrink-0">
          <X size={12} />
        </button>
      </div>

      {expanded && (
        <div className="px-4 py-3.5 space-y-3 border-t border-border-primary">
          <div>
            <label className="label">Section title</label>
            <input className="input text-sm" placeholder={SECTION_TYPE_LABELS[section.type]} value={section.title} onChange={(e) => onChange({ ...section, title: e.target.value })} />
          </div>
          <div>
            <label className="label">Instructions for submitter</label>
            <textarea className="input text-sm resize-none" rows={2} placeholder="Describe what the submitter should provide…" value={section.instructions} onChange={(e) => onChange({ ...section, instructions: e.target.value })} />
          </div>

          {section.type === "payment" && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Fee amount ($)</label>
                  <div className="relative">
                    <DollarSign size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
                    <input type="number" className="input pl-8 text-sm" placeholder="100" value={section.feeAmount ?? ""} onChange={(e) => onChange({ ...section, feeAmount: Number(e.target.value) })} />
                  </div>
                </div>
                <div>
                  <label className="label">Processing fee</label>
                  <select className="input text-sm" value={section.feeHandling ?? "absorb"} onChange={(e) => onChange({ ...section, feeHandling: e.target.value as FeeHandling })}>
                    <option value="absorb">HOA absorbs (3.5% + $0.50)</option>
                    <option value="add-on">Submitter pays fees</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="label">Cost details shown to submitter <span className="text-text-secondary font-normal">(optional)</span></label>
                <input className="input text-sm" placeholder="ex. You will be charged $100 if your request is approved." value={section.costDetails ?? ""} onChange={(e) => onChange({ ...section, costDetails: e.target.value })} />
              </div>
            </>
          )}

          {section.type !== "payment" && (
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-text-secondary">Required field</p>
              <BonfireToggle checked={section.required} onChange={(v) => onChange({ ...section, required: v })} label="Required" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Template Builder Panel ───────────────────────────────────────────────────

function TemplateBuilderPanel({
  template, onClose, onSave,
}: {
  template?: RequestTemplate;
  onClose: () => void;
  onSave: (t: Omit<RequestTemplate, "id"> & { id?: string }) => void;
}) {
  const [name, setName]         = useState(template?.name ?? "");
  const [desc, setDesc]         = useState(template?.description ?? "");
  const [instr, setInstr]       = useState(template?.instructions ?? "");
  const [active, setActive]     = useState(template?.active ?? true);
  const [sections, setSections] = useState<FormSection[]>(template?.sections ?? [
    { id: "s1", type: "text",  title: "Project Details", instructions: "Describe what you are planning and why.", required: true },
    { id: "s2", type: "files", title: "Supporting Documents", instructions: "Upload any relevant photos, plans, or permits.", required: false },
  ]);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const nextId = useRef(sections.length + 1);

  function addSection(type: SectionType) {
    const defaults: Record<SectionType, Partial<FormSection>> = {
      text:    { title: "Text Entry",  instructions: "", required: true },
      files:   { title: "File Uploads", instructions: "", required: false },
      payment: { title: "Application Fee", instructions: "", feeAmount: 0, feeHandling: "absorb", costDetails: "", required: false },
    };
    setSections((p) => [...p, { id: `s${nextId.current++}`, type, ...defaults[type] } as FormSection]);
    setShowAddMenu(false);
  }

  function updateSection(idx: number, s: FormSection) {
    setSections((p) => p.map((x, i) => i === idx ? s : x));
  }

  function deleteSection(idx: number) {
    setSections((p) => p.filter((_, i) => i !== idx));
  }

  function handleSave() {
    if (!name.trim()) return;
    onSave({ id: template?.id, name: name.trim(), description: desc.trim(), instructions: instr.trim(), active, sections });
    onClose();
  }

  const isEdit = !!template;

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]" onClick={onClose} />
      <div className="fixed right-0 top-0 z-50 h-full w-full max-w-lg bg-white shadow-modal flex flex-col animate-slide-in" role="dialog" aria-modal="true">

        <div className="flex items-center justify-between px-5 py-4 border-b border-border-primary flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-cypress/10 flex items-center justify-center">
              <BonfireIcon id="approval" size={16} className="text-cypress" />
            </div>
            <p className="text-sm font-bold text-text-primary">{isEdit ? "Edit Request Type" : "New Request Type"}</p>
          </div>
          <button type="button" onClick={onClose} className="w-7 h-7 rounded-lg hover:bg-gray-lightest flex items-center justify-center text-text-secondary">
            <X size={15} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">

          {/* Basic info */}
          <div className="space-y-4">
            <div>
              <label className="label">Request type name <span className="text-bonfire">*</span></label>
              <input className="input" placeholder="e.g. Home Architectural Change" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <label className="label">Short description</label>
              <textarea className="input resize-none" rows={2} placeholder="Brief description submitters see before filling out the form" value={desc} onChange={(e) => setDesc(e.target.value)} />
            </div>
            <div>
              <label className="label">Expanded instructions <span className="text-text-secondary font-normal">(optional)</span></label>
              <textarea className="input resize-none" rows={3} placeholder="Longer instructions or guidance shown at the top of the form" value={instr} onChange={(e) => setInstr(e.target.value)} />
            </div>
          </div>

          <div className="h-px bg-border-primary" />

          {/* Form sections */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <div>
                <p className="text-sm font-bold text-text-primary">Form sections</p>
                <p className="text-xs text-text-secondary mt-0.5">These are the fields submitters fill out for this request type.</p>
              </div>
            </div>

            <div className="space-y-2.5 mt-3">
              {sections.map((s, idx) => (
                <SectionEditorRow
                  key={s.id}
                  section={s}
                  onChange={(updated) => updateSection(idx, updated)}
                  onDelete={() => deleteSection(idx)}
                />
              ))}
            </div>

            {/* Add section */}
            <div className="relative mt-3">
              <button
                type="button"
                onClick={() => setShowAddMenu(!showAddMenu)}
                className="flex items-center gap-2 rounded-xl border border-dashed border-cypress/40 bg-cypress/3 hover:bg-cypress/8 hover:border-cypress/60 px-4 py-2.5 text-sm font-semibold text-cypress w-full justify-center transition-all"
              >
                <Plus size={14} /> Add Form Section
              </button>
              {showAddMenu && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowAddMenu(false)} />
                  <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 z-20 w-64 rounded-2xl border border-border-primary bg-white shadow-modal py-2 overflow-hidden">
                    <p className="text-[10px] font-bold text-text-secondary uppercase tracking-wide px-3.5 pb-1.5">Select a section type</p>
                    {(["text", "files", "payment"] as SectionType[]).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => addSection(t)}
                        className="w-full flex items-center gap-3 px-3.5 py-2.5 hover:bg-gray-lightest transition-colors text-left"
                      >
                        <div className={`w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0 ${SECTION_BG[t]}`}>
                          {SECTION_ICONS[t]}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-text-primary">{SECTION_TYPE_LABELS[t]}</p>
                          <p className="text-xs text-text-secondary">
                            {t === "text"    ? "Multi-line text field for descriptions" :
                             t === "files"   ? "Allow submitters to upload documents or photos" :
                             "Collect a payment or review fee"}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="h-px bg-border-primary" />

          {/* Active status */}
          <div className="flex items-center justify-between rounded-xl border border-border-primary bg-bg-base px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-text-primary">Active</p>
              <p className="text-xs text-text-secondary mt-0.5">Submitters can only use inactive types once you activate them</p>
            </div>
            <BonfireToggle checked={active} onChange={setActive} label="Active status" />
          </div>
        </div>

        <div className="flex items-center gap-3 px-5 py-4 border-t border-border-primary flex-shrink-0">
          <button type="button" onClick={onClose} className="btn-secondary flex-1 py-2.5 text-sm">Cancel</button>
          <button type="button" onClick={handleSave} disabled={!name.trim()} className="btn-primary flex-1 py-2.5 text-sm disabled:opacity-40 disabled:cursor-not-allowed">
            {isEdit ? "Save Changes" : "Create Request Type"}
          </button>
        </div>
      </div>
    </>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ApprovalsPage() {
  const [requests, setRequests]   = useState<IncomingRequest[]>(INITIAL_REQUESTS);
  const [templates, setTemplates] = useState<RequestTemplate[]>(INITIAL_TEMPLATES);

  const [mainTab, setMainTab]     = useState<"requests" | "types">("requests");
  const [reqTab, setReqTab]       = useState<RequestStatus>("pending");
  const [search, setSearch]       = useState("");

  const [selectedReq, setSelectedReq]     = useState<IncomingRequest | undefined>();
  const [showBuilder, setShowBuilder]     = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<RequestTemplate | undefined>();
  const nextId = useRef(100);

  // ── Request actions ──
  const MOCK_ADMIN = "Sarah Mitchell";
  const TODAY = "Apr 13, 2026";

  function approveRequest(id: string) {
    setRequests((p) => p.map((r) => r.id === id ? { ...r, status: "approved", approvedDate: TODAY, approvedBy: MOCK_ADMIN } : r));
  }
  function rejectRequest(id: string, msg: string) {
    setRequests((p) => p.map((r) => r.id === id ? { ...r, status: "rejected", rejectedDate: TODAY, rejectedBy: MOCK_ADMIN, rejectionMessage: msg || undefined } : r));
  }

  // ── Template actions ──
  function handleSaveTemplate(t: Omit<RequestTemplate, "id"> & { id?: string }) {
    if (t.id) {
      setTemplates((p) => p.map((x) => x.id === t.id ? { ...x, ...t, id: x.id } : x));
    } else {
      setTemplates((p) => [...p, { ...t, id: `t${nextId.current++}` }]);
    }
  }
  function deleteTemplate(id: string) {
    setTemplates((p) => p.filter((t) => t.id !== id));
  }
  function toggleTemplate(id: string) {
    setTemplates((p) => p.map((t) => t.id === id ? { ...t, active: !t.active } : t));
  }

  // ── Filtered lists ──
  const q = search.toLowerCase();
  const filteredRequests = requests
    .filter((r) => r.status === reqTab)
    .filter((r) => !q || r.submittedByName.toLowerCase().includes(q) || r.typeName.toLowerCase().includes(q) || r.residenceAddress.toLowerCase().includes(q));

  const pendingCount  = requests.filter((r) => r.status === "pending").length;
  const approvedMonth = requests.filter((r) => r.status === "approved").length;
  const rejectedMonth = requests.filter((r) => r.status === "rejected").length;
  const activeTypes   = templates.filter((t) => t.active).length;

  return (
    <div>
      <Topbar title="Approval Requests" />

      <main className="p-6 space-y-5 max-w-6xl">

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard icon={<Clock size={16} />}                          tone="amber"   label="Pending review"    value={pendingCount} alert={pendingCount > 0} />
          <StatCard icon={<CheckCircle2 size={16} />}                   tone="cypress" label="Approved"          value={approvedMonth} />
          <StatCard icon={<XCircle size={16} />}                        tone="bonfire" label="Rejected"          value={rejectedMonth} />
          <StatCard icon={<BonfireIcon id="approval" size={16} />}      tone="indigo"  label="Active form types" value={activeTypes} />
        </div>

        {/* Main tabs */}
        <div className="flex border-b border-border-primary w-fit">
          {([["requests", "Incoming Requests"], ["types", "Request Types"]] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setMainTab(key)}
              className={`relative px-4 py-2.5 text-sm font-semibold transition-colors ${mainTab === key ? "text-text-primary" : "text-text-secondary hover:text-text-primary"}`}
            >
              {label}
              {key === "requests" && pendingCount > 0 && (
                <span className="ml-1.5 text-[10px] font-bold bg-amber-100 text-amber-700 rounded-lg px-1.5 py-0.5">{pendingCount}</span>
              )}
              {mainTab === key && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-cypress rounded-full" />}
            </button>
          ))}
        </div>

        {/* ── Incoming Requests ── */}
        {mainTab === "requests" && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              {/* Sub-tabs */}
              <div className="flex bg-gray-lightest rounded-xl p-0.5 gap-0.5">
                {(["pending", "approved", "rejected"] as RequestStatus[]).map((s) => {
                  const cnt = requests.filter((r) => r.status === s).length;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setReqTab(s)}
                      className={`px-3 py-1.5 rounded-[10px] text-xs font-semibold capitalize transition-colors flex items-center gap-1.5 ${
                        reqTab === s ? "bg-white shadow-card text-text-primary" : "text-text-secondary hover:text-text-primary"
                      }`}
                    >
                      {s}
                      {cnt > 0 && (
                        <span className={`text-[10px] font-bold rounded-lg px-1.5 py-0.5 ${
                          s === "pending" ? "bg-amber-100 text-amber-700" : "bg-gray-light text-text-secondary"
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
                <input className="input pl-8 py-2 text-sm" placeholder="Search requests…" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
            </div>

            <div className="card overflow-hidden">
              {filteredRequests.length === 0 ? (
                <div className="py-14 text-center">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3 ${reqTab === "pending" ? "bg-amber-100" : reqTab === "approved" ? "bg-cypress/10" : "bg-bonfire/10"}`}>
                    {reqTab === "pending" ? <Clock size={22} className="text-amber-500" /> : reqTab === "approved" ? <CheckCircle2 size={22} className="text-cypress" /> : <XCircle size={22} className="text-bonfire" />}
                  </div>
                  <p className="text-sm font-semibold text-text-primary capitalize">No {reqTab} requests</p>
                  <p className="text-xs text-text-secondary mt-1">
                    {reqTab === "pending" ? "All caught up! No requests awaiting review." : `No ${reqTab} requests yet.`}
                  </p>
                </div>
              ) : (
                filteredRequests.map((req, idx) => (
                  <RequestRow key={req.id} req={req} idx={idx} onClick={() => setSelectedReq(req)} />
                ))
              )}
            </div>
          </div>
        )}

        {/* ── Request Types ── */}
        {mainTab === "types" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-text-secondary leading-relaxed max-w-lg">
                Request types are form templates tied to a residence; a member submits on behalf of the household. You can add custom sections and optionally attach a review fee.
              </p>
              <button
                type="button"
                onClick={() => { setEditingTemplate(undefined); setShowBuilder(true); }}
                className="btn-primary py-2 px-4 text-sm gap-2 flex-shrink-0"
              >
                <Plus size={14} /> New Request Type
              </button>
            </div>

            {templates.length === 0 ? (
              <div className="card py-14 text-center">
                <div className="w-12 h-12 rounded-2xl bg-indigo-stroke/10 flex items-center justify-center mx-auto mb-3">
                  <BonfireIcon id="approval" size={22} className="text-indigo-stroke" />
                </div>
                <p className="text-sm font-semibold text-text-primary">No request types yet</p>
                <p className="text-xs text-text-secondary mt-1 mb-4">Create your first request type template for your community.</p>
                <button type="button" onClick={() => { setEditingTemplate(undefined); setShowBuilder(true); }} className="btn-primary text-sm mx-auto gap-1.5">
                  <Plus size={14} /> New Request Type
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {templates.map((t) => (
                  <TemplateCard
                    key={t.id}
                    template={t}
                    onEdit={(tmpl) => { setEditingTemplate(tmpl); setShowBuilder(true); }}
                    onDelete={deleteTemplate}
                    onToggleActive={toggleTemplate}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Panels */}
      {selectedReq && (
        <RequestDetailPanel
          req={selectedReq}
          onClose={() => setSelectedReq(undefined)}
          onApprove={(id) => { approveRequest(id); setSelectedReq(undefined); }}
          onReject={(id, msg) => { rejectRequest(id, msg); setSelectedReq(undefined); }}
        />
      )}

      {showBuilder && (
        <TemplateBuilderPanel
          template={editingTemplate}
          onClose={() => { setShowBuilder(false); setEditingTemplate(undefined); }}
          onSave={handleSaveTemplate}
        />
      )}
    </div>
  );
}
