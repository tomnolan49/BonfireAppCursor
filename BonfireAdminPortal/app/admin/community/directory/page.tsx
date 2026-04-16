"use client";

import { useState, useMemo, useCallback } from "react";
import { Topbar } from "@/components/dashboard/Topbar";
import { StatCard } from "@/components/dashboard/StatCard";
import { BonfireIcon } from "@/components/ui/BonfireIcon";
import { BonfireToggle } from "@/components/ui/BonfireToggle";
import { MOCK_COMMUNITY_RESIDENCES } from "@/lib/mock-data";
import {
  Search, List, Map, MapPin, Info, Eye, EyeOff, Smartphone, Building2, Home,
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

export default function DirectoryAdminPage() {
  const [listViewEnabled, setListViewEnabled] = useState(true);
  const [mapViewEnabled, setMapViewEnabled] = useState(true);
  const [hiddenIds, setHiddenIds] = useState<Set<string>>(initialHiddenIds);
  const [search, setSearch] = useState("");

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
    return MOCK_COMMUNITY_RESIDENCES.filter(
      (h) =>
        !q ||
        h.address.toLowerCase().includes(q) ||
        h.primaryContactName.toLowerCase().includes(q) ||
        h.unit.toLowerCase().includes(q)
    );
  }, [search]);

  const visibleCount = MOCK_COMMUNITY_RESIDENCES.length - hiddenIds.size;
  const hiddenCount = hiddenIds.size;

  return (
    <div>
      <Topbar title="Directory" />

      <main className="p-6 space-y-5 max-w-6xl">
        <p className="text-sm text-text-secondary max-w-2xl">
          Control how the resident app directory looks. List and map can be used together, or you can turn off the map
          for communities that prefer addresses in a list only. You can hide individual residences from the public
          directory while keeping them active in Bonfire (dues, messages, and other features are unchanged).
        </p>

        {/* Resident app: list & map */}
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

          <div className="px-5 py-5 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-xl border border-border-primary bg-gray-lightest/40 px-4 py-3.5">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-white border border-border-primary flex items-center justify-center flex-shrink-0">
                  <List size={18} className="text-text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-text-primary">List view</p>
                  <p className="text-xs text-text-secondary mt-0.5 leading-relaxed">
                    Sortable list of residences with primary contact and unit where applicable.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0 sm:pl-4">
                <span className="text-xs font-semibold text-text-secondary">
                  {listViewEnabled ? "On" : "Off"}
                </span>
                <BonfireToggle checked={listViewEnabled} onChange={setList} label="Enable list view in resident app" />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-xl border border-border-primary bg-gray-lightest/40 px-4 py-3.5">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-white border border-border-primary flex items-center justify-center flex-shrink-0">
                  <Map size={18} className="text-text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-text-primary">Map view</p>
                  <p className="text-xs text-text-secondary mt-0.5 leading-relaxed">
                    Optional map of listed residences. Turn off if your community does not want a map (privacy,
                    accuracy of pins, or policy).
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0 sm:pl-4">
                <span className="text-xs font-semibold text-text-secondary">
                  {mapViewEnabled ? "On" : "Off"}
                </span>
                <BonfireToggle checked={mapViewEnabled} onChange={setMap} label="Enable map view in resident app" />
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-cypress/20 bg-cypress/5 px-4 py-3">
              <Info size={16} className="text-cypress flex-shrink-0 mt-0.5" />
              <p className="text-xs text-text-secondary leading-relaxed">
                {!mapViewEnabled && (
                  <span className="font-semibold text-text-primary">Map is off.</span>
                )}
                {!mapViewEnabled
                  ? " Residents only see the directory as a list. Pins and approximate locations are not shown."
                  : !listViewEnabled
                    ? (
                        <>
                          <span className="font-semibold text-text-primary">List is off.</span>
                          {" "}Residents browse the directory on the map only.
                        </>
                      )
                    : (
                        <>
                          <span className="font-semibold text-text-primary">Both views on.</span>
                          {" "}Residents can switch between list and map in the app.
                        </>
                      )}
              </p>
            </div>

            {/* Mini preview */}
            <div>
              <p className="text-xs font-bold text-text-secondary uppercase tracking-wide mb-2">Preview</p>
              <div className="flex flex-wrap gap-3">
                <div
                  className={`rounded-2xl border px-4 py-3 w-[140px] transition-opacity ${
                    listViewEnabled ? "border-border-primary bg-white opacity-100" : "border-border-primary bg-gray-lightest opacity-40"
                  }`}
                >
                  <div className="flex items-center gap-1.5 mb-2">
                    <List size={12} className="text-text-secondary" />
                    <span className="text-[10px] font-bold text-text-secondary uppercase">List</span>
                  </div>
                  <div className="space-y-1.5">
                    <div className="h-2 rounded bg-gray-light w-full" />
                    <div className="h-2 rounded bg-gray-light w-4/5" />
                    <div className="h-2 rounded bg-gray-light w-full" />
                  </div>
                </div>
                <div
                  className={`rounded-2xl border px-4 py-3 w-[140px] transition-opacity ${
                    mapViewEnabled ? "border-border-primary bg-white opacity-100" : "border-border-primary bg-gray-lightest opacity-40"
                  }`}
                >
                  <div className="flex items-center gap-1.5 mb-2">
                    <MapPin size={12} className="text-text-secondary" />
                    <span className="text-[10px] font-bold text-text-secondary uppercase">Map</span>
                  </div>
                  <div className="h-[52px] rounded-xl bg-ocean/10 border border-ocean/20 flex items-center justify-center">
                    <Map size={20} className="text-ocean/60" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard icon={<Home size={16} />} tone="cypress"                      label="Residences in Bonfire" value={MOCK_COMMUNITY_RESIDENCES.length} />
          <StatCard icon={<Eye size={16} />}  tone="emerald"                      label="Shown in directory"    value={visibleCount} />
          <StatCard icon={<EyeOff size={16} />} tone={hiddenCount ? "bonfire" : "neutral"} label="Hidden from directory" value={hiddenCount} />
          <StatCard icon={<Map size={16} />}  tone={mapViewEnabled ? "ocean" : "neutral"} label="Map view"              value={mapViewEnabled ? "On" : "Off"} />
        </div>

        {/* Per-residence visibility */}
        <section className="card overflow-hidden">
          <div className="px-5 py-4 border-b border-border-primary bg-bg-base flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex items-center gap-2.5 flex-1 min-w-0">
              <BonfireIcon id="directory" size={18} className="text-cypress flex-shrink-0" />
              <div>
                <h2 className="text-sm font-bold text-text-primary">Directory visibility by residence</h2>
                <p className="text-xs text-text-secondary mt-0.5">
                  Hidden homes stay in Bonfire but do not appear in the resident directory list or map.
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
                    <tr key={h.id} className={hidden ? "bg-bonfire/[0.03]" : undefined}>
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
                        <div className="flex items-center gap-2">
                          {hidden ? (
                            <span className="flex items-center gap-1 text-[10px] font-bold text-bonfire bg-bonfire/8 border border-bonfire/20 rounded-lg px-2 py-0.5">
                              <EyeOff size={10} /> Hidden
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-[10px] font-bold text-cypress bg-cypress/8 border border-cypress/20 rounded-lg px-2 py-0.5">
                              <Eye size={10} /> Listed
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <span className="text-xs font-semibold text-text-secondary hidden sm:inline">
                            {hidden ? "Show" : "Hide"}
                          </span>
                          <BonfireToggle
                            checked={!hidden}
                            onChange={(shown) => {
                              if (shown) setHiddenIds((prev) => {
                                const next = new Set(prev);
                                next.delete(h.id);
                                return next;
                              });
                              else setHiddenIds((prev) => new Set(prev).add(h.id));
                            }}
                            label={`${hidden ? "Show" : "Hide"} ${h.address} in directory`}
                          />
                        </div>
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
    </div>
  );
}
