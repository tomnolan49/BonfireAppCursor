"use client";

import { useState, useMemo } from "react";
import { Check, Mail, MessageSquare, AlertTriangle, Users, Search } from "lucide-react";
import { PLANS, type MockResident } from "@/lib/mock-data";

export type InviteMethod = "email" | "sms";
export type ResidentRole = "Owner" | "Renter" | "Board Member" | "Tenant" | "Property Manager";
const ROLE_OPTIONS: ResidentRole[] = ["Owner", "Renter", "Board Member", "Tenant", "Property Manager"];

export interface ResidentInvite {
  residentId: string;
  method: InviteMethod;
  role: ResidentRole;
}

interface Step5Props {
  residents: MockResident[];
  selectedPlanId: string;
  invites: ResidentInvite[];
  onInvitesChange: (invites: ResidentInvite[]) => void;
  onNext: () => void;
  onBack: () => void;
}

function initials(r: MockResident) {
  return `${r.firstName[0]}${r.lastName[0]}`;
}

const AVATAR_COLORS = [
  "bg-cypress/20 text-cypress",
  "bg-ocean/20 text-ocean",
  "bg-bonfire/15 text-bonfire",
  "bg-indigo-stroke/15 text-indigo-stroke",
  "bg-amber-100 text-amber-700",
];

