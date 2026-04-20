"use client";

import { useState, useMemo, useCallback } from "react";
import { Topbar } from "@/components/dashboard/Topbar";
import { StatCard } from "@/components/dashboard/StatCard";
import { BonfireIcon } from "@/components/ui/BonfireIcon";
import { BonfireToggle } from "@/components/ui/BonfireToggle";
import {
  MOCK_COMMUNITY_RESIDENCES,
  type MockCommunityResidence,
} from "@/lib/mock-data";
import {
  Search, List, Map, Info, Eye, EyeOff, Smartphone, Building2, Home,
  X, ChevronRight, Users,
} from "lucide-react";

/** Demo: treat a couple of homes as opted out of the public directory (VIP / privacy). */
function initialHiddenIds(): Set<string> {
  const ids = MOCK_COMMUNITY_RESIDENCES.filter(
    (h) =>
      h.address === "1933 Crestwood Farm Dr" ||
      h.address === "1312 Bonfire Trail"
  ).map((h) => h.id);
  return new Set(ids);
}

type HomeType = "single_family" | "townhome" | "condo" | "other";

interface ResidenceExtras {
  homeType?: HomeType;
  notes?: string;
}

const HOME_TYPE_OPTIONS: { id: HomeType; label: string }[] = [
  { id: "single_family", label: "Single-family" },
  { id: "townhome",      label: "Townhome"      },
  { id: "condo",         label: "Condo"         },
  { id: "other",         label: "Other"         },
];

