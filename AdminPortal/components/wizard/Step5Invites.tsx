"use client";

import { useState, useMemo, useEffect, type Dispatch, type SetStateAction } from "react";
import {
  Check,
  Mail,
  MessageSquare,
  AlertTriangle,
  Users,
  Search,
  ChevronDown,
  UserCog,
  Home,
  Plus,
  X,
  Smartphone,
} from "lucide-react";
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
  communityName: string;
  residents: MockResident[];
  onResidentsChange: (residents: MockResident[]) => void;
  selectedPlanId: string;
  invites: ResidentInvite[];
  onInvitesChange: Dispatch<SetStateAction<ResidentInvite[]>>;
  onNext: () => void;
  onBack: () => void;
}

function hasResidentEmail(r: MockResident) {
  return r.email.trim().length > 0;
}

function hasResidentPhone(r: MockResident) {
  return r.phone.trim().length > 0;
}

function defaultInviteMethod(r: MockResident): InviteMethod {
  if (hasResidentEmail(r)) return "email";
  if (hasResidentPhone(r)) return "sms";
  return "email";
}

function effectiveInviteMethod(invite: ResidentInvite | undefined, r: MockResident): InviteMethod {
  const m = invite?.method ?? defaultInviteMethod(r);
  if (m === "email" && !hasResidentEmail(r) && hasResidentPhone(r)) return "sms";
  if (m === "sms" && !hasResidentPhone(r) && hasResidentEmail(r)) return "email";
  return m;
}

