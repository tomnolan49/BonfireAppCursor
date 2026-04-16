"use client";

import { useState, useCallback, useRef } from "react";
import { useDropzone } from "react-dropzone";
import { Topbar } from "@/components/dashboard/Topbar";
import { StatCard } from "@/components/dashboard/StatCard";
import { BonfireIcon } from "@/components/ui/BonfireIcon";
import { BonfireToggle } from "@/components/ui/BonfireToggle";
import {
  Plus, X, Search, MoreHorizontal, Upload, FolderPlus,
  FileText, Image as ImageIcon, Film, Table2, File,
  ChevronDown, ChevronRight, Pencil, Trash2, Move,
  Lock, Globe, Eye, Grid3x3, List, Download, FolderOpen,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type Visibility = "public" | "admin";
type GroupType  = "documents" | "gallery" | "mixed";
type FileType   = "pdf" | "doc" | "image" | "video" | "spreadsheet" | "other";

interface FileItem {
  id: string;
  name: string;
  type: FileType;
  size: string;
  sizeBytes: number;
  uploadedDate: string;
  uploadedBy: string;
  visibility: Visibility;
  groupId: string;
  thumbnailBg?: string;
}

interface FileGroup {
  id: string;
  name: string;
  description?: string;
  groupType: GroupType;
  visibility: Visibility;
  color: string;
}

// ─── Mock data ────────────────────────────────────────────────────────────────

const INITIAL_GROUPS: FileGroup[] = [
  { id: "g1", name: "Governing Documents",   description: "Bylaws, CC&Rs, and rules that govern the community", groupType: "documents", visibility: "public",  color: "text-indigo-stroke" },
  { id: "g2", name: "Meeting Minutes",        description: "Board and annual meeting records",                   groupType: "documents", visibility: "public",  color: "text-ocean"        },
  { id: "g3", name: "Community Photos",       description: "Events, amenities, and community life",             groupType: "gallery",   visibility: "public",  color: "text-cypress"      },
  { id: "g4", name: "Resident Forms",         description: "ARC requests, move-in forms, and applications",     groupType: "documents", visibility: "public",  color: "text-amber-500"    },
  { id: "g5", name: "Admin & Financials",     description: "Internal reports and vendor contracts",             groupType: "documents", visibility: "admin",   color: "text-bonfire"      },
];

const GALLERY_COLORS = [
  "bg-cyan-100", "bg-rose-100", "bg-amber-100", "bg-violet-100",
  "bg-emerald-100", "bg-sky-100", "bg-pink-100", "bg-lime-100",
];

const INITIAL_FILES: FileItem[] = [
  { id: "f1",  name: "HOA Bylaws.pdf",                   type: "pdf",         size: "2.3 MB",  sizeBytes: 2411724,  uploadedDate: "Apr 2024",   uploadedBy: "Sarah M.", visibility: "public", groupId: "g1" },
  { id: "f2",  name: "CC&Rs — Mills Farm.pdf",           type: "pdf",         size: "1.8 MB",  sizeBytes: 1887437,  uploadedDate: "Jan 2024",   uploadedBy: "Sarah M.", visibility: "public", groupId: "g1" },
  { id: "f3",  name: "Rules and Regulations.pdf",        type: "pdf",         size: "980 KB",  sizeBytes: 1003520,  uploadedDate: "Mar 2024",   uploadedBy: "Sarah M.", visibility: "public", groupId: "g1" },
  { id: "f4",  name: "Architectural Guidelines.pdf",     type: "pdf",         size: "1.1 MB",  sizeBytes: 1153434,  uploadedDate: "Mar 2024",   uploadedBy: "Sarah M.", visibility: "public", groupId: "g1" },
  { id: "f5",  name: "April 2026 Board Meeting.pdf",     type: "pdf",         size: "540 KB",  sizeBytes: 552960,   uploadedDate: "Apr 14, 2026", uploadedBy: "Sarah M.", visibility: "public", groupId: "g2" },
  { id: "f6",  name: "March 2026 Board Meeting.pdf",     type: "pdf",         size: "520 KB",  sizeBytes: 532480,   uploadedDate: "Mar 12, 2026", uploadedBy: "Sarah M.", visibility: "public", groupId: "g2" },
  { id: "f7",  name: "Annual Meeting 2025.pdf",          type: "pdf",         size: "1.2 MB",  sizeBytes: 1258291,  uploadedDate: "Dec 18, 2025", uploadedBy: "Sarah M.", visibility: "public", groupId: "g2" },
  { id: "f8",  name: "Pool Opening Day 2025.jpg",        type: "image",       size: "4.2 MB",  sizeBytes: 4404019,  uploadedDate: "May 2025",   uploadedBy: "Sarah M.", visibility: "public", groupId: "g3", thumbnailBg: GALLERY_COLORS[0] },
  { id: "f9",  name: "Summer BBQ 2025.jpg",              type: "image",       size: "3.8 MB",  sizeBytes: 3984588,  uploadedDate: "Aug 2025",   uploadedBy: "Sarah M.", visibility: "public", groupId: "g3", thumbnailBg: GALLERY_COLORS[1] },
  { id: "f10", name: "Holiday Lights Ceremony.jpg",      type: "image",       size: "2.1 MB",  sizeBytes: 2202010,  uploadedDate: "Dec 2025",   uploadedBy: "Sarah M.", visibility: "public", groupId: "g3", thumbnailBg: GALLERY_COLORS[2] },
  { id: "f11", name: "Pickleball Court Opening.jpg",     type: "image",       size: "3.2 MB",  sizeBytes: 3354828,  uploadedDate: "Mar 2026",   uploadedBy: "Sarah M.", visibility: "public", groupId: "g3", thumbnailBg: GALLERY_COLORS[3] },
  { id: "f12", name: "Community Welcome Video.mp4",      type: "video",       size: "48 MB",   sizeBytes: 50331648, uploadedDate: "Jan 2024",   uploadedBy: "Sarah M.", visibility: "public", groupId: "g3", thumbnailBg: GALLERY_COLORS[4] },
  { id: "f13", name: "ARC Request Form.pdf",             type: "pdf",         size: "320 KB",  sizeBytes: 327680,   uploadedDate: "Jan 2024",   uploadedBy: "Sarah M.", visibility: "public", groupId: "g4" },
  { id: "f14", name: "Move-In Move-Out Form.pdf",        type: "pdf",         size: "280 KB",  sizeBytes: 286720,   uploadedDate: "Jan 2024",   uploadedBy: "Sarah M.", visibility: "public", groupId: "g4" },
  { id: "f15", name: "Pet Registration Form.pdf",        type: "pdf",         size: "190 KB",  sizeBytes: 194560,   uploadedDate: "Feb 2024",   uploadedBy: "Sarah M.", visibility: "public", groupId: "g4" },
  { id: "f16", name: "Q1 2026 Financial Report.xlsx",    type: "spreadsheet", size: "1.5 MB",  sizeBytes: 1572864,  uploadedDate: "Apr 5, 2026",  uploadedBy: "Sarah M.", visibility: "admin", groupId: "g5" },
  { id: "f17", name: "Vendor Contracts 2026.pdf",        type: "pdf",         size: "890 KB",  sizeBytes: 911360,   uploadedDate: "Feb 2026",   uploadedBy: "Sarah M.", visibility: "admin", groupId: "g5" },
  { id: "f18", name: "Reserve Study 2025.pdf",           type: "pdf",         size: "2.7 MB",  sizeBytes: 2831155,  uploadedDate: "Nov 2025",   uploadedBy: "Sarah M.", visibility: "admin", groupId: "g5" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function totalBytes(files: FileItem[]) {
  const b = files.reduce((s, f) => s + f.sizeBytes, 0);
  if (b > 1073741824) return `${(b / 1073741824).toFixed(1)} GB`;
  if (b > 1048576)    return `${(b / 1048576).toFixed(1)} MB`;
  return `${(b / 1024).toFixed(0)} KB`;
}

const TYPE_ICON: Record<FileType, React.ReactNode> = {
  pdf:         <FileText  size={15} className="text-red-500"      />,
  doc:         <FileText  size={15} className="text-blue-500"     />,
  image:       <ImageIcon size={15} className="text-cyan-500"     />,
  video:       <Film      size={15} className="text-purple-500"   />,
  spreadsheet: <Table2    size={15} className="text-green-600"    />,
  other:       <File      size={15} className="text-text-secondary"/>,
};

const TYPE_BG: Record<FileType, string> = {
  pdf:         "bg-red-50",
  doc:         "bg-blue-50",
  image:       "bg-cyan-50",
  video:       "bg-purple-50",
  spreadsheet: "bg-green-50",
  other:       "bg-gray-lightest",
};

const TYPE_EXT: Record<FileType, string> = {
  pdf: "PDF", doc: "DOC", image: "IMG", video: "VID", spreadsheet: "XLS", other: "FILE",
};

const GROUP_TYPE_LABELS: Record<GroupType, string> = {
  documents: "Documents",
  gallery:   "Gallery",
  mixed:     "Mixed",
};

// ─── File Type Icon Badge ──────────────────────────────────────────────────────

function FileTypeBadge({ type }: { type: FileType }) {
  return (
    <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${TYPE_BG[type]}`}>
      {TYPE_ICON[type]}
    </div>
  );
}

// ─── Visibility Badge ──────────────────────────────────────────────────────────

function VisibilityBadge({ visibility }: { visibility: Visibility }) {
  return visibility === "public" ? (
    <span className="flex items-center gap-1 text-[10px] font-bold text-cypress bg-cypress/8 border border-cypress/20 px-2 py-0.5 rounded-lg">
      <Globe size={8} /> Public
    </span>
  ) : (
    <span className="flex items-center gap-1 text-[10px] font-bold text-indigo-stroke bg-indigo-stroke/8 border border-indigo-stroke/20 px-2 py-0.5 rounded-lg">
      <Lock size={8} /> Admin only
    </span>
  );
}

// ─── File Row (documents) ────────────────────────────────────────────────────

function FileRow({
  file, onEdit, onDelete, onVisibilityToggle, onMove,
}: {
  file: FileItem;
  onEdit: (f: FileItem) => void;
  onDelete: (id: string) => void;
  onVisibilityToggle: (id: string) => void;
  onMove: (f: FileItem) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex items-center gap-3 px-4 py-3 hover:bg-gray-lightest/60 rounded-xl transition-colors group">
      <FileTypeBadge type={file.type} />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-text-primary truncate">{file.name}</p>
        <p className="text-xs text-text-secondary mt-0.5">{file.size} · Uploaded {file.uploadedDate}</p>
      </div>
      <VisibilityBadge visibility={file.visibility} />
      <div className="relative flex-shrink-0">
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          className="w-7 h-7 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-gray-light flex items-center justify-center text-text-secondary transition-all"
        >
          <MoreHorizontal size={14} />
        </button>
        {menuOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
            <div className="absolute right-0 top-full mt-1 z-20 w-44 rounded-2xl border border-border-primary bg-white shadow-modal py-1 overflow-hidden">
              <button type="button" onClick={() => { onEdit(file); setMenuOpen(false); }} className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-text-primary hover:bg-gray-lightest">
                <Pencil size={12} className="text-text-secondary" /> Rename
              </button>
              <button type="button" onClick={() => { onMove(file); setMenuOpen(false); }} className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-text-primary hover:bg-gray-lightest">
                <Move size={12} className="text-text-secondary" /> Move to folder
              </button>
              <button type="button" onClick={() => { onVisibilityToggle(file.id); setMenuOpen(false); }} className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-text-primary hover:bg-gray-lightest">
                {file.visibility === "public" ? <Lock size={12} className="text-text-secondary" /> : <Globe size={12} className="text-text-secondary" />}
                {file.visibility === "public" ? "Make admin only" : "Make public"}
              </button>
              <button type="button" className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-text-primary hover:bg-gray-lightest">
                <Download size={12} className="text-text-secondary" /> Download
              </button>
              <div className="h-px bg-border-primary mx-2 my-1" />
              <button type="button" onClick={() => { onDelete(file.id); setMenuOpen(false); }} className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-bonfire hover:bg-bonfire/5">
                <Trash2 size={12} /> Delete
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── Gallery Grid ─────────────────────────────────────────────────────────────

function GalleryGrid({
  files, onEdit, onDelete, onVisibilityToggle,
}: {
  files: FileItem[];
  onEdit: (f: FileItem) => void;
  onDelete: (id: string) => void;
  onVisibilityToggle: (id: string) => void;
}) {
  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-2.5 px-4 pb-4">
      {files.map((file) => (
        <div key={file.id} className="group relative aspect-square rounded-xl overflow-hidden border border-border-primary">
          {/* Thumbnail placeholder */}
          <div className={`w-full h-full ${file.thumbnailBg || "bg-gray-lightest"} flex items-center justify-center`}>
            {file.type === "video"
              ? <Film size={24} className="text-purple-400" />
              : <ImageIcon size={24} className="text-gray-medium" />
            }
          </div>
          {/* Hover overlay */}
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2">
            <div className="flex justify-end gap-1">
              <button type="button" onClick={() => onEdit(file)} className="w-6 h-6 rounded-lg bg-white/20 hover:bg-white/30 flex items-center justify-center">
                <Pencil size={10} className="text-white" />
              </button>
              <button type="button" onClick={() => onDelete(file.id)} className="w-6 h-6 rounded-lg bg-white/20 hover:bg-bonfire/60 flex items-center justify-center">
                <Trash2 size={10} className="text-white" />
              </button>
            </div>
            <div>
              <p className="text-[10px] font-semibold text-white truncate leading-tight">{file.name}</p>
              <div className="flex items-center gap-1 mt-0.5">
                <span className="text-[9px] text-white/70">{file.size}</span>
                {file.visibility === "admin" && <Lock size={8} className="text-amber-300" />}
              </div>
            </div>
          </div>
          {/* Visibility dot */}
          {file.visibility === "admin" && (
            <div className="absolute top-1.5 left-1.5 w-4 h-4 rounded-lg bg-amber-400 flex items-center justify-center">
              <Lock size={8} className="text-white" />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ─── Group Section ────────────────────────────────────────────────────────────

function GroupSection({
  group, files, expanded, onToggle, onEditGroup, onDeleteGroup,
  onEditFile, onDeleteFile, onVisibilityToggle, onMoveFile, onUpload,
}: {
  group: FileGroup;
  files: FileItem[];
  expanded: boolean;
  onToggle: () => void;
  onEditGroup: (g: FileGroup) => void;
  onDeleteGroup: (id: string) => void;
  onEditFile: (f: FileItem) => void;
  onDeleteFile: (id: string) => void;
  onVisibilityToggle: (id: string) => void;
  onMoveFile: (f: FileItem) => void;
  onUpload: (groupId: string) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const isGallery = group.groupType === "gallery";

  return (
    <div className="card overflow-hidden">
      {/* Group header */}
      <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border-primary">
        <button type="button" onClick={onToggle} className="flex items-center gap-3 flex-1 min-w-0 text-left">
          <div className="flex items-center gap-2">
            {expanded
              ? <ChevronDown size={15} className="text-text-secondary flex-shrink-0" />
              : <ChevronRight size={15} className="text-text-secondary flex-shrink-0" />
            }
            <div className="w-8 h-8 rounded-xl bg-gray-lightest flex items-center justify-center flex-shrink-0">
              {isGallery
                ? <ImageIcon size={16} className={group.color} />
                : <FolderOpen size={16} className={group.color} />
              }
            </div>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-sm font-bold text-text-primary truncate">{group.name}</p>
              <span className="text-[10px] font-semibold text-text-secondary bg-gray-lightest border border-border-primary px-1.5 py-0.5 rounded-lg flex-shrink-0">
                {GROUP_TYPE_LABELS[group.groupType]}
              </span>
            </div>
            {group.description && (
              <p className="text-xs text-text-secondary truncate mt-0.5">{group.description}</p>
            )}
          </div>
        </button>

        <div className="flex items-center gap-2 flex-shrink-0">
          <span className="text-xs text-text-secondary font-medium">{files.length} file{files.length !== 1 ? "s" : ""}</span>
          <VisibilityBadge visibility={group.visibility} />
          <button
            type="button"
            onClick={() => onUpload(group.id)}
            className="flex items-center gap-1.5 rounded-xl border border-border-primary bg-white hover:bg-gray-lightest px-2.5 py-1.5 text-xs font-semibold text-text-secondary hover:text-text-primary transition-all"
          >
            <Upload size={11} /> Upload
          </button>
          <div className="relative">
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
                  <button type="button" onClick={() => { onEditGroup(group); setMenuOpen(false); }} className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-text-primary hover:bg-gray-lightest">
                    <Pencil size={12} className="text-text-secondary" /> Edit folder
                  </button>
                  <div className="h-px bg-border-primary mx-2 my-1" />
                  <button type="button" onClick={() => { onDeleteGroup(group.id); setMenuOpen(false); }} className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-bonfire hover:bg-bonfire/5">
                    <Trash2 size={12} /> Delete folder
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Files */}
      {expanded && (
        <div>
          {files.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-xs text-text-secondary">This folder is empty.</p>
              <button type="button" onClick={() => onUpload(group.id)} className="mt-2 text-xs font-semibold text-cypress hover:underline">
                Upload files
              </button>
            </div>
          ) : isGallery ? (
            <div className="pt-3">
              <GalleryGrid
                files={files}
                onEdit={onEditFile}
                onDelete={onDeleteFile}
                onVisibilityToggle={onVisibilityToggle}
              />
            </div>
          ) : (
            <div className="py-1">
              {files.map((file) => (
                <FileRow
                  key={file.id}
                  file={file}
                  onEdit={onEditFile}
                  onDelete={onDeleteFile}
                  onVisibilityToggle={onVisibilityToggle}
                  onMove={onMoveFile}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Upload Panel ─────────────────────────────────────────────────────────────

function UploadPanel({
  groups, defaultGroupId, onClose, onUpload,
}: {
  groups: FileGroup[];
  defaultGroupId?: string;
  onClose: () => void;
  onUpload: (files: Omit<FileItem, "id">[]) => void;
}) {
  const [droppedFiles, setDroppedFiles] = useState<{ name: string; size: string; sizeBytes: number; type: FileType }[]>([]);
  const [groupId, setGroupId]     = useState(defaultGroupId ?? groups[0]?.id ?? "");
  const [visibility, setVisibility] = useState<Visibility>("public");
  const [dragging, setDragging]   = useState(false);

  function guessType(name: string): FileType {
    const ext = name.split(".").pop()?.toLowerCase() ?? "";
    if (ext === "pdf")                     return "pdf";
    if (["doc","docx"].includes(ext))      return "doc";
    if (["jpg","jpeg","png","gif","webp","heic"].includes(ext)) return "image";
    if (["mp4","mov","avi","webm"].includes(ext)) return "video";
    if (["xls","xlsx","csv"].includes(ext)) return "spreadsheet";
    return "other";
  }

  const onDrop = useCallback((accepted: File[]) => {
    setDroppedFiles((prev) => [
      ...prev,
      ...accepted.map((f) => ({
        name: f.name,
        size: f.size > 1048576 ? `${(f.size / 1048576).toFixed(1)} MB` : `${(f.size / 1024).toFixed(0)} KB`,
        sizeBytes: f.size,
        type: guessType(f.name),
      })),
    ]);
  }, []);

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    onDragEnter: () => setDragging(true),
    onDragLeave: () => setDragging(false),
    onDropAccepted: () => setDragging(false),
  });

  function removeFile(idx: number) {
    setDroppedFiles((p) => p.filter((_, i) => i !== idx));
  }

  function handleUpload() {
    onUpload(droppedFiles.map((f) => ({
      name: f.name, type: f.type, size: f.size, sizeBytes: f.sizeBytes,
      uploadedDate: "Just now", uploadedBy: "Sarah M.",
      visibility, groupId,
    })));
    onClose();
  }

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]" onClick={onClose} />
      <div className="fixed right-0 top-0 z-50 h-full w-full max-w-md bg-white shadow-modal flex flex-col animate-slide-in" role="dialog" aria-modal="true">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border-primary flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-cypress/10 flex items-center justify-center">
              <Upload size={16} className="text-cypress" />
            </div>
            <p className="text-sm font-bold text-text-primary">Upload Files</p>
          </div>
          <button type="button" onClick={onClose} className="w-7 h-7 rounded-lg hover:bg-gray-lightest flex items-center justify-center text-text-secondary">
            <X size={15} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {/* Drop zone */}
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
              dragging ? "border-cypress bg-cypress/5" : "border-gray-light hover:border-cypress/50 hover:bg-gray-lightest/40"
            }`}
          >
            <input {...getInputProps()} />
            <div className="w-12 h-12 rounded-2xl bg-cypress/10 flex items-center justify-center mx-auto mb-3">
              <Upload size={22} className="text-cypress" />
            </div>
            <p className="text-sm font-bold text-cypress mb-1">Choose files to upload</p>
            <p className="text-xs text-text-secondary leading-relaxed">
              Drag & drop PDFs, Word docs, images, videos, spreadsheets, or any file type. Or click to browse.
            </p>
          </div>

          {/* Queued files */}
          {droppedFiles.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-text-secondary uppercase tracking-wide">Files to upload ({droppedFiles.length})</p>
              {droppedFiles.map((f, idx) => (
                <div key={idx} className="flex items-center gap-3 rounded-xl border border-border-primary px-3.5 py-2.5">
                  <FileTypeBadge type={f.type} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-text-primary truncate">{f.name}</p>
                    <p className="text-xs text-text-secondary">{f.size}</p>
                  </div>
                  <button type="button" onClick={() => removeFile(idx)} className="w-6 h-6 rounded-lg hover:bg-gray-lightest flex items-center justify-center text-text-secondary flex-shrink-0">
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Folder */}
          <div>
            <label className="label">Add to folder</label>
            <select className="input" value={groupId} onChange={(e) => setGroupId(e.target.value)}>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>
          </div>

          {/* Visibility */}
          <div>
            <label className="label mb-2">Visibility</label>
            <div className="space-y-2.5">
              {(["public", "admin"] as Visibility[]).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setVisibility(v)}
                  className={`w-full flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all ${
                    visibility === v ? "border-cypress/40 bg-cypress/5" : "border-border-primary hover:border-cypress/25"
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${visibility === v ? "border-cypress" : "border-gray-medium"}`}>
                    {visibility === v && <div className="w-2.5 h-2.5 rounded-full bg-cypress" />}
                  </div>
                  <div className="flex items-center gap-2">
                    {v === "public" ? <Globe size={14} className="text-cypress" /> : <Lock size={14} className="text-indigo-stroke" />}
                    <div>
                      <p className="text-sm font-semibold text-text-primary">{v === "public" ? "Public" : "Admin only"}</p>
                      <p className="text-xs text-text-secondary">
                        {v === "public" ? "All residents can view these files" : "Only board members and admins can view"}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center gap-3 px-5 py-4 border-t border-border-primary flex-shrink-0">
          <button type="button" onClick={onClose} className="btn-secondary flex-1 py-2.5 text-sm">Cancel</button>
          <button
            type="button"
            onClick={handleUpload}
            disabled={droppedFiles.length === 0}
            className="btn-primary flex-1 py-2.5 text-sm disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Upload {droppedFiles.length > 0 ? `${droppedFiles.length} file${droppedFiles.length > 1 ? "s" : ""}` : "Files"}
          </button>
        </div>
      </div>
    </>
  );
}

// ─── Group / Folder Panel ──────────────────────────────────────────────────────

function GroupPanel({
  group, onClose, onSave,
}: {
  group?: FileGroup;
  onClose: () => void;
  onSave: (g: Omit<FileGroup, "id"> & { id?: string }) => void;
}) {
  const [name, setName]             = useState(group?.name ?? "");
  const [description, setDesc]      = useState(group?.description ?? "");
  const [groupType, setGroupType]   = useState<GroupType>(group?.groupType ?? "documents");
  const [visibility, setVisibility] = useState<Visibility>(group?.visibility ?? "public");

  function handleSave() {
    if (!name.trim()) return;
    onSave({ id: group?.id, name: name.trim(), description: description.trim(), groupType, visibility, color: group?.color ?? "text-cypress" });
    onClose();
  }

  const isEdit = !!group;

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]" onClick={onClose} />
      <div className="fixed right-0 top-0 z-50 h-full w-full max-w-md bg-white shadow-modal flex flex-col animate-slide-in" role="dialog" aria-modal="true">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border-primary flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-cypress/10 flex items-center justify-center">
              <FolderPlus size={16} className="text-cypress" />
            </div>
            <p className="text-sm font-bold text-text-primary">{isEdit ? "Edit Folder" : "New Folder"}</p>
          </div>
          <button type="button" onClick={onClose} className="w-7 h-7 rounded-lg hover:bg-gray-lightest flex items-center justify-center text-text-secondary">
            <X size={15} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          <div>
            <label className="label">Folder name <span className="text-bonfire">*</span></label>
            <input className="input" placeholder="e.g. Governing Documents" value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <div>
            <label className="label">Description <span className="text-text-secondary font-normal">(optional)</span></label>
            <textarea className="input resize-none" rows={2} placeholder="Brief description of what's in this folder" value={description} onChange={(e) => setDesc(e.target.value)} />
          </div>

          {/* Folder type */}
          <div>
            <label className="label mb-2">Folder type</label>
            <div className="grid grid-cols-3 gap-2">
              {(["documents", "gallery", "mixed"] as GroupType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setGroupType(t)}
                  className={`flex flex-col items-center gap-2 rounded-xl border px-3 py-3.5 text-center transition-all ${
                    groupType === t ? "border-cypress/40 bg-cypress/5" : "border-border-primary hover:border-cypress/25"
                  }`}
                >
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${groupType === t ? "bg-cypress/15" : "bg-gray-lightest"}`}>
                    {t === "documents" ? <FileText size={15} className={groupType === t ? "text-cypress" : "text-text-secondary"} />
                     : t === "gallery"  ? <ImageIcon size={15} className={groupType === t ? "text-cypress" : "text-text-secondary"} />
                     : <Grid3x3 size={15} className={groupType === t ? "text-cypress" : "text-text-secondary"} />}
                  </div>
                  <p className={`text-xs font-semibold capitalize ${groupType === t ? "text-text-primary" : "text-text-secondary"}`}>
                    {GROUP_TYPE_LABELS[t]}
                  </p>
                </button>
              ))}
            </div>
            <p className="text-xs text-text-secondary mt-2 leading-relaxed">
              {groupType === "gallery"
                ? "Files shown as a photo/video grid. Great for event photos and community media."
                : groupType === "documents"
                ? "Files shown in a list view. Best for PDFs, forms, and official documents."
                : "Mix of documents and media shown together in list view."}
            </p>
          </div>

          {/* Visibility */}
          <div>
            <label className="label mb-2">Default visibility</label>
            <div className="space-y-2.5">
              {(["public", "admin"] as Visibility[]).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setVisibility(v)}
                  className={`w-full flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all ${
                    visibility === v ? "border-cypress/40 bg-cypress/5" : "border-border-primary hover:border-cypress/25"
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${visibility === v ? "border-cypress" : "border-gray-medium"}`}>
                    {visibility === v && <div className="w-2.5 h-2.5 rounded-full bg-cypress" />}
                  </div>
                  <div className="flex items-center gap-2">
                    {v === "public" ? <Globe size={14} className="text-cypress" /> : <Lock size={14} className="text-indigo-stroke" />}
                    <div>
                      <p className="text-sm font-semibold text-text-primary">{v === "public" ? "Public" : "Admin only"}</p>
                      <p className="text-xs text-text-secondary">
                        {v === "public" ? "Residents can see this folder in the app" : "Only admins can see this folder"}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 px-5 py-4 border-t border-border-primary flex-shrink-0">
          <button type="button" onClick={onClose} className="btn-secondary flex-1 py-2.5 text-sm">Cancel</button>
          <button type="button" onClick={handleSave} disabled={!name.trim()} className="btn-primary flex-1 py-2.5 text-sm disabled:opacity-40 disabled:cursor-not-allowed">
            {isEdit ? "Save Changes" : "Create Folder"}
          </button>
        </div>
      </div>
    </>
  );
}

// ─── File Edit Panel ──────────────────────────────────────────────────────────

function FileEditPanel({
  file, groups, onClose, onSave,
}: {
  file: FileItem;
  groups: FileGroup[];
  onClose: () => void;
  onSave: (updated: FileItem) => void;
}) {
  const [name, setName]             = useState(file.name);
  const [groupId, setGroupId]       = useState(file.groupId);
  const [visibility, setVisibility] = useState<Visibility>(file.visibility);

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]" onClick={onClose} />
      <div className="fixed right-0 top-0 z-50 h-full w-full max-w-md bg-white shadow-modal flex flex-col animate-slide-in" role="dialog" aria-modal="true">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border-primary flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <FileTypeBadge type={file.type} />
            <p className="text-sm font-bold text-text-primary">Edit File</p>
          </div>
          <button type="button" onClick={onClose} className="w-7 h-7 rounded-lg hover:bg-gray-lightest flex items-center justify-center text-text-secondary">
            <X size={15} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          <div>
            <label className="label">File name</label>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <div>
            <label className="label">Folder</label>
            <select className="input" value={groupId} onChange={(e) => setGroupId(e.target.value)}>
              {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-border-primary bg-bg-base px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-text-primary">Visibility</p>
              <p className="text-xs text-text-secondary mt-0.5">
                {visibility === "public" ? "Visible to all residents" : "Admin only"}
              </p>
            </div>
            <BonfireToggle
              checked={visibility === "public"}
              onChange={(v) => setVisibility(v ? "public" : "admin")}
              label="Public visibility"
            />
          </div>

          {/* File info */}
          <div className="rounded-xl border border-border-primary bg-gray-lightest/40 p-4 space-y-2">
            <p className="text-xs font-bold text-text-secondary uppercase tracking-wide">File info</p>
            <div className="grid grid-cols-2 gap-y-2">
              {[
                ["Type",     TYPE_EXT[file.type]],
                ["Size",     file.size],
                ["Uploaded", file.uploadedDate],
                ["By",       file.uploadedBy],
              ].map(([k, v]) => (
                <div key={k}>
                  <p className="text-[10px] text-text-secondary font-semibold uppercase tracking-wide">{k}</p>
                  <p className="text-xs text-text-primary font-medium mt-0.5">{v}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 px-5 py-4 border-t border-border-primary flex-shrink-0">
          <button type="button" onClick={onClose} className="btn-secondary flex-1 py-2.5 text-sm">Cancel</button>
          <button
            type="button"
            onClick={() => { onSave({ ...file, name: name.trim(), groupId, visibility }); onClose(); }}
            className="btn-primary flex-1 py-2.5 text-sm"
          >
            Save Changes
          </button>
        </div>
      </div>
    </>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function FileHubPage() {
  const [groups, setGroups]   = useState<FileGroup[]>(INITIAL_GROUPS);
  const [files, setFiles]     = useState<FileItem[]>(INITIAL_FILES);
  const [expanded, setExpanded] = useState<Set<string>>(new Set(["g1", "g2", "g3"]));
  const [search, setSearch]   = useState("");

  const [showUpload, setShowUpload]         = useState(false);
  const [uploadGroupId, setUploadGroupId]   = useState<string | undefined>();
  const [showGroupPanel, setShowGroupPanel] = useState(false);
  const [editingGroup, setEditingGroup]     = useState<FileGroup | undefined>();
  const [editingFile, setEditingFile]       = useState<FileItem | undefined>();
  const [movingFile, setMovingFile]         = useState<FileItem | undefined>();

  const nextId = useRef(100);

  // Toggle expand
  function toggleExpand(id: string) {
    setExpanded((prev) => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  }

  // Upload
  function handleUpload(newFiles: Omit<FileItem, "id">[]) {
    const created = newFiles.map((f) => ({ ...f, id: `f${nextId.current++}` }));
    setFiles((p) => [...p, ...created]);
    setExpanded((prev) => new Set([...prev, newFiles[0]?.groupId ?? ""]));
  }

  // Group CRUD
  function handleSaveGroup(g: Omit<FileGroup, "id"> & { id?: string }) {
    if (g.id) {
      setGroups((p) => p.map((x) => x.id === g.id ? { ...x, ...g, id: x.id } : x));
    } else {
      const newId = `g${nextId.current++}`;
      setGroups((p) => [...p, { ...g, id: newId }]);
      setExpanded((prev) => new Set([...prev, newId]));
    }
  }
  function deleteGroup(id: string) {
    setGroups((p) => p.filter((g) => g.id !== id));
    setFiles((p) => p.filter((f) => f.groupId !== id));
  }

  // File CRUD
  function handleSaveFile(updated: FileItem) {
    setFiles((p) => p.map((f) => f.id === updated.id ? updated : f));
  }
  function deleteFile(id: string) {
    setFiles((p) => p.filter((f) => f.id !== id));
  }
  function toggleVisibility(id: string) {
    setFiles((p) => p.map((f) => f.id === id ? { ...f, visibility: f.visibility === "public" ? "admin" : "public" } : f));
  }

  // Filtered view
  const q = search.toLowerCase();
  const filteredFiles = q
    ? files.filter((f) => f.name.toLowerCase().includes(q))
    : files;
  const filteredGroups = q
    ? groups.filter((g) => filteredFiles.some((f) => f.groupId === g.id))
    : groups;

  // Stats
  const totalFiles    = files.length;
  const publicFiles   = files.filter((f) => f.visibility === "public").length;
  const adminFiles    = files.filter((f) => f.visibility === "admin").length;
  const storageUsed   = totalBytes(files);

  return (
    <div>
      <Topbar title="File Hub" />

      <main className="p-6 space-y-5 max-w-6xl">

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard icon={<BonfireIcon id="filehub" size={16} />} tone="cypress" label="Total files"  value={totalFiles} />
          <StatCard icon={<Globe size={16} />}                     tone="emerald" label="Public files" value={publicFiles} />
          <StatCard icon={<Lock size={16} />}                      tone="indigo"  label="Admin only"   value={adminFiles} />
          <StatCard icon={<FolderOpen size={16} />}                tone="ocean"   label="Storage used" value={storageUsed} />
        </div>

        {/* Toolbar */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-xs">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
            <input
              className="input pl-8 py-2 text-sm"
              placeholder="Search files…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={() => { setEditingGroup(undefined); setShowGroupPanel(true); }}
              className="flex items-center gap-2 rounded-xl border border-border-primary bg-white hover:bg-gray-lightest px-3.5 py-2 text-sm font-semibold text-text-secondary hover:text-text-primary transition-all"
            >
              <FolderPlus size={14} /> New Folder
            </button>
            <button
              type="button"
              onClick={() => { setUploadGroupId(undefined); setShowUpload(true); }}
              className="btn-primary py-2 px-4 text-sm gap-2"
            >
              <Upload size={14} /> Upload Files
            </button>
          </div>
        </div>

        {/* Folders & Files */}
        <div className="space-y-3">
          {filteredGroups.length === 0 ? (
            <div className="card py-16 text-center">
              <div className="w-12 h-12 rounded-2xl bg-cypress/10 flex items-center justify-center mx-auto mb-3">
                <BonfireIcon id="filehub" size={22} className="text-cypress" />
              </div>
              <p className="text-sm font-semibold text-text-primary">No folders yet</p>
              <p className="text-xs text-text-secondary mt-1 mb-4">Create your first folder to start organizing community files.</p>
              <button type="button" onClick={() => { setEditingGroup(undefined); setShowGroupPanel(true); }} className="btn-primary text-sm mx-auto gap-1.5">
                <FolderPlus size={14} /> Create Folder
              </button>
            </div>
          ) : (
            filteredGroups.map((group) => (
              <GroupSection
                key={group.id}
                group={group}
                files={filteredFiles.filter((f) => f.groupId === group.id)}
                expanded={expanded.has(group.id)}
                onToggle={() => toggleExpand(group.id)}
                onEditGroup={(g) => { setEditingGroup(g); setShowGroupPanel(true); }}
                onDeleteGroup={deleteGroup}
                onEditFile={(f) => setEditingFile(f)}
                onDeleteFile={deleteFile}
                onVisibilityToggle={toggleVisibility}
                onMoveFile={(f) => setMovingFile(f)}
                onUpload={(gid) => { setUploadGroupId(gid); setShowUpload(true); }}
              />
            ))
          )}
        </div>
      </main>

      {/* Panels */}
      {showUpload && (
        <UploadPanel
          groups={groups}
          defaultGroupId={uploadGroupId}
          onClose={() => { setShowUpload(false); setUploadGroupId(undefined); }}
          onUpload={handleUpload}
        />
      )}

      {showGroupPanel && (
        <GroupPanel
          group={editingGroup}
          onClose={() => { setShowGroupPanel(false); setEditingGroup(undefined); }}
          onSave={handleSaveGroup}
        />
      )}

      {editingFile && (
        <FileEditPanel
          file={editingFile}
          groups={groups}
          onClose={() => setEditingFile(undefined)}
          onSave={handleSaveFile}
        />
      )}

      {/* Move file modal */}
      {movingFile && (
        <>
          <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]" onClick={() => setMovingFile(undefined)} />
          <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-sm bg-white rounded-3xl border border-border-primary shadow-modal p-6 animate-fade-up">
            <p className="text-sm font-bold text-text-primary mb-1">Move file</p>
            <p className="text-xs text-text-secondary mb-4 truncate">"{movingFile.name}"</p>
            <div className="space-y-2">
              {groups.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    setFiles((p) => p.map((f) => f.id === movingFile.id ? { ...f, groupId: g.id } : f));
                    setMovingFile(undefined);
                  }}
                  className={`w-full flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm text-left transition-all ${
                    movingFile.groupId === g.id
                      ? "border-cypress/40 bg-cypress/5 text-text-primary"
                      : "border-border-primary hover:border-cypress/25 text-text-secondary hover:text-text-primary"
                  }`}
                >
                  <FolderOpen size={15} className={g.color} />
                  {g.name}
                  {movingFile.groupId === g.id && <span className="ml-auto text-xs font-semibold text-cypress">Current</span>}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => setMovingFile(undefined)} className="btn-secondary w-full mt-4 py-2.5 text-sm">Cancel</button>
          </div>
        </>
      )}
    </div>
  );
}