export default function DirectoryAdminPage() {
  const [listViewEnabled, setListViewEnabled] = useState(true);
  const [mapViewEnabled, setMapViewEnabled] = useState(true);

  const [residences, setResidences] = useState<MockCommunityResidence[]>(MOCK_COMMUNITY_RESIDENCES);
  const [extrasMap, setExtrasMap]   = useState<Record<string, ResidenceExtras>>({});
  const [hiddenIds, setHiddenIds]   = useState<Set<string>>(initialHiddenIds);
  const [search, setSearch]         = useState("");
  const [editingId, setEditingId]   = useState<string | null>(null);

  const setList = useCallback(
    (on: boolean) => {
      if (!on && !mapViewEnabled) setMapViewEnabled(true);
      setListViewEnabled(on);
    },
    [mapViewEnabled]
  );

  const setMap = useCallback(
    (on: boolean) => {
      if (!on && !listViewEnabled) setListViewEnabled(true);
      setMapViewEnabled(on);
    },
    [listViewEnabled]
  );

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return residences.filter(
      (h) =>
        !q ||
        h.address.toLowerCase().includes(q) ||
        h.primaryContactName.toLowerCase().includes(q) ||
        h.unit.toLowerCase().includes(q)
    );
  }, [search, residences]);

  const visibleCount = residences.length - hiddenIds.size;
  const hiddenCount  = hiddenIds.size;

  const editing = editingId ? residences.find((r) => r.id === editingId) : undefined;

  function handleSaveResidence(id: string, patch: {
    address: string;
    unit: string;
    hidden: boolean;
    homeType?: HomeType;
    notes?: string;
  }) {
    setResidences((prev) =>
      prev.map((r) => (r.id === id ? { ...r, address: patch.address, unit: patch.unit } : r))
    );
    setExtrasMap((prev) => ({
      ...prev,
      [id]: { homeType: patch.homeType, notes: patch.notes },
    }));
    setHiddenIds((prev) => {
      const next = new Set(prev);
      if (patch.hidden) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  return (
    <div>
      <Topbar title="Directory" />

      <main className="p-6 space-y-5 max-w-6xl">
        <p className="text-sm text-text-secondary max-w-2xl">
          Control how the resident app directory looks. List and map can be used together, or you can turn off the map
          for communities that prefer addresses in a list only. You can hide individual residences from the public
          directory while keeping them active in Bonfire (dues, messages, and other features are unchanged).
        </p>

        {/* Resident app views */}
        <section className="card overflow-hidden">
          <div className="px-5 py-4 border-b border-border-primary bg-bg-base flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-cypress/10 flex items-center justify-center flex-shrink-0">
              <Smartphone size={20} className="text-cypress" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-text-primary">Resident app views</h2>
              <p className="text-xs text-text-secondary mt-0.5">
                At least one view must stay on so members can browse the directory.
              </p>
            </div>
          </div>

          <div className="px-5 py-5 space-y-3">
            <ViewToggleRow
              icon={<List size={18} className="text-text-primary" />}
              title="List view"
              description="Sortable list of residences with primary contact and unit."
              enabled={listViewEnabled}
              onChange={setList}
            />
            <ViewToggleRow
              icon={<Map size={18} className="text-text-primary" />}
              title="Map view"
              description="Optional map of listed residences. Turn off for a list-only directory."
              enabled={mapViewEnabled}
              onChange={setMap}
            />
          </div>
        </section>

        {/* Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard icon={<Home size={16} />}   tone="cypress"                                  label="Residences in Bonfire" value={residences.length} />
          <StatCard icon={<Eye size={16} />}    tone="emerald"                                  label="Shown in directory"    value={visibleCount} />
          <StatCard icon={<EyeOff size={16} />} tone={hiddenCount ? "bonfire" : "neutral"}      label="Hidden from directory" value={hiddenCount} />
          <StatCard icon={<Map size={16} />}    tone={mapViewEnabled ? "ocean" : "neutral"}     label="Map view"              value={mapViewEnabled ? "On" : "Off"} />
        </div>

        {/* Residences list */}
        <section className="card overflow-hidden">
          <div className="px-5 py-4 border-b border-border-primary bg-bg-base flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex items-center gap-2.5 flex-1 min-w-0">
              <BonfireIcon id="directory" size={18} className="text-cypress flex-shrink-0" />
              <div>
                <h2 className="text-sm font-bold text-text-primary">Residences</h2>
                <p className="text-xs text-text-secondary mt-0.5">
                  Click a residence to edit its details or change whether it shows in the resident directory.
                </p>
              </div>
            </div>
            <div className="relative w-full sm:max-w-xs">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
              <input
                className="input pl-9 py-2 text-sm w-full"
                placeholder="Search address or primary contact…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border-primary bg-bg-base">
                  {["Residence", "Primary contact", "In directory", ""].map((h) => (
                    <th
                      key={h}
                      className="px-4 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border-primary">
                {rows.map((h) => {
                  const hidden = hiddenIds.has(h.id);
                  return (
                    <tr
                      key={h.id}
                      onClick={() => setEditingId(h.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setEditingId(h.id);
                        }
                      }}
                      tabIndex={0}
                      role="button"
                      aria-label={`Edit ${h.address}`}
                      className={`cursor-pointer group transition-colors outline-none focus-visible:bg-cypress/5 hover:bg-gray-lightest/60 ${
                        hidden ? "bg-bonfire/[0.03]" : ""
                      }`}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-xl bg-cypress/10 flex items-center justify-center flex-shrink-0">
                            <Building2 size={15} className="text-cypress" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-text-primary truncate">{h.address}</p>
                            <p className="text-xs text-text-secondary">Unit {h.unit}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-text-secondary">{h.primaryContactName}</td>
                      <td className="px-4 py-3">
                        {hidden ? (
                          <span className="flex w-fit items-center gap-1 text-[10px] font-bold text-bonfire bg-bonfire/8 border border-bonfire/20 rounded-lg px-2 py-0.5">
                            <EyeOff size={10} /> Hidden
                          </span>
                        ) : (
                          <span className="flex w-fit items-center gap-1 text-[10px] font-bold text-cypress bg-cypress/8 border border-cypress/20 rounded-lg px-2 py-0.5">
                            <Eye size={10} /> Listed
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <ChevronRight
                          size={14}
                          className="text-text-secondary ml-auto"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {rows.length === 0 && (
            <div className="py-12 text-center text-sm text-text-secondary">No residences match your search.</div>
          )}
        </section>

        <p className="text-xs text-text-secondary flex items-start gap-2 max-w-2xl">
          <Info size={14} className="flex-shrink-0 mt-0.5 text-text-secondary" />
          Changes here are saved in this demo session only. In production, directory settings and visibility flags would
          sync to the resident app and respect your community&apos;s privacy and disclosure policies.
        </p>
      </main>

      {editing && (
        <ResidenceEditPanel
          residence={editing}
          extras={extrasMap[editing.id]}
          hidden={hiddenIds.has(editing.id)}
          onClose={() => setEditingId(null)}
          onSave={(patch) => {
            handleSaveResidence(editing.id, patch);
            setEditingId(null);
          }}
        />
      )}
    </div>
  );
}

// ─── View toggle row ──────────────────────────────────────────────────────────

function ViewToggleRow({
  icon, title, description, enabled, onChange,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  enabled: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-xl border border-border-primary bg-gray-lightest/40 px-4 py-3.5">
      <div className="flex items-start gap-3 min-w-0">
        <div className="w-9 h-9 rounded-xl bg-white border border-border-primary flex items-center justify-center flex-shrink-0">
          {icon}
        </div>
        <div>
          <p className="text-sm font-semibold text-text-primary">{title}</p>
          <p className="text-xs text-text-secondary mt-0.5 leading-relaxed">{description}</p>
        </div>
      </div>
      <div className="flex items-center gap-3 flex-shrink-0 sm:pl-4">
        <span className="text-xs font-semibold text-text-secondary">{enabled ? "On" : "Off"}</span>
        <BonfireToggle checked={enabled} onChange={onChange} label={`Enable ${title.toLowerCase()} in resident app`} />
      </div>
    </div>
  );
}

// ─── Residence Edit Panel ─────────────────────────────────────────────────────

function ResidenceEditPanel({
  residence, extras, hidden, onClose, onSave,
}: {
  residence: MockCommunityResidence;
  extras?: ResidenceExtras;
  hidden: boolean;
  onClose: () => void;
  onSave: (patch: {
    address: string;
    unit: string;
    hidden: boolean;
    homeType?: HomeType;
    notes?: string;
  }) => void;
}) {
  const [address, setAddress]     = useState(residence.address);
  const [unit, setUnit]           = useState(residence.unit);
  const [homeType, setHomeType]   = useState<HomeType | undefined>(extras?.homeType);
  const [notes, setNotes]         = useState(extras?.notes ?? "");
  const [isHidden, setIsHidden]   = useState(hidden);

  const dirty =
    address !== residence.address ||
    unit !== residence.unit ||
    (homeType ?? undefined) !== (extras?.homeType ?? undefined) ||
    notes.trim() !== (extras?.notes ?? "") ||
    isHidden !== hidden;

  function handleSave() {
    if (!address.trim()) return;
    onSave({
      address: address.trim(),
      unit: unit.trim(),
      hidden: isHidden,
      homeType,
      notes: notes.trim() || undefined,
    });
  }

  const memberCount = residence.memberIds.length;

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]" onClick={onClose} />
      <div className="fixed right-0 top-0 z-50 h-full w-full max-w-md bg-white shadow-modal flex flex-col animate-slide-in" role="dialog" aria-modal="true">

        {/* Header */}
        <div className="flex items-start justify-between px-5 py-4 border-b border-border-primary flex-shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-cypress/10 flex items-center justify-center flex-shrink-0">
              <Building2 size={17} className="text-cypress" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-text-primary truncate">Edit residence</p>
              <p className="text-xs text-text-secondary truncate">{residence.address}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-lg hover:bg-gray-lightest flex items-center justify-center text-text-secondary flex-shrink-0 ml-3"
          >
            <X size={15} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">

          {/* Address */}
          <div>
            <label className="label">Address <span className="text-bonfire">*</span></label>
            <input
              className="input"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. 1622 Millbrook Way"
            />
          </div>

          {/* Unit */}
          <div>
            <label className="label">
              Unit <span className="text-text-secondary font-normal">(optional)</span>
            </label>
            <input
              className="input"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="e.g. A, 101, or leave blank"
            />
          </div>

          {/* Home type */}
          <div>
            <label className="label mb-2">Home type</label>
            <div className="grid grid-cols-2 gap-2">
              {HOME_TYPE_OPTIONS.map((opt) => {
                const selected = homeType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setHomeType(opt.id)}
                    className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                      selected
                        ? "border-cypress/40 bg-cypress/5"
                        : "border-border-primary hover:border-cypress/25"
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center ${
                        selected ? "border-cypress" : "border-gray-medium"
                      }`}
                    >
                      {selected && <span className="w-1.5 h-1.5 rounded-full bg-cypress" />}
                    </span>
                    <span
                      className={`text-xs font-semibold ${
                        selected ? "text-text-primary" : "text-text-secondary"
                      }`}
                    >
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>
            {homeType && (
              <button
                type="button"
                onClick={() => setHomeType(undefined)}
                className="text-[11px] font-semibold text-text-secondary hover:text-text-primary mt-2"
              >
                Clear selection
              </button>
            )}
          </div>

          {/* Directory visibility */}
          <div className="rounded-xl border border-border-primary bg-bg-base px-4 py-3.5">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  {isHidden
                    ? <EyeOff size={14} className="text-bonfire flex-shrink-0" />
                    : <Eye    size={14} className="text-cypress flex-shrink-0" />}
                  <p className="text-sm font-semibold text-text-primary">Show in directory</p>
                </div>
                <p className="text-xs text-text-secondary mt-1 leading-relaxed">
                  {isHidden
                    ? "This residence is hidden from the resident directory list and map. It stays active in Bonfire for dues, messages, and other features."
                    : "This residence appears in the resident directory list and map (where enabled)."}
                </p>
              </div>
              <BonfireToggle
                checked={!isHidden}
                onChange={(shown) => setIsHidden(!shown)}
                label={`${isHidden ? "Show" : "Hide"} ${residence.address} in directory`}
              />
            </div>
          </div>

          {/* Internal notes */}
          <div>
            <label className="label">
              Internal notes <span className="text-text-secondary font-normal">(optional)</span>
            </label>
            <p className="text-xs text-text-secondary mb-2">
              Admin-only notes about this residence. Not visible to residents.
            </p>
            <textarea
              className="input resize-none text-sm"
              rows={3}
              placeholder="e.g. Corner lot. Owner prefers email over SMS for notices."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          {/* Residents (read-only) */}
          <div className="rounded-xl border border-border-primary bg-gray-lightest/40 p-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <Users size={13} className="text-text-secondary" />
              <p className="text-xs font-bold text-text-secondary uppercase tracking-wide">
                Residents
              </p>
            </div>
            <div className="grid grid-cols-2 gap-y-2">
              <div>
                <p className="text-[10px] text-text-secondary font-semibold uppercase tracking-wide">Primary contact</p>
                <p className="text-xs text-text-primary font-medium mt-0.5">{residence.primaryContactName}</p>
              </div>
              <div>
                <p className="text-[10px] text-text-secondary font-semibold uppercase tracking-wide">Linked members</p>
                <p className="text-xs text-text-primary font-medium mt-0.5">
                  {memberCount} {memberCount === 1 ? "person" : "people"}
                </p>
              </div>
            </div>
            <p className="text-[11px] text-text-secondary leading-relaxed pt-1 border-t border-border-primary">
              Resident accounts are managed from the <span className="font-semibold text-text-primary">Residents</span> page — add,
              remove, or change a resident's role there.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center gap-3 px-5 py-4 border-t border-border-primary flex-shrink-0">
          <button type="button" onClick={onClose} className="btn-secondary flex-1 py-2.5 text-sm">
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!address.trim() || !dirty}
            className="btn-primary flex-1 py-2.5 text-sm disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Save Changes
          </button>
        </div>
      </div>
    </>
  );
}