export function Step5Invites({
  communityName,
  residents,
  onResidentsChange,
  selectedPlanId,
  invites,
  onInvitesChange,
  onNext,
  onBack,
}: Step5Props) {
  const [search, setSearch] = useState("");
  const [addAddress, setAddAddress] = useState("");
  const [addFirst, setAddFirst] = useState("");
  const [addLast, setAddLast] = useState("");
  const [addEmail, setAddEmail] = useState("");
  const [addPhone, setAddPhone] = useState("");
  const [addRole, setAddRole] = useState<ResidentRole>("Owner");
  const [addError, setAddError] = useState<string | null>(null);
  const [addFormOpen, setAddFormOpen] = useState(false);

  const plan = PLANS.find((p) => p.id === selectedPlanId);
  const planLimit = plan?.userMax ?? null;

  const inviteMap = useMemo(
    () => new Map(invites.map((i) => [i.residentId, i])),
    [invites]
  );

  useEffect(() => {
    const idSet = new Set(residents.map((r) => r.id));
    onInvitesChange((prev) => {
      const next = prev.filter((i) => idSet.has(i.residentId));
      return next.length === prev.length ? prev : next;
    });
  }, [residents, onInvitesChange]);

  const selectedIds = useMemo(() => new Set(invites.map((i) => i.residentId)), [invites]);
  const selectedCount = selectedIds.size;
  const overLimit = planLimit !== null && selectedCount > planLimit;

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    if (!q) return residents;
    return residents.filter(
      (r) =>
        `${r.firstName} ${r.lastName}`.toLowerCase().includes(q) ||
        (r.email && r.email.toLowerCase().includes(q)) ||
        (r.phone && r.phone.toLowerCase().includes(q)) ||
        r.address.toLowerCase().includes(q) ||
        r.role.toLowerCase().includes(q)
    );
  }, [residents, search]);

  const allFilteredSelected = filtered.length > 0 && filtered.every((r) => selectedIds.has(r.id));

  const inviteMessagePreview = useMemo(() => {
    if (invites.length === 0) return null;
    const inv = invites[0];
    const res = residents.find((r) => r.id === inv.residentId);
    if (!res) return null;
    const method = effectiveInviteMethod(inv, res);
    return { method, resident: res };
  }, [invites, residents]);

  const displayCommunity = communityName.trim() || "Your community";

  function toggleResident(r: MockResident) {
    if (selectedIds.has(r.id)) {
      onInvitesChange(invites.filter((i) => i.residentId !== r.id));
    } else {
      onInvitesChange([
        ...invites,
        { residentId: r.id, method: defaultInviteMethod(r), role: r.role as ResidentRole },
      ]);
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
        .map((r) => ({
          residentId: r.id,
          method: defaultInviteMethod(r),
          role: r.role as ResidentRole,
        }));
      onInvitesChange([...invites, ...toAdd]);
    }
  }

  function selectAllResidents() {
    const all = residents.map((r) => ({
      residentId: r.id,
      method: effectiveInviteMethod(inviteMap.get(r.id), r),
      role: (invites.find((i) => i.residentId === r.id)?.role ?? r.role) as ResidentRole,
    }));
    onInvitesChange(all);
  }

  function deselectAll() {
    onInvitesChange([]);
  }

  function addManualResident() {
    setAddError(null);
    const addr = addAddress.trim();
    const fn = addFirst.trim();
    const ln = addLast.trim();
    const em = addEmail.trim();
    const ph = addPhone.trim();
    if (!addr || !fn || !ln) {
      setAddError("Address, first name, and last name are required.");
      return;
    }
    if (!em && !ph) {
      setAddError("Add an email or phone number so we can send the invite.");
      return;
    }
    const newR: MockResident = {
      id: `invite-${Date.now()}`,
      firstName: fn,
      lastName: ln,
      email: em,
      unit: "",
      address: addr,
      role: addRole,
      selected: false,
      status: "Active",
      moveIn: "",
      phone: ph,
      balance: "$0.00",
    };
    onResidentsChange([...residents, newR]);
    setAddAddress("");
    setAddFirst("");
    setAddLast("");
    setAddEmail("");
    setAddPhone("");
    setAddRole("Owner");
    setAddFormOpen(false);
  }

  const rowGrid =
    "grid grid-cols-[auto_minmax(0,1fr)_minmax(0,9rem)_8.5rem_7.5rem] items-center gap-3 px-4 py-2.5";

  function skipInvitesForNow() {
    onInvitesChange([]);
    onNext();
  }

  return (
    <div className="animate-fade-up space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-text-primary">Invite Users or skip for now</h2>
      </div>

      <div className="rounded-2xl border border-border-primary bg-white p-4 shadow-card sm:p-5">
        <ul className="space-y-2.5 text-sm text-text-secondary">
          <li className="flex gap-2.5">
            <UserCog size={16} className="mt-0.5 shrink-0 text-cypress" aria-hidden />
            <span>
              <span className="font-semibold text-text-primary">Invite co-admins or board only</span> — select a
              few residences for now
            </span>
          </li>
          <li className="flex gap-2.5">
            <Home size={16} className="mt-0.5 shrink-0 text-cypress" aria-hidden />
            <span>
              <span className="font-semibold text-text-primary">Invite everyone</span> — users can get started with
              creating an account while you finish onboarding
            </span>
          </li>
          <li className="flex gap-2.5">
            <Users size={16} className="mt-0.5 shrink-0 text-text-secondary" aria-hidden />
            <span>
              <span className="font-semibold text-text-primary">Skip for now</span> — finish onboarding first, then
              invite users when you are ready
            </span>
          </li>
        </ul>
      </div>

      <div
        className={`rounded-xl border px-4 py-3 flex items-center gap-3 ${
          overLimit ? "border-bonfire/30 bg-bonfire/5" : "border-cypress/25 bg-cypress/5"
        }`}
      >
        <div
          className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${
            overLimit ? "bg-bonfire/15" : "bg-cypress/15"
          }`}
        >
          <Users size={13} className={overLimit ? "text-bonfire" : "text-cypress"} />
        </div>
        <div className="flex-1 min-w-0">
          {planLimit !== null ? (
            <>
              <p className={`text-sm font-semibold ${overLimit ? "text-bonfire" : "text-text-primary"}`}>
                {selectedCount} of {planLimit} invite slots selected
                {overLimit && ` — ${selectedCount - planLimit} over limit`}
              </p>
              <div className="mt-1.5 h-1.5 w-full rounded-full bg-white/60 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${overLimit ? "bg-bonfire" : "bg-cypress"}`}
                  style={{ width: `${Math.min((selectedCount / planLimit) * 100, 100)}%` }}
                />
              </div>
            </>
          ) : (
            <p className="text-sm font-semibold text-text-primary">{selectedCount} selected · Unlimited plan</p>
          )}
          <p className="text-xs text-text-secondary mt-0.5">
            {plan?.name} · {plan?.users}
            {overLimit && (
              <span className="ml-2 text-bonfire font-medium">
                Deselect {selectedCount - planLimit!} or upgrade your plan.
              </span>
            )}
          </p>
        </div>
      </div>

      {overLimit && (
        <div className="rounded-xl border border-bonfire/30 bg-bonfire/5 px-4 py-3 flex items-start gap-2.5">
          <AlertTriangle size={15} className="text-bonfire mt-0.5 flex-shrink-0" />
          <p className="text-sm text-text-secondary">
            Too many selected for your plan.{" "}
            <button type="button" onClick={onBack} className="text-cypress font-semibold hover:underline">
              Go back to change plan
            </button>
            .
          </p>
        </div>
      )}

      <div className="rounded-2xl border border-border-primary bg-white p-4 shadow-card sm:p-5">
        {!addFormOpen ? (
          <button
            type="button"
            onClick={() => {
              setAddError(null);
              setAddFormOpen(true);
            }}
            className="btn-secondary flex w-full items-center justify-center gap-2 py-3 text-sm font-semibold"
          >
            <Plus size={16} aria-hidden />
            Add residence
          </button>
        ) : (
          <>
            <div className="mb-3 flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2">
                <Plus size={16} className="shrink-0 text-cypress" aria-hidden />
                <h3 className="text-sm font-bold text-text-primary">Add a residence</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAddFormOpen(false);
                  setAddError(null);
                }}
                className="flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-text-secondary hover:bg-gray-lightest hover:text-text-primary"
                aria-label="Close add residence form"
              >
                <X size={14} aria-hidden />
                Close
              </button>
            </div>
            <p className="text-xs text-text-secondary mb-3">
              Manually add a household to invite. Include an email or phone for the primary contact.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="text-xs font-semibold text-text-secondary">Address / unit label</span>
                <input
                  className="input mt-1 w-full py-2 text-sm"
                  value={addAddress}
                  onChange={(e) => setAddAddress(e.target.value)}
                  placeholder="e.g. 1024 Millstone Creek Rd"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-text-secondary">First name</span>
                <input
                  className="input mt-1 w-full py-2 text-sm"
                  value={addFirst}
                  onChange={(e) => setAddFirst(e.target.value)}
                  placeholder="Jordan"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-text-secondary">Last name</span>
                <input
                  className="input mt-1 w-full py-2 text-sm"
                  value={addLast}
                  onChange={(e) => setAddLast(e.target.value)}
                  placeholder="Lee"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-text-secondary">Email</span>
                <input
                  className="input mt-1 w-full py-2 text-sm"
                  type="email"
                  value={addEmail}
                  onChange={(e) => setAddEmail(e.target.value)}
                  placeholder="name@email.com"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-text-secondary">Mobile (optional)</span>
                <input
                  className="input mt-1 w-full py-2 text-sm"
                  value={addPhone}
                  onChange={(e) => setAddPhone(e.target.value)}
                  placeholder="(555) 555-0100"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-xs font-semibold text-text-secondary">Role</span>
                <select
                  className="input mt-1 w-full cursor-pointer py-2 text-sm"
                  value={addRole}
                  onChange={(e) => setAddRole(e.target.value as ResidentRole)}
                >
                  {ROLE_OPTIONS.map((ro) => (
                    <option key={ro} value={ro}>
                      {ro}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            {addError && <p className="mt-2 text-xs font-medium text-bonfire">{addError}</p>}
            <button type="button" onClick={addManualResident} className="btn-secondary mt-3 gap-1.5 text-sm">
              <Plus size={14} aria-hidden />
              Add residence to the list
            </button>
          </>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
          <input
            className="input w-full pl-9 py-2 text-sm"
            placeholder="Search…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={selectAllResidents}
            disabled={residents.length === 0}
            className="text-xs font-semibold text-cypress hover:underline whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-40"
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
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border-primary">
        <div className="min-w-[36rem]">
          <div
            className={`${rowGrid} bg-bg-base border-b border-border-primary text-xs font-bold text-text-secondary uppercase tracking-wide`}
          >
            <button
              type="button"
              onClick={toggleAll}
              disabled={filtered.length === 0}
              className={`w-4 h-4 rounded border-2 flex items-center justify-center justify-self-start transition-colors ${
                allFilteredSelected && filtered.length > 0
                  ? "bg-cypress border-cypress"
                  : "border-gray-light hover:border-cypress disabled:cursor-not-allowed disabled:opacity-40"
              }`}
              aria-label="Toggle all"
            >
              {allFilteredSelected && filtered.length > 0 && <Check size={9} className="text-white" />}
            </button>
            <span>Address</span>
            <span>Primary contact</span>
            <span>Role</span>
            <span className="text-center">Invite</span>
          </div>

          <div className="divide-y divide-border-primary">
            {filtered.length === 0 ? (
              <div className="py-10 px-4 text-center text-sm text-text-secondary">
                {residents.length === 0
                  ? "No residences yet. Add one above, or continue without sending invites."
                  : "No matches."}
              </div>
            ) : (
              filtered.map((r) => {
                const checked = selectedIds.has(r.id);
                const invite = inviteMap.get(r.id);
                const method = effectiveInviteMethod(invite, r);
                const role = invite?.role ?? (r.role as ResidentRole);
                const he = hasResidentEmail(r);
                const hp = hasResidentPhone(r);

                return (
                  <div
                    key={r.id}
                    className={`${rowGrid} cursor-pointer transition-colors ${
                      checked ? "bg-cypress/[0.03]" : "hover:bg-gray-lightest/60"
                    }`}
                    onClick={() => toggleResident(r)}
                  >
                    <div
                      className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                        checked ? "bg-cypress border-cypress" : "border-gray-light"
                      }`}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleResident(r);
                      }}
                    >
                      {checked && <Check size={9} className="text-white" />}
                    </div>

                    <div className="min-w-0">
                      <p className="text-base font-bold leading-snug text-text-primary">{r.address}</p>
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-text-primary truncate">
                        {r.firstName} {r.lastName}
                      </p>
                    </div>

                    <div className="min-w-0" onClick={(e) => e.stopPropagation()}>
                      <div className="relative w-full">
                        <select
                          disabled={!checked}
                          value={role}
                          onChange={(e) => setRole(r.id, e.target.value as ResidentRole)}
                          className={`w-full cursor-pointer appearance-none rounded-lg border py-2 pl-2 pr-11 text-xs font-semibold outline-none transition-colors ${
                            checked
                              ? "border-border-primary bg-white text-text-primary"
                              : "cursor-default border-border-primary bg-gray-lightest text-text-secondary opacity-50"
                          }`}
                        >
                          {ROLE_OPTIONS.map((ro) => (
                            <option key={ro} value={ro}>
                              {ro}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          size={14}
                          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-text-secondary"
                          aria-hidden
                        />
                      </div>
                    </div>

                    <div className="w-full min-w-0 justify-self-stretch" onClick={(e) => e.stopPropagation()}>
                      <div className="flex overflow-hidden rounded-lg border border-border-primary text-xs font-semibold">
                        <button
                          type="button"
                          disabled={!checked || !he}
                          title={!he ? "No email on file" : undefined}
                          onClick={() => checked && he && setMethod(r.id, "email")}
                          className={`flex flex-1 items-center justify-center gap-1 py-2 transition-colors ${
                            checked && method === "email" && he
                              ? "bg-cypress text-white"
                              : "text-text-secondary hover:bg-gray-lightest disabled:cursor-not-allowed disabled:opacity-40"
                          }`}
                        >
                          <Mail size={11} />
                          Email
                        </button>
                        <button
                          type="button"
                          disabled={!checked || !hp}
                          title={!hp ? "No mobile on file" : undefined}
                          onClick={() => checked && hp && setMethod(r.id, "sms")}
                          className={`flex flex-1 items-center justify-center gap-1 py-2 transition-colors ${
                            checked && method === "sms" && hp
                              ? "bg-cypress text-white"
                              : "text-text-secondary hover:bg-gray-lightest disabled:cursor-not-allowed disabled:opacity-40"
                          }`}
                        >
                          <MessageSquare size={11} />
                          SMS
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {selectedCount > 0 && inviteMessagePreview && (
        <div
          className="rounded-xl border border-border-primary bg-bg-base px-4 py-3"
          aria-label="Invite message preview"
        >
          <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-text-primary">
            {inviteMessagePreview.method === "sms" ? (
              <Smartphone size={13} className="text-text-secondary shrink-0" aria-hidden />
            ) : (
              <Mail size={13} className="text-text-secondary shrink-0" aria-hidden />
            )}
            {inviteMessagePreview.method === "sms" ? "Example text" : "Example email"}
          </p>
          {inviteMessagePreview.method === "sms" ? (
            <p className="text-sm leading-relaxed text-text-secondary">
              Hi {inviteMessagePreview.resident.firstName} — you&apos;re invited to{" "}
              <span className="font-medium text-text-primary">{displayCommunity}</span> on Bonfire. Link{" "}
              <span className="font-mono text-xs text-cypress">bonfire.app/join/a1b2c3d4</span> · code{" "}
              <span className="font-mono text-xs font-semibold text-text-primary">847291</span>
            </p>
          ) : (
            <p className="text-sm leading-relaxed text-text-secondary">
              <span className="text-text-primary">Subject:</span> You&apos;re invited to {displayCommunity} on Bonfire.
              <br />
              <span className="text-text-primary">Body:</span> Hi {inviteMessagePreview.resident.firstName} — use the
              link and 6-digit code in this email to join Bonfire.
            </p>
          )}
        </div>
      )}

      <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
        <button type="button" onClick={onBack} className="btn-secondary self-start">
          Back
        </button>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end sm:gap-3">
          {selectedCount > 0 && (
            <button
              type="button"
              onClick={skipInvitesForNow}
              className="btn-ghost order-2 px-4 py-2.5 text-sm font-semibold text-text-secondary hover:text-text-primary sm:order-1"
            >
              Skip invites for now
            </button>
          )}
          <button
            type="button"
            onClick={onNext}
            disabled={overLimit}
            className="btn-primary order-1 px-8 py-3 text-base sm:order-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {selectedCount === 0
              ? "Continue without invites"
              : `Continue with ${selectedCount} invite${selectedCount === 1 ? "" : "s"}`}
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="inline ml-1" aria-hidden>
              <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