export function Step5Invites({
  residents,
  selectedPlanId,
  invites,
  onInvitesChange,
  onNext,
  onBack,
}: Step5Props) {
  const [search, setSearch] = useState("");
  const plan = PLANS.find((p) => p.id === selectedPlanId);
  const planLimit = plan?.userMax ?? null;

  // Map residentId → invite for fast lookup
  const inviteMap = useMemo(
    () => new Map(invites.map((i) => [i.residentId, i])),
    [invites]
  );

  const selectedIds = useMemo(() => new Set(invites.map((i) => i.residentId)), [invites]);
  const selectedCount = selectedIds.size;
  const overLimit = planLimit !== null && selectedCount > planLimit;

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    if (!q) return residents;
    return residents.filter(
      (r) =>
        `${r.firstName} ${r.lastName}`.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.unit.includes(q) ||
        r.role.toLowerCase().includes(q)
    );
  }, [residents, search]);

  const allFilteredSelected = filtered.every((r) => selectedIds.has(r.id));

  function toggleResident(r: MockResident) {
    if (selectedIds.has(r.id)) {
      onInvitesChange(invites.filter((i) => i.residentId !== r.id));
    } else {
      const method: InviteMethod = r.email ? "email" : "sms";
      onInvitesChange([...invites, { residentId: r.id, method, role: r.role as ResidentRole }]);
    }
  }

  function setMethod(residentId: string, method: InviteMethod) {
    onInvitesChange(
      invites.map((i) => (i.residentId === residentId ? { ...i, method } : i))
    );
  }

  function setRole(residentId: string, role: ResidentRole) {
    onInvitesChange(
      invites.map((i) => (i.residentId === residentId ? { ...i, role } : i))
    );
  }

  function toggleAll() {
    if (allFilteredSelected) {
      const filteredIds = new Set(filtered.map((r) => r.id));
      onInvitesChange(invites.filter((i) => !filteredIds.has(i.residentId)));
    } else {
      const toAdd = filtered
        .filter((r) => !selectedIds.has(r.id))
        .map((r) => ({ residentId: r.id, method: (r.email ? "email" : "sms") as InviteMethod, role: r.role as ResidentRole }));
      onInvitesChange([...invites, ...toAdd]);
    }
  }

  function selectAllResidents() {
    const all = residents.map((r) => ({
      residentId: r.id,
      method: (inviteMap.get(r.id) ?? (r.email ? "email" : "sms")) as InviteMethod,
      role: (invites.find((i) => i.residentId === r.id)?.role ?? r.role) as ResidentRole,
    }));
    onInvitesChange(all);
  }

  function deselectAll() {
    onInvitesChange([]);
  }

  return (
    <div className="animate-fade-up space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-text-primary">Invite your residents</h2>
        <p className="mt-1.5 text-text-secondary">
          Select who to invite. Each person will receive a link and a{" "}
          <span className="font-semibold text-text-primary">6-digit code</span> to join your community.
        </p>
      </div>

      {/* Plan limit / count bar */}
      <div className={`rounded-xl border px-4 py-3 flex items-center gap-3 ${
        overLimit
          ? "border-bonfire/30 bg-bonfire/5"
          : "border-cypress/25 bg-cypress/5"
      }`}>
        <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${
          overLimit ? "bg-bonfire/15" : "bg-cypress/15"
        }`}>
          <Users size={13} className={overLimit ? "text-bonfire" : "text-cypress"} />
        </div>
        <div className="flex-1 min-w-0">
          {planLimit !== null ? (
            <>
              <p className={`text-sm font-semibold ${overLimit ? "text-bonfire" : "text-text-primary"}`}>
                {selectedCount} of {planLimit} invite slots selected
                {overLimit && ` — ${selectedCount - planLimit} over your plan limit`}
              </p>
              <div className="mt-1.5 h-1.5 w-full rounded-full bg-white/60 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${overLimit ? "bg-bonfire" : "bg-cypress"}`}
                  style={{ width: `${Math.min((selectedCount / planLimit) * 100, 100)}%` }}
                />
              </div>
            </>
          ) : (
            <p className="text-sm font-semibold text-text-primary">
              {selectedCount} residents selected · Unlimited plan
            </p>
          )}
          <p className="text-xs text-text-secondary mt-0.5">
            {plan?.name} plan · {plan?.users}
            {overLimit && (
              <span className="ml-2 text-bonfire font-medium">
                Upgrade your plan or deselect {selectedCount - planLimit!} resident{selectedCount - planLimit! !== 1 ? "s" : ""}.
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Over-limit warning */}
      {overLimit && (
        <div className="rounded-xl border border-bonfire/30 bg-bonfire/5 px-4 py-3 flex items-start gap-2.5">
          <AlertTriangle size={15} className="text-bonfire mt-0.5 flex-shrink-0" />
          <p className="text-sm text-text-secondary">
            You&apos;ve selected more residents than your plan allows.{" "}
            <span className="font-semibold text-text-primary">
              Deselect {selectedCount - planLimit!} resident{selectedCount - planLimit! !== 1 ? "s" : ""}
            </span>{" "}
            to proceed, or{" "}
            <button type="button" onClick={onBack} className="text-cypress font-semibold hover:underline">
              upgrade your plan
            </button>
            .
          </p>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
          <input
            className="input pl-9 py-2 text-sm"
            placeholder="Search by name, email, or unit…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button
          type="button"
          onClick={selectAllResidents}
          className="text-xs font-semibold text-cypress hover:underline whitespace-nowrap"
        >
          Select all ({residents.length})
        </button>
        <button
          type="button"
          onClick={deselectAll}
          className="text-xs font-semibold text-text-secondary hover:text-text-primary hover:underline whitespace-nowrap"
        >
          Deselect all
        </button>
      </div>

      {/* Resident list */}
      <div className="rounded-2xl border border-border-primary overflow-hidden">
        {/* Table header */}
        <div className="grid grid-cols-[auto_1fr_auto_auto_auto] items-center gap-3 px-4 py-2.5 bg-bg-base border-b border-border-primary text-xs font-bold text-text-secondary uppercase tracking-wide">
          <button
            type="button"
            onClick={toggleAll}
            className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${
              allFilteredSelected && filtered.length > 0
                ? "bg-cypress border-cypress"
                : "border-gray-light hover:border-cypress"
            }`}
            aria-label="Toggle all"
          >
            {allFilteredSelected && filtered.length > 0 && (
              <Check size={9} className="text-white" />
            )}
          </button>
          <span>Resident</span>
          <span className="hidden sm:block w-24 text-left">Address</span>
          <span className="hidden md:block w-36 text-left">Role</span>
          <span className="w-32 text-center">Invite via</span>
        </div>

        {/* Rows */}
        <div className="divide-y divide-border-primary">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-sm text-text-secondary">No residents match your search.</div>
          ) : (
            filtered.map((r, idx) => {
              const checked = selectedIds.has(r.id);
              const invite = inviteMap.get(r.id);
              const method = invite?.method ?? (r.email ? "email" : "sms");
              const role = invite?.role ?? (r.role as ResidentRole);
              const avatarColor = AVATAR_COLORS[idx % AVATAR_COLORS.length];

              return (
                <div
                  key={r.id}
                  className={`grid grid-cols-[auto_1fr_auto_auto_auto] items-center gap-3 px-4 py-3 transition-colors cursor-pointer ${
                    checked ? "bg-cypress/[0.03]" : "hover:bg-gray-lightest/60"
                  }`}
                  onClick={() => toggleResident(r)}
                >
                  {/* Checkbox */}
                  <div
                    className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                      checked ? "bg-cypress border-cypress" : "border-gray-light"
                    }`}
                    onClick={(e) => { e.stopPropagation(); toggleResident(r); }}
                  >
                    {checked && <Check size={9} className="text-white" />}
                  </div>

                  {/* Name + contact */}
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${avatarColor}`}>
                      {initials(r)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-text-primary truncate">
                        {r.firstName} {r.lastName}
                      </p>
                      <p className="text-xs text-text-secondary truncate">
                        {r.email || r.phone}
                      </p>
                    </div>
                  </div>

                  {/* Address */}
                  <span className="hidden sm:block w-24 text-xs text-text-secondary truncate">
                    {r.address}
                  </span>

                  {/* Role dropdown */}
                  <div className="hidden md:block w-36" onClick={(e) => e.stopPropagation()}>
                    <select
                      disabled={!checked}
                      value={role}
                      onChange={(e) => setRole(r.id, e.target.value as ResidentRole)}
                      className={`w-full rounded-lg border text-xs font-semibold px-2 py-1.5 outline-none transition-colors appearance-none cursor-pointer ${
                        checked
                          ? role === "Board Member"
                            ? "border-cypress/30 bg-cypress/5 text-cypress"
                            : role === "Renter" || role === "Tenant"
                            ? "border-ocean/30 bg-ocean/5 text-ocean"
                            : "border-border-primary bg-white text-text-primary"
                          : "border-border-primary bg-gray-lightest text-text-secondary opacity-50 cursor-default"
                      }`}
                    >
                      {ROLE_OPTIONS.map((ro) => (
                        <option key={ro} value={ro}>{ro}</option>
                      ))}
                    </select>
                  </div>

                  {/* Invite method toggle */}
                  <div
                    className="w-32 flex items-center rounded-lg border border-border-primary overflow-hidden text-xs font-semibold"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      disabled={!checked}
                      onClick={() => checked && setMethod(r.id, "email")}
                      className={`flex-1 flex items-center justify-center gap-1 py-1.5 transition-colors ${
                        checked && method === "email"
                          ? "bg-cypress text-white"
                          : "text-text-secondary hover:bg-gray-lightest disabled:opacity-40 disabled:cursor-default"
                      }`}
                    >
                      <Mail size={11} />
                      Email
                    </button>
                    <button
                      type="button"
                      disabled={!checked}
                      onClick={() => checked && setMethod(r.id, "sms")}
                      className={`flex-1 flex items-center justify-center gap-1 py-1.5 transition-colors ${
                        checked && method === "sms"
                          ? "bg-cypress text-white"
                          : "text-text-secondary hover:bg-gray-lightest disabled:opacity-40 disabled:cursor-default"
                      }`}
                    >
                      <MessageSquare size={11} />
                      SMS
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Invite preview note */}
      {selectedCount > 0 && (
        <div className="rounded-xl border border-border-primary bg-bg-base px-4 py-3 space-y-1.5">
          <p className="text-xs font-bold text-text-primary uppercase tracking-wide">What your invites will look like</p>
          <div className="flex items-start gap-2.5 mt-2">
            <Mail size={13} className="text-cypress mt-0.5 flex-shrink-0" />
            <p className="text-xs text-text-secondary leading-relaxed">
              <span className="font-semibold text-text-primary">Email:</span>{" "}
              &ldquo;You&apos;ve been invited to join <span className="font-semibold">{/* community name */}your community</span> on Bonfire. 
              Click the link below and enter your code: <span className="font-mono font-bold text-cypress">● ● ● ● ● ●</span>&rdquo;
            </p>
          </div>
          <div className="flex items-start gap-2.5">
            <MessageSquare size={13} className="text-ocean mt-0.5 flex-shrink-0" />
            <p className="text-xs text-text-secondary leading-relaxed">
              <span className="font-semibold text-text-primary">SMS:</span>{" "}
              &ldquo;You&apos;ve been invited to Bonfire. Join here: bonfire.app/join — Your code: <span className="font-mono font-bold text-cypress">● ● ● ● ● ●</span>&rdquo;
            </p>
          </div>
          <p className="text-[10px] text-text-secondary mt-1 pt-1 border-t border-border-primary">
            Each resident receives a unique, one-time 6-digit code generated when the community is created.
          </p>
        </div>
      )}

      <div className="flex justify-between pt-2">
        <button type="button" onClick={onBack} className="btn-secondary">
          Back
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={overLimit}
          className="btn-primary px-8 py-3 text-base disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Review &amp; Launch
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}
