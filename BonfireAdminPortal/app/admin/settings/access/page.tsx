"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Topbar } from "@/components/dashboard/Topbar";
import { StatCard } from "@/components/dashboard/StatCard";
import { BonfireIcon } from "@/components/ui/BonfireIcon";
import {
  Check,
  CheckCircle2,
  Copy,
  Info,
  Lock,
  Pencil,
  Plus,
  Search,
  Shield,
  ShieldCheck,
  Tag as TagIcon,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

type AccessLevel = "none" | "view" | "manage";

interface Permission {
  key: string;
  label: string;
  description: string;
}

interface PermissionGroup {
  key: string;
  label: string;
  description: string;
  items: Permission[];
}

interface Role {
  id: string;
  name: string;
  description: string;
  /** Optional label shown next to members' names across the app. */
  tagLabel: string;
  /** Pre-seeded roles that can't be deleted. */
  isDefault: boolean;
  memberIds: string[];
  permissions: Record<string, AccessLevel>;
}

interface Candidate {
  id: string;
  name: string;
  initials: string;
  email: string;
}

/* -------------------------------------------------------------------------- */
/*  Permission catalog                                                        */
/* -------------------------------------------------------------------------- */

const PERMISSION_GROUPS: PermissionGroup[] = [
  {
    key: "content",
    label: "Community content",
    description: "What residents see in the app.",
    items: [
      { key: "newsfeed", label: "Newsfeed", description: "Post, moderate, remove content." },
      { key: "events", label: "Events", description: "Publish meetings, socials, and parties." },
      { key: "filehub", label: "File Hub", description: "Upload and organize documents and galleries." },
      { key: "recommendations", label: "Recommendations", description: "Add providers, moderate reviews." },
      { key: "directory", label: "Directory", description: "Control list / map view and hide residences." },
      { key: "ai_kb", label: "AI Knowledge Base", description: "Feed documents and tune AI answers." },
      { key: "messages", label: "Messages", description: "Send community messages." },
      { key: "notifications", label: "Notifications", description: "Send push notifications to residents." },
    ],
  },
  {
    key: "operations",
    label: "Operations",
    description: "Day-to-day community management.",
    items: [
      { key: "amenities", label: "Amenities & reservations", description: "Manage amenities and approve bookings." },
      { key: "approvals", label: "Approval Requests", description: "Review and decide resident requests." },
      { key: "violations", label: "Violations & compliance", description: "Create types and resolve reports." },
    ],
  },
  {
    key: "finances",
    label: "Finances & billing",
    description: "Money in and out.",
    items: [
      { key: "finances", label: "Finances dashboard", description: "Publish snapshots to residents." },
      { key: "dues", label: "Dues & Assessments", description: "Set amounts, send out bills." },
      { key: "bank", label: "Bank account", description: "Connect and manage payouts." },
      { key: "subscription", label: "Bonfire subscription", description: "Plan and billing with Bonfire." },
    ],
  },
  {
    key: "people",
    label: "Residences & users",
    description: "Manage who lives in the community.",
    items: [
      { key: "users", label: "Residences & Users", description: "View, invite, and edit residents." },
      { key: "analytics", label: "Analytics", description: "View activity and adoption." },
    ],
  },
  {
    key: "admin",
    label: "Admin & system",
    description: "Bonfire setup for this community.",
    items: [
      { key: "general", label: "General settings", description: "Community name, address, photo." },
      { key: "app_sections", label: "App sections", description: "Turn optional features on or off." },
      { key: "access_roles", label: "Access & roles", description: "Manage who can do what here." },
    ],
  },
];

const ALL_PERM_KEYS = PERMISSION_GROUPS.flatMap((g) => g.items.map((i) => i.key));
const TOTAL_PERMS = ALL_PERM_KEYS.length;

function allManage(): Record<string, AccessLevel> {
  const out: Record<string, AccessLevel> = {};
  for (const k of ALL_PERM_KEYS) out[k] = "manage";
  return out;
}

function allNone(): Record<string, AccessLevel> {
  const out: Record<string, AccessLevel> = {};
  for (const k of ALL_PERM_KEYS) out[k] = "none";
  return out;
}

function allView(): Record<string, AccessLevel> {
  const out: Record<string, AccessLevel> = {};
  for (const k of ALL_PERM_KEYS) out[k] = "view";
  return out;
}

/* -------------------------------------------------------------------------- */
/*  Candidate users (mock)                                                    */
/* -------------------------------------------------------------------------- */

const CANDIDATES: Candidate[] = [
  { id: "u-tn", name: "Tom Nolan", initials: "TN", email: "tnolan@email.com" },
  { id: "u-sm", name: "Sarah Mitchell", initials: "SM", email: "smitchell@email.com" },
  { id: "u-jt", name: "James Torres", initials: "JT", email: "jtorres@email.com" },
  { id: "u-pn", name: "Priya Nair", initials: "PN", email: "pnair@email.com" },
  { id: "u-mj", name: "Marcus Johnson", initials: "MJ", email: "mjohnson@email.com" },
  { id: "u-ec", name: "Emily Chen", initials: "EC", email: "echen@email.com" },
  { id: "u-dp", name: "David Park", initials: "DP", email: "dpark@email.com" },
  { id: "u-lw", name: "Linda Watson", initials: "LW", email: "lwatson@email.com" },
  { id: "u-cr", name: "Carlos Rivera", initials: "CR", email: "crivera@email.com" },
  { id: "u-aw", name: "Aisha Williams", initials: "AW", email: "awilliams@email.com" },
  { id: "u-jl", name: "Jessica Lee", initials: "JL", email: "jlee@email.com" },
  { id: "u-dm", name: "Daniel Martinez", initials: "DM", email: "dmartinez@email.com" },
];

const CANDIDATE_BY_ID = new Map(CANDIDATES.map((c) => [c.id, c]));

function candidate(id: string): Candidate {
  return (
    CANDIDATE_BY_ID.get(id) ?? { id, name: id, initials: id.slice(0, 2).toUpperCase(), email: "" }
  );
}

/* -------------------------------------------------------------------------- */
/*  Seed roles                                                                */
/* -------------------------------------------------------------------------- */

function seedRoles(): Role[] {
  // Admin - Community Manager — day to day operations, not billing / plan
  const manager: Record<string, AccessLevel> = {
    ...allManage(),
    bank: "view",
    subscription: "none",
    general: "view",
    app_sections: "view",
    access_roles: "view",
  };

  // Custom: Board of Directors — similar to Community Manager, plus governance
  const board: Record<string, AccessLevel> = {
    ...allManage(),
    subscription: "view",
  };

  // Custom: Welcome Committee — limited scope, friendly community work
  const welcome: Record<string, AccessLevel> = {
    ...allNone(),
    newsfeed: "manage",
    events: "manage",
    directory: "view",
    users: "view",
  };

  return [
    {
      id: "role-resident",
      name: "Resident",
      description:
        "Everyone in the community. No admin access — just the standard app experience.",
      tagLabel: "",
      isDefault: true,
      memberIds: [
        "u-jt", "u-pn", "u-ec", "u-dp", "u-lw", "u-cr", "u-aw",
      ],
      permissions: allNone(),
    },
    {
      id: "role-admin",
      name: "Admin - Community Manager",
      description:
        "Day-to-day admin access. Manage content, operations, and dues — but not Bonfire billing or community setup.",
      tagLabel: "Admin",
      isDefault: true,
      memberIds: ["u-sm", "u-jl"],
      permissions: manager,
    },
    {
      id: "role-full",
      name: "Full Access",
      description:
        "Everything in Bonfire, including billing and access controls. Reserve for owners and property managers.",
      tagLabel: "",
      isDefault: true,
      memberIds: ["u-tn"],
      permissions: allManage(),
    },
    {
      id: "role-board",
      name: "Board of Directors",
      description:
        "Elected members of the board. Broad admin access and a visible tag in the community.",
      tagLabel: "Board Member",
      isDefault: false,
      memberIds: ["u-sm", "u-mj", "u-jl", "u-dm"],
      permissions: board,
    },
    {
      id: "role-welcome",
      name: "Welcome Committee",
      description:
        "Helps new residents get settled. Posts events and announcements, no dues or compliance access.",
      tagLabel: "Welcome Committee",
      isDefault: false,
      memberIds: ["u-pn", "u-aw"],
      permissions: welcome,
    },
  ];
}

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

interface PermSummary {
  none: number;
  view: number;
  manage: number;
  isFull: boolean;
  isEmpty: boolean;
}

function summarize(perms: Record<string, AccessLevel>): PermSummary {
  let none = 0;
  let view = 0;
  let manage = 0;
  for (const k of ALL_PERM_KEYS) {
    const lvl = perms[k] ?? "none";
    if (lvl === "none") none++;
    else if (lvl === "view") view++;
    else manage++;
  }
  return { none, view, manage, isFull: manage === TOTAL_PERMS, isEmpty: none === TOTAL_PERMS };
}

function permSummaryLabel(s: PermSummary): string {
  if (s.isFull) return "Full admin access";
  if (s.isEmpty) return "No admin access";
  const parts: string[] = [];
  if (s.manage > 0) parts.push(`Manage ${s.manage}`);
  if (s.view > 0) parts.push(`View ${s.view}`);
  return parts.join(" · ");
}

/* Single-source visual treatment: default = neutral shield, custom = cypress shield */
function roleChipClasses(isDefault: boolean): {
  chipBg: string;
  chipText: string;
  avatarBg: string;
  tagBg: string;
  tagText: string;
  tagBorder: string;
} {
  if (isDefault) {
    return {
      chipBg: "bg-gray-lightest",
      chipText: "text-text-secondary",
      avatarBg: "#6e6b68", // text-secondary
      tagBg: "bg-gray-lightest",
      tagText: "text-text-primary",
      tagBorder: "border-border-primary",
    };
  }
  return {
    chipBg: "bg-cypress/10",
    chipText: "text-cypress",
    avatarBg: "#027471", // cypress
    tagBg: "bg-cypress/10",
    tagText: "text-cypress",
    tagBorder: "border-cypress/20",
  };
}

/* -------------------------------------------------------------------------- */
/*  Level segmented control                                                   */
/* -------------------------------------------------------------------------- */

const LEVEL_BUTTONS: { id: AccessLevel; label: string }[] = [
  { id: "none", label: "None" },
  { id: "view", label: "View" },
  { id: "manage", label: "Manage" },
];

function LevelControl({
  value,
  onChange,
  disabled,
}: {
  value: AccessLevel;
  onChange: (next: AccessLevel) => void;
  disabled?: boolean;
}) {
  return (
    <div
      className={`inline-flex items-center rounded-lg border border-border-primary bg-white p-0.5 ${
        disabled ? "opacity-60 pointer-events-none" : ""
      }`}
    >
      {LEVEL_BUTTONS.map((b) => {
        const selected = value === b.id;
        const color =
          b.id === "manage"
            ? "bg-cypress/10 text-cypress"
            : b.id === "view"
              ? "bg-gray-lightest text-text-primary"
              : "bg-bg-base text-text-secondary";
        return (
          <button
            key={b.id}
            type="button"
            onClick={() => onChange(b.id)}
            className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors ${
              selected ? color : "text-text-secondary hover:text-text-primary"
            }`}
          >
            {b.label}
          </button>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Avatar                                                                    */
/* -------------------------------------------------------------------------- */

function Avatar({
  text,
  size = 24,
  color,
}: {
  text: string;
  size?: number;
  color?: string;
}) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, backgroundColor: color ?? "#6e6b68" }}
      className="rounded-full inline-flex items-center justify-center text-white font-bold shrink-0"
    >
      <span style={{ fontSize: Math.max(9, size * 0.42) }}>{text}</span>
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  Tag pill                                                                  */
/* -------------------------------------------------------------------------- */

function TagPill({
  label,
  isDefault,
}: {
  label: string;
  isDefault: boolean;
}) {
  const c = roleChipClasses(isDefault);
  return (
    <span
      className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide ${c.tagText} ${c.tagBg} border ${c.tagBorder} rounded-md px-1.5 py-0.5`}
    >
      <TagIcon size={9} />
      {label}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  Role card                                                                 */
/* -------------------------------------------------------------------------- */

function RoleCard({
  role,
  onEdit,
  onDuplicate,
  onDelete,
}: {
  role: Role;
  onEdit: () => void;
  onDuplicate: () => void;
  onDelete?: () => void;
}) {
  const summary = summarize(role.permissions);
  const members = role.memberIds.map(candidate);
  const shown = members.slice(0, 4);
  const overflow = Math.max(0, members.length - shown.length);
  const chip = roleChipClasses(role.isDefault);

  return (
    <article
      className="card p-4 hover:shadow-md transition-shadow cursor-pointer"
      onClick={onEdit}
    >
      <div className="flex items-start gap-3">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${chip.chipBg}`}
        >
          <Shield size={18} className={chip.chipText} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-bold text-text-primary">{role.name}</h3>
            {role.isDefault ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-text-secondary bg-gray-lightest border border-border-primary rounded-md px-1.5 py-0.5">
                <Lock size={9} /> Default
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-cypress bg-cypress/10 border border-cypress/20 rounded-md px-1.5 py-0.5">
                <ShieldCheck size={9} /> Custom
              </span>
            )}
            {role.tagLabel && (
              <TagPill label={role.tagLabel} isDefault={role.isDefault} />
            )}
          </div>
          <p className="text-xs text-text-secondary mt-0.5 leading-relaxed">
            {role.description}
          </p>

          {/* Perm counts */}
          <div className="flex items-center gap-2 flex-wrap mt-2">
            {summary.isFull && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-cypress bg-cypress/10 border border-cypress/20 rounded-md px-1.5 py-0.5">
                <ShieldCheck size={10} /> Full admin access
              </span>
            )}
            {!summary.isFull && summary.manage > 0 && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-cypress bg-cypress/10 border border-cypress/20 rounded-md px-1.5 py-0.5">
                <Check size={10} /> Manage {summary.manage}
              </span>
            )}
            {!summary.isFull && summary.view > 0 && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-text-primary bg-gray-lightest border border-border-primary rounded-md px-1.5 py-0.5">
                View {summary.view}
              </span>
            )}
            {summary.isEmpty && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-text-secondary bg-bg-base border border-border-primary rounded-md px-1.5 py-0.5">
                No admin access
              </span>
            )}
          </div>
        </div>

        {/* Right: members + actions */}
        <div className="shrink-0 flex items-start gap-3">
          <div className="text-right">
            <div className="flex items-center gap-1 justify-end">
              <Users size={12} className="text-text-secondary" />
              <span className="text-xs font-bold text-text-primary">
                {members.length}
              </span>
            </div>
            <div className="flex items-center justify-end -space-x-1.5 mt-1">
              {shown.map((m) => (
                <Avatar key={m.id} text={m.initials} size={22} color={chip.avatarBg} />
              ))}
              {overflow > 0 && (
                <span
                  className="w-[22px] h-[22px] rounded-full border border-white bg-gray-lightest text-text-secondary text-[9px] font-bold flex items-center justify-center"
                  style={{ zIndex: 0 }}
                >
                  +{overflow}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer actions */}
      <div
        className="flex items-center gap-1 mt-3 pt-3 border-t border-border-primary"
        onClick={(e) => e.stopPropagation()}
      >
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
        {!role.isDefault && onDelete && (
          <button
            type="button"
            onClick={onDelete}
            className="text-xs font-semibold text-text-secondary hover:text-bonfire inline-flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-bonfire/5 ml-auto"
          >
            <Trash2 size={12} /> Delete
          </button>
        )}
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/*  Role panel (create / edit)                                                */
/* -------------------------------------------------------------------------- */

interface RoleDraft {
  name: string;
  description: string;
  tagLabel: string;
  memberIds: string[];
  permissions: Record<string, AccessLevel>;
}

function toDraft(role: Role | null): RoleDraft {
  if (role) {
    return {
      name: role.name,
      description: role.description,
      tagLabel: role.tagLabel,
      memberIds: [...role.memberIds],
      permissions: { ...role.permissions },
    };
  }
  return {
    name: "",
    description: "",
    tagLabel: "",
    memberIds: [],
    permissions: allNone(),
  };
}

function RolePanel({
  role,
  isEditing,
  onClose,
  onSave,
  onDelete,
}: {
  role: Role | null;
  isEditing: boolean;
  onClose: () => void;
  onSave: (draft: RoleDraft) => void;
  onDelete?: () => void;
}) {
  const [draft, setDraft] = useState<RoleDraft>(() => toDraft(role));
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [memberSearch, setMemberSearch] = useState("");
  const [memberPickerOpen, setMemberPickerOpen] = useState(false);

  const isDefault = Boolean(role?.isDefault);
  const chip = roleChipClasses(isDefault || !isEditing);

  const patch = (p: Partial<RoleDraft>) => setDraft((d) => ({ ...d, ...p }));

  const setLevel = (key: string, lvl: AccessLevel) =>
    patch({ permissions: { ...draft.permissions, [key]: lvl } });

  const setAllInGroup = (groupKey: string, lvl: AccessLevel) => {
    const group = PERMISSION_GROUPS.find((g) => g.key === groupKey);
    if (!group) return;
    const next = { ...draft.permissions };
    for (const item of group.items) next[item.key] = lvl;
    patch({ permissions: next });
  };

  const addMember = (id: string) => {
    if (draft.memberIds.includes(id)) return;
    patch({ memberIds: [...draft.memberIds, id] });
  };

  const removeMember = (id: string) => {
    patch({ memberIds: draft.memberIds.filter((m) => m !== id) });
  };

  const summary = summarize(draft.permissions);

  const availableCandidates = CANDIDATES.filter(
    (c) =>
      !draft.memberIds.includes(c.id) &&
      (!memberSearch.trim() ||
        c.name.toLowerCase().includes(memberSearch.toLowerCase()) ||
        c.email.toLowerCase().includes(memberSearch.toLowerCase()))
  );

  const canSave = draft.name.trim().length > 0;

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className="fixed right-0 top-0 z-50 h-full w-full max-w-2xl bg-white shadow-modal flex flex-col animate-slide-in"
        role="dialog"
        aria-modal="true"
        aria-label={isEditing ? "Edit role" : "New role"}
      >
        {/* Header */}
        <div className="flex items-start justify-between px-5 py-4 border-b border-border-primary flex-shrink-0">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${chip.chipBg}`}
            >
              <Shield size={18} className={chip.chipText} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm font-bold text-text-primary">
                  {isEditing ? draft.name || "Untitled role" : "New role"}
                </h2>
                {isEditing && isDefault && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-text-secondary bg-gray-lightest border border-border-primary rounded-md px-1.5 py-0.5">
                    <Lock size={9} /> Default
                  </span>
                )}
              </div>
              <p className="text-xs text-text-secondary mt-0.5">
                {permSummaryLabel(summary)} · {draft.memberIds.length}{" "}
                {draft.memberIds.length === 1 ? "member" : "members"}
              </p>
            </div>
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
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
          {/* Role info */}
          <section className="space-y-4">
            <h3 className="text-xs font-bold text-text-secondary uppercase tracking-wide">
              Role info
            </h3>
            <div>
              <label className="label">Name</label>
              <input
                type="text"
                className="input"
                placeholder="e.g. Landscape Committee"
                value={draft.name}
                onChange={(e) => patch({ name: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Description</label>
              <textarea
                className="input min-h-[70px] resize-none"
                placeholder="What this role is responsible for."
                value={draft.description}
                onChange={(e) => patch({ description: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Member tag (optional)</label>
              <div className="relative">
                <TagIcon
                  size={13}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
                />
                <input
                  type="text"
                  className="input pl-9"
                  placeholder="e.g. Board Member"
                  value={draft.tagLabel}
                  onChange={(e) => patch({ tagLabel: e.target.value })}
                  maxLength={28}
                />
              </div>
              <div className="flex items-start justify-between gap-3 mt-1.5">
                <p className="text-[11px] text-text-secondary leading-relaxed">
                  Shown next to members&rsquo; names in the directory, newsfeed, and
                  comments — so the community can see who holds this role.
                </p>
                {draft.tagLabel && (
                  <div className="shrink-0">
                    <TagPill
                      label={draft.tagLabel}
                      isDefault={isDefault && isEditing}
                    />
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Permissions */}
          <section className="space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="text-xs font-bold text-text-secondary uppercase tracking-wide">
                Permissions
              </h3>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => patch({ permissions: allNone() })}
                  className="text-[11px] font-semibold text-text-secondary hover:text-text-primary px-2 py-1 rounded-lg hover:bg-gray-lightest"
                >
                  Clear all
                </button>
                <button
                  type="button"
                  onClick={() => patch({ permissions: allView() })}
                  className="text-[11px] font-semibold text-text-secondary hover:text-text-primary px-2 py-1 rounded-lg hover:bg-gray-lightest"
                >
                  View all
                </button>
                <button
                  type="button"
                  onClick={() => patch({ permissions: allManage() })}
                  className="text-[11px] font-semibold text-cypress hover:text-cypress-dark px-2 py-1 rounded-lg hover:bg-cypress/5"
                >
                  Manage all
                </button>
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-lg border border-border-primary bg-bg-base px-3 py-2">
              <Info size={13} className="text-text-secondary shrink-0 mt-0.5" />
              <p className="text-[11px] text-text-secondary leading-relaxed">
                <span className="font-semibold text-text-primary">None</span> hides the
                section.{" "}
                <span className="font-semibold text-text-primary">View</span> is read-only.{" "}
                <span className="font-semibold text-text-primary">Manage</span> allows
                create, edit, and delete.
              </p>
            </div>

            {PERMISSION_GROUPS.map((group) => {
              const allSame = group.items.every(
                (i) => draft.permissions[i.key] === draft.permissions[group.items[0].key]
              );
              const groupLvl = allSame ? draft.permissions[group.items[0].key] : null;
              return (
                <div
                  key={group.key}
                  className="rounded-xl border border-border-primary bg-white overflow-hidden"
                >
                  <div className="flex items-start gap-3 px-4 py-3 bg-bg-base border-b border-border-primary">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-text-primary">{group.label}</p>
                      <p className="text-[11px] text-text-secondary mt-0.5">
                        {group.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-text-secondary hidden sm:inline">
                        Set all
                      </span>
                      <LevelControl
                        value={groupLvl ?? "none"}
                        onChange={(v) => setAllInGroup(group.key, v)}
                      />
                    </div>
                  </div>
                  <div className="divide-y divide-border-primary">
                    {group.items.map((p) => {
                      const lvl = draft.permissions[p.key] ?? "none";
                      return (
                        <div
                          key={p.key}
                          className="flex items-center gap-3 px-4 py-2.5"
                        >
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-text-primary">
                              {p.label}
                            </p>
                            <p className="text-[11px] text-text-secondary">
                              {p.description}
                            </p>
                          </div>
                          <LevelControl
                            value={lvl}
                            onChange={(v) => setLevel(p.key, v)}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </section>

          {/* Members */}
          <section className="space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="text-xs font-bold text-text-secondary uppercase tracking-wide">
                Members
              </h3>
              <button
                type="button"
                onClick={() => setMemberPickerOpen((o) => !o)}
                className="text-xs font-semibold text-cypress hover:text-cypress-dark inline-flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-cypress/5"
              >
                <UserPlus size={13} />
                {memberPickerOpen ? "Done" : "Add member"}
              </button>
            </div>

            {draft.memberIds.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border-primary bg-bg-base px-4 py-5 text-center">
                <p className="text-sm font-semibold text-text-primary">No members yet</p>
                <p className="text-xs text-text-secondary mt-0.5">
                  Add the people who should have this role.
                </p>
              </div>
            ) : (
              <div className="rounded-xl border border-border-primary overflow-hidden divide-y divide-border-primary">
                {draft.memberIds.map((id) => {
                  const c = candidate(id);
                  return (
                    <div key={id} className="flex items-center gap-3 px-4 py-2.5">
                      <Avatar text={c.initials} size={28} color={chip.avatarBg} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-sm font-semibold text-text-primary truncate">
                            {c.name}
                          </p>
                          {draft.tagLabel && (
                            <TagPill
                              label={draft.tagLabel}
                              isDefault={isDefault && isEditing}
                            />
                          )}
                        </div>
                        {c.email && (
                          <p className="text-[11px] text-text-secondary truncate">
                            {c.email}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeMember(id)}
                        className="text-xs font-semibold text-text-secondary hover:text-bonfire inline-flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-bonfire/5"
                      >
                        <X size={12} />
                        Remove
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {memberPickerOpen && (
              <div className="rounded-xl border border-cypress/20 bg-cypress/5 p-3 space-y-3">
                <div className="relative">
                  <Search
                    size={13}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
                  />
                  <input
                    type="text"
                    className="input pl-9 py-2 text-sm"
                    placeholder="Search people…"
                    value={memberSearch}
                    onChange={(e) => setMemberSearch(e.target.value)}
                  />
                </div>
                {availableCandidates.length === 0 ? (
                  <p className="text-xs text-text-secondary italic">
                    No more people to add.
                  </p>
                ) : (
                  <div className="max-h-56 overflow-y-auto space-y-1">
                    {availableCandidates.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => addMember(c.id)}
                        className="w-full flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-white border border-transparent hover:border-border-primary text-left"
                      >
                        <Avatar text={c.initials} size={26} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-text-primary truncate">
                            {c.name}
                          </p>
                          <p className="text-[11px] text-text-secondary truncate">
                            {c.email}
                          </p>
                        </div>
                        <Plus size={14} className="text-cypress" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Delete (edit custom roles only) */}
          {isEditing && role && !role.isDefault && onDelete && (
            <section className="rounded-xl border border-bonfire/20 bg-bonfire/5 px-4 py-3">
              {confirmDelete ? (
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <p className="text-sm font-semibold text-text-primary">
                    Delete &ldquo;{role.name}&rdquo;?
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
                      <Trash2 size={12} /> Delete role
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <p className="text-xs text-text-secondary leading-relaxed">
                    Deleting a role removes it from all {draft.memberIds.length}{" "}
                    {draft.memberIds.length === 1 ? "member" : "members"}. They&apos;ll
                    keep their other roles.
                  </p>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="text-sm font-semibold text-bonfire hover:text-bonfire/80 inline-flex items-center gap-1.5"
                  >
                    <Trash2 size={13} /> Delete role
                  </button>
                </div>
              )}
            </section>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-border-primary bg-bg-base flex items-center justify-end gap-2 flex-shrink-0">
          <button type="button" onClick={onClose} className="btn-ghost">
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onSave(draft)}
            disabled={!canSave}
            className="btn-primary"
          >
            <CheckCircle2 size={14} />
            {isEditing ? "Save changes" : "Create role"}
          </button>
        </div>
      </div>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

export default function AccessRolesPage() {
  const [roles, setRoles] = useState<Role[]>(seedRoles);
  const [search, setSearch] = useState("");
  const [panelOpen, setPanelOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const idRef = useRef(0);
  const newId = useCallback(() => {
    idRef.current += 1;
    return `role-${Date.now()}-${idRef.current}`;
  }, []);

  const editingRole = useMemo(
    () => (editingId ? roles.find((r) => r.id === editingId) ?? null : null),
    [editingId, roles]
  );

  /* --------------------------------- Derived -------------------------- */

  const filteredRoles = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return roles;
    return roles.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.tagLabel.toLowerCase().includes(q) ||
        r.memberIds.some((id) => {
          const c = CANDIDATE_BY_ID.get(id);
          return c?.name.toLowerCase().includes(q);
        })
    );
  }, [roles, search]);

  const defaultCount = roles.filter((r) => r.isDefault).length;
  const customCount = roles.length - defaultCount;

  // Keep defaults first, then custom.
  const sortedRoles = useMemo(
    () =>
      [...filteredRoles].sort((a, b) => {
        if (a.isDefault && !b.isDefault) return -1;
        if (!a.isDefault && b.isDefault) return 1;
        return 0;
      }),
    [filteredRoles]
  );

  /* --------------------------------- Mutations ------------------------ */

  const openNew = () => {
    setEditingId(null);
    setCreating(true);
    setPanelOpen(true);
  };

  const openEdit = (id: string) => {
    setEditingId(id);
    setCreating(false);
    setPanelOpen(true);
  };

  const closePanel = () => {
    setPanelOpen(false);
    setEditingId(null);
    setCreating(false);
  };

  const saveRole = useCallback(
    (draft: RoleDraft) => {
      if (editingId) {
        setRoles((prev) =>
          prev.map((r) =>
            r.id === editingId
              ? {
                  ...r,
                  name: draft.name.trim(),
                  description: draft.description.trim(),
                  tagLabel: draft.tagLabel.trim(),
                  memberIds: draft.memberIds,
                  permissions: { ...draft.permissions },
                }
              : r
          )
        );
        setToast("Role updated.");
      } else {
        setRoles((prev) => [
          ...prev,
          {
            id: newId(),
            name: draft.name.trim(),
            description: draft.description.trim(),
            tagLabel: draft.tagLabel.trim(),
            isDefault: false,
            memberIds: draft.memberIds,
            permissions: { ...draft.permissions },
          },
        ]);
        setToast("Role created.");
      }
      closePanel();
    },
    [editingId, newId]
  );

  const deleteRole = useCallback(
    (id: string) => {
      const target = roles.find((r) => r.id === id);
      if (!target || target.isDefault) return;
      setRoles((prev) => prev.filter((r) => r.id !== id));
      setToast(`"${target.name}" deleted.`);
      if (editingId === id) closePanel();
    },
    [roles, editingId]
  );

  const duplicateRole = useCallback(
    (id: string) => {
      const src = roles.find((r) => r.id === id);
      if (!src) return;
      const copy: Role = {
        ...src,
        id: newId(),
        name: `${src.name} (copy)`,
        isDefault: false,
        memberIds: [],
        permissions: { ...src.permissions },
      };
      setRoles((prev) => [...prev, copy]);
      setToast("Role duplicated. Customize the permissions.");
      setEditingId(copy.id);
      setCreating(false);
      setPanelOpen(true);
    },
    [roles, newId]
  );

  /* ------------------------------- Render ----------------------------- */

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(t);
  }, [toast]);

  return (
    <div>
      <Topbar title="Access & Roles" />

      <main className="p-6">
        <div className="max-w-6xl mx-auto space-y-5">
          {/* Intro + New */}
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
            <div>
              <p className="text-sm text-text-secondary max-w-2xl leading-relaxed">
                Roles control what each person can do in Bonfire.{" "}
                <span className="font-semibold text-text-primary">Default roles</span> come
                with every community and can&apos;t be deleted. Create{" "}
                <span className="font-semibold text-text-primary">custom roles</span> for
                groups like Board or Welcome Committee and give them a tag that shows up
                next to their names.
              </p>
            </div>
            <button type="button" onClick={openNew} className="btn-primary !py-2">
              <Plus size={14} /> New role
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <StatCard icon={<Shield size={16} />}      tone="cypress" label="Total roles"   value={roles.length} />
            <StatCard icon={<Lock size={16} />}        tone="neutral" label="Default roles" value={defaultCount} />
            <StatCard icon={<ShieldCheck size={16} />} tone="cypress" label="Custom roles"  value={customCount} />
          </div>

          {/* Search */}
          <div className="relative">
            <Search
              size={13}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
            />
            <input
              type="text"
              className="input pl-9 py-2 text-sm"
              placeholder="Search roles, tags, or members…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Role list */}
          {sortedRoles.length === 0 ? (
            <div className="card px-6 py-10 flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-xl bg-cypress/10 flex items-center justify-center mb-3">
                <BonfireIcon id="profile" size={22} className="text-cypress" />
              </div>
              <p className="text-sm font-bold text-text-primary">
                {search ? "No roles match your search" : "No roles yet"}
              </p>
              <p className="text-xs text-text-secondary mt-1 max-w-sm">
                {search
                  ? "Try a different name, tag, or member."
                  : "Create your first role to get started."}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {sortedRoles.map((r) => (
                <RoleCard
                  key={r.id}
                  role={r}
                  onEdit={() => openEdit(r.id)}
                  onDuplicate={() => duplicateRole(r.id)}
                  onDelete={!r.isDefault ? () => deleteRole(r.id) : undefined}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Panel */}
      {panelOpen && (
        <RolePanel
          role={editingRole}
          isEditing={Boolean(editingRole)}
          onClose={closePanel}
          onSave={saveRole}
          onDelete={
            editingRole && !editingRole.isDefault
              ? () => deleteRole(editingRole.id)
              : undefined
          }
          key={editingRole?.id ?? (creating ? "new" : "none")}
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
