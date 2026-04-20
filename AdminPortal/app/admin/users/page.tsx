"use client";

import React, { useState, useRef } from "react";
import { Topbar } from "@/components/dashboard/Topbar";
import { StatCard } from "@/components/dashboard/StatCard";
import { ToastBanner } from "@/components/ui/ToastBanner";
import { BonfireIcon } from "@/components/ui/BonfireIcon";
import { BonfireToggle } from "@/components/ui/BonfireToggle";
import {
  Search, Mail, MoreHorizontal, ChevronDown, CheckCircle2, Clock,
  XCircle, X, Phone, MapPin, Calendar, DollarSign, MessageSquare,
  UserCog, AlertTriangle, Send, ChevronRight, Plus, Home,
  Download, Lock, Pencil, Trash2, Users, Tag, Check,
} from "lucide-react";

// ─── Types ─────────────────────────────────────────────────────────────────────

type PersonRole =
  | "Owner" | "Co-owner" | "Household Member" | "Renter"
  | "Board Member" | "Property Manager" | "Management Company";

type PersonStatus  = "Active" | "Pending" | "Inactive";

interface Residence {
  id: string;
  address: string;
  primaryContactId: string;
  memberIds: string[];
  balance: string;
  status: PersonStatus;
  joinDate: string;
}

interface Person {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  residenceId?: string;
  residenceAddress?: string;
  role: PersonRole;
  status: PersonStatus;
  joinDate: string;
  isPrimary: boolean;
}

interface Group {
  id: string;
  name: string;
  description: string;
  targetType: "residences" | "people";
  memberIds: string[];
  isSystem: boolean;
  color: string;
}

// ─── Mock data ─────────────────────────────────────────────────────────────────

const PEOPLE: Person[] = [
  // res1 – 1024 Millstone Creek Rd
  { id: "p1",  firstName: "Sarah",    lastName: "Mitchell",  email: "smitchell@email.com",   phone: "(704) 555-0182", residenceId: "res1", residenceAddress: "1024 Millstone Creek Rd", role: "Board Member",       status: "Active",  joinDate: "Mar 2019", isPrimary: true  },
  // res2 – 1108 Millstone Creek Rd
  { id: "p2",  firstName: "James",    lastName: "Torres",    email: "jtorres@email.com",     phone: "(704) 555-0247", residenceId: "res2", residenceAddress: "1108 Millstone Creek Rd", role: "Owner",              status: "Active",  joinDate: "Aug 2021", isPrimary: true  },
  { id: "p3",  firstName: "Elena",    lastName: "Torres",    email: "etorres@email.com",     phone: "(704) 555-0248", residenceId: "res2", residenceAddress: "1108 Millstone Creek Rd", role: "Co-owner",           status: "Active",  joinDate: "Aug 2021", isPrimary: false },
  // res3 – 1205 Bonfire Trail
  { id: "p4",  firstName: "Priya",    lastName: "Nair",      email: "pnair@email.com",       phone: "(704) 555-0391", residenceId: "res3", residenceAddress: "1205 Bonfire Trail",      role: "Owner",              status: "Active",  joinDate: "Jan 2022", isPrimary: true  },
  // res4 – 1312 Bonfire Trail
  { id: "p5",  firstName: "Marcus",   lastName: "Johnson",   email: "mjohnson@email.com",    phone: "(704) 555-0428", residenceId: "res4", residenceAddress: "1312 Bonfire Trail",      role: "Board Member",       status: "Active",  joinDate: "Jun 2018", isPrimary: true  },
  { id: "p6",  firstName: "Lisa",     lastName: "Johnson",   email: "ljohnson@email.com",    phone: "(704) 555-0429", residenceId: "res4", residenceAddress: "1312 Bonfire Trail",      role: "Household Member",   status: "Active",  joinDate: "Jun 2018", isPrimary: false },
  { id: "p7",  firstName: "Tyler",    lastName: "Johnson",   email: "tjohnson@email.com",    phone: "(704) 555-0430", residenceId: "res4", residenceAddress: "1312 Bonfire Trail",      role: "Household Member",   status: "Active",  joinDate: "Sep 2022", isPrimary: false },
  // res5 – 2218 Hearthstone Ln
  { id: "p8",  firstName: "David",    lastName: "Kim",       email: "dkim@email.com",        phone: "(704) 555-0511", residenceId: "res5", residenceAddress: "2218 Hearthstone Ln",     role: "Renter",             status: "Pending", joinDate: "Apr 2026", isPrimary: true  },
  // res6 – 1416 Hearthstone Ln
  { id: "p9",  firstName: "Emily",    lastName: "Chen",      email: "echen@email.com",       phone: "(704) 555-0622", residenceId: "res6", residenceAddress: "1416 Hearthstone Ln",     role: "Owner",              status: "Active",  joinDate: "Feb 2023", isPrimary: true  },
  { id: "p10", firstName: "Alex",     lastName: "Rodriguez", email: "arodriguez@email.com",  phone: "(704) 555-0623", residenceId: "res6", residenceAddress: "1416 Hearthstone Ln",     role: "Household Member",   status: "Active",  joinDate: "Feb 2023", isPrimary: false },
  // res7 – 2321 Cotswold Valley Rd
  { id: "p11", firstName: "Thomas",   lastName: "Garcia",    email: "tgarcia@email.com",     phone: "(704) 555-0733", residenceId: "res7", residenceAddress: "2321 Cotswold Valley Rd", role: "Owner",              status: "Active",  joinDate: "Nov 2020", isPrimary: true  },
  // res8 – 1933 Millstream Ct
  { id: "p12", firstName: "Robert",   lastName: "Anderson",  email: "randerson@email.com",   phone: "(704) 555-0841", residenceId: "res8", residenceAddress: "1933 Millstream Ct",      role: "Owner",              status: "Active",  joinDate: "May 2017", isPrimary: true  },
  { id: "p13", firstName: "Patricia", lastName: "Anderson",  email: "panderson@email.com",   phone: "(704) 555-0842", residenceId: "res8", residenceAddress: "1933 Millstream Ct",      role: "Co-owner",           status: "Active",  joinDate: "May 2017", isPrimary: false },
  // Non-residents
  { id: "p14", firstName: "Jennifer", lastName: "Walsh",     email: "jwalsh@mgmt.com",       phone: "(704) 555-0990", role: "Property Manager",     status: "Active",  joinDate: "Jan 2023", isPrimary: false },
  { id: "p15", firstName: "Mark",     lastName: "Stevens",   email: "mstevens@assocmgmt.com",phone: "(704) 555-0991", role: "Management Company",   status: "Active",  joinDate: "Jan 2023", isPrimary: false },
  { id: "p16", firstName: "Diana",    lastName: "Park",      email: "dpark@email.com",       phone: "(704) 555-0992", role: "Board Member",         status: "Active",  joinDate: "Mar 2024", isPrimary: false },
];

const RESIDENCES: Residence[] = [
  { id: "res1", address: "1024 Millstone Creek Rd", primaryContactId: "p1",  memberIds: ["p1"],         balance: "$0.00",   status: "Active",  joinDate: "Mar 2019" },
  { id: "res2", address: "1108 Millstone Creek Rd", primaryContactId: "p2",  memberIds: ["p2", "p3"],   balance: "$0.00",   status: "Active",  joinDate: "Aug 2021" },
  { id: "res3", address: "1205 Bonfire Trail",       primaryContactId: "p4",  memberIds: ["p4"],         balance: "$225.00", status: "Active",  joinDate: "Jan 2022" },
  { id: "res4", address: "1312 Bonfire Trail",       primaryContactId: "p5",  memberIds: ["p5","p6","p7"],balance: "$0.00",   status: "Active",  joinDate: "Jun 2018" },
  { id: "res5", address: "2218 Hearthstone Ln",      primaryContactId: "p8",  memberIds: ["p8"],         balance: "$0.00",   status: "Pending", joinDate: "Apr 2026" },
  { id: "res6", address: "1416 Hearthstone Ln",      primaryContactId: "p9",  memberIds: ["p9","p10"],   balance: "$0.00",   status: "Active",  joinDate: "Feb 2023" },
  { id: "res7", address: "2321 Cotswold Valley Rd",  primaryContactId: "p11", memberIds: ["p11"],        balance: "$75.00",  status: "Active",  joinDate: "Nov 2020" },
  { id: "res8", address: "1933 Millstream Ct",       primaryContactId: "p12", memberIds: ["p12","p13"],  balance: "$0.00",   status: "Active",  joinDate: "May 2017" },
];

const residentIds   = PEOPLE.filter((p) => p.residenceId).map((p) => p.id);
const ownerIds      = PEOPLE.filter((p) => ["Owner", "Co-owner"].includes(p.role) && p.residenceId).map((p) => p.id);
const boardIds      = PEOPLE.filter((p) => p.role === "Board Member").map((p) => p.id);
const renterIds     = PEOPLE.filter((p) => p.role === "Renter").map((p) => p.id);

const INITIAL_GROUPS: Group[] = [
  { id: "sg1", name: "All Residences",   description: "Every registered residence in the community", targetType: "residences", memberIds: RESIDENCES.map((r) => r.id), isSystem: true,  color: "cypress"  },
  { id: "sg2", name: "All Residents",    description: "Everyone with a linked residence",             targetType: "people",     memberIds: residentIds,                 isSystem: true,  color: "ocean"    },
  { id: "sg3", name: "Owners",           description: "Primary owners and co-owners",                 targetType: "people",     memberIds: ownerIds,                    isSystem: true,  color: "indigo"   },
  { id: "sg4", name: "Board Members",    description: "HOA board members (resident and external)",    targetType: "people",     memberIds: boardIds,                    isSystem: true,  color: "amber"    },
  { id: "sg5", name: "Renters",          description: "Residents who rent their home",                targetType: "people",     memberIds: renterIds,                   isSystem: true,  color: "bonfire"  },
  { id: "cg1", name: "Phase 1 Homes",    description: "All residences in Phase 1 of the development", targetType: "residences", memberIds: ["res1","res2","res3","res4"],isSystem: false, color: "cypress"  },
  { id: "cg2", name: "Overdue Balances", description: "Residences with outstanding unpaid balances",  targetType: "residences", memberIds: ["res3","res7"],              isSystem: false, color: "bonfire"  },
];

// ─── Helpers ────────────────────────────────────────────────────────────────────

const AVATAR_COLORS = [
  "bg-cypress/20 text-cypress",
  "bg-ocean/20 text-ocean",
  "bg-bonfire/15 text-bonfire",
  "bg-indigo-stroke/15 text-indigo-stroke",
  "bg-amber-100 text-amber-700",
];

const ROLE_COLORS: Partial<Record<PersonRole, string>> = {
  "Board Member":       "bg-cypress/10 text-cypress",
  "Owner":              "bg-ocean/15 text-ocean",
  "Co-owner":           "bg-ocean/10 text-ocean",
  "Household Member":   "bg-indigo-stroke/8 text-indigo-stroke",
  "Renter":             "bg-amber-50 text-amber-700",
  "Property Manager":   "bg-gray-lightest text-text-secondary",
  "Management Company": "bg-gray-lightest text-text-secondary",
};

const STATUS_CONFIG: Record<PersonStatus, { icon: React.ReactNode; color: string }> = {
  Active:   { icon: <CheckCircle2 size={11} />, color: "text-cypress"     },
  Pending:  { icon: <Clock        size={11} />, color: "text-amber-500"   },
  Inactive: { icon: <XCircle      size={11} />, color: "text-gray-medium" },
};

const GROUP_COLOR_MAP: Record<string, string> = {
  cypress: "bg-cypress/10 text-cypress border-cypress/20",
  ocean:   "bg-ocean/10 text-ocean border-ocean/20",
  indigo:  "bg-indigo-stroke/10 text-indigo-stroke border-indigo-stroke/20",
  amber:   "bg-amber-50 text-amber-700 border-amber-200",
  bonfire: "bg-bonfire/8 text-bonfire border-bonfire/20",
};

const GROUP_DOT: Record<string, string> = {
  cypress: "bg-cypress",
  ocean:   "bg-ocean",
  indigo:  "bg-indigo-stroke",
  amber:   "bg-amber-400",
  bonfire: "bg-bonfire",
};

const MOCK_RESIDENCE_ACTIVITY: Record<string, { icon: string; text: string; time: string }[]> = {
  res3: [
    { icon: "dues",       text: "Outstanding dues balance — $225.00",      time: "Apr 1, 2026" },
    { icon: "messages",   text: "Message sent to board",                   time: "Mar 22, 2026" },
  ],
  res7: [
    { icon: "violations", text: "Parking violation fined — $75.00",        time: "Apr 10, 2026" },
    { icon: "dues",       text: "Outstanding balance — $75.00",            time: "Mar 1, 2026" },
  ],
  res4: [
    { icon: "dues",       text: "HOA dues paid — $225.00",                 time: "Apr 5, 2026" },
    { icon: "events",     text: "RSVP'd to Spring Community Cleanup",      time: "Mar 15, 2026" },
  ],
};

const DEFAULT_ACTIVITY = [
  { icon: "community", text: "Residence registered",          time: "On join date" },
  { icon: "dues",      text: "Dues account opened",           time: "On join date" },
];

function initials(p: Person) { return `${p.firstName[0]}${p.lastName[0]}`; }
function fullName(p: Person) { return `${p.firstName} ${p.lastName}`; }
function personById(id: string) { return PEOPLE.find((p) => p.id === id); }

// ─── Residence Detail Panel ──────────────────────────────────────────────────

function ResidenceDetailPanel({
  residence, onClose,
}: {
  residence: Residence;
  onClose: () => void;
}) {
  const primary    = personById(residence.primaryContactId);
  const members    = residence.memberIds.map((id) => personById(id)).filter(Boolean) as Person[];
  const activity   = MOCK_RESIDENCE_ACTIVITY[residence.id] ?? DEFAULT_ACTIVITY;
  const hasBalance = residence.balance !== "$0.00";
  const statusCfg  = STATUS_CONFIG[residence.status];

  const hasOwner  = members.some((m) => m.role === "Owner" || m.role === "Co-owner");
  const hasRenter = members.some((m) => m.role === "Renter");
  const occupancyLabel =
    members.length === 0          ? "Vacant"
    : hasOwner && hasRenter       ? "Sub-leased"
    : hasRenter                   ? "Tenant-occupied"
    :                               "Owner-occupied";

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]" onClick={onClose} />
      <div className="fixed right-0 top-0 z-50 h-full w-full max-w-md bg-white shadow-modal flex flex-col animate-slide-in" role="dialog" aria-modal="true">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border-primary flex-shrink-0">
          <p className="text-sm font-bold text-text-primary">Residence Details</p>
          <button type="button" onClick={onClose} className="w-7 h-7 rounded-lg hover:bg-gray-lightest flex items-center justify-center text-text-secondary">
            <X size={15} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">

          {/* Address hero */}
          <div className="px-5 pt-5 pb-4 border-b border-border-primary">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-2xl bg-cypress/10 flex items-center justify-center flex-shrink-0">
                <Home size={22} className="text-cypress" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-base font-bold text-text-primary leading-tight">{residence.address}</h2>
                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                  <span className="text-xs font-semibold text-text-secondary bg-gray-lightest border border-border-primary px-2 py-0.5 rounded-lg">
                    {occupancyLabel}
                  </span>
                  <span className={`flex items-center gap-1 text-xs font-semibold ${statusCfg.color}`}>
                    {statusCfg.icon} {residence.status}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Financial summary */}
          <div className="px-5 py-4 border-b border-border-primary">
            <p className="text-xs font-bold text-text-secondary uppercase tracking-wide mb-3">Financials</p>
            <div className="grid grid-cols-2 gap-3">
              <div className={`rounded-xl px-3 py-2.5 ${hasBalance ? "bg-bonfire/5 border border-bonfire/20" : "bg-bg-base"}`}>
                <div className="flex items-center gap-1.5 mb-1">
                  <DollarSign size={12} className={hasBalance ? "text-bonfire" : "text-text-secondary"} />
                  <p className="text-[10px] font-bold text-text-secondary uppercase tracking-wide">Balance</p>
                </div>
                <p className={`text-sm font-bold ${hasBalance ? "text-bonfire" : "text-text-primary"}`}>
                  {residence.balance}
                  {hasBalance && <span className="ml-1 text-[10px] font-bold text-bonfire">OVERDUE</span>}
                </p>
              </div>
              <div className="rounded-xl bg-bg-base px-3 py-2.5">
                <div className="flex items-center gap-1.5 mb-1">
                  <Calendar size={12} className="text-text-secondary" />
                  <p className="text-[10px] font-bold text-text-secondary uppercase tracking-wide">Since</p>
                </div>
                <p className="text-sm font-semibold text-text-primary">{residence.joinDate}</p>
              </div>
            </div>
          </div>

          {/* Occupants */}
          <div className="px-5 py-4 border-b border-border-primary">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-bold text-text-secondary uppercase tracking-wide">Occupants ({members.length})</p>
              <button type="button" className="flex items-center gap-1 text-xs font-semibold text-cypress hover:underline">
                <Plus size={11} /> Add person
              </button>
            </div>
            <div className="space-y-2.5">
              {members.map((person, i) => (
                <div key={person.id} className="flex items-center gap-3 rounded-xl border border-border-primary bg-gray-lightest/40 px-3 py-2.5">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0 ${AVATAR_COLORS[i % AVATAR_COLORS.length]}`}>
                    {initials(person)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-text-primary">{fullName(person)}</p>
                      {person.isPrimary && (
                        <span className="text-[9px] font-bold text-cypress bg-cypress/10 border border-cypress/20 px-1.5 py-0.5 rounded-lg">Primary</span>
                      )}
                    </div>
                    <p className="text-xs text-text-secondary">{person.email}</p>
                  </div>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-lg border flex-shrink-0 ${ROLE_COLORS[person.role] ?? "bg-gray-lightest text-text-secondary"}`}>
                    {person.role}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="px-5 py-4 border-b border-border-primary">
            <p className="text-xs font-bold text-text-secondary uppercase tracking-wide mb-3">Actions</p>
            <div className="space-y-1">
              {[
                { icon: <MessageSquare size={14} />, label: "Message all occupants",    color: "text-text-primary" },
                { icon: <DollarSign    size={14} />, label: "View dues history",         color: "text-text-primary" },
                { icon: <AlertTriangle size={14} />, label: "View violations",           color: "text-text-primary" },
                { icon: <UserCog       size={14} />, label: "Manage occupants",          color: "text-text-primary" },
                { icon: <Trash2        size={14} />, label: "Archive residence",         color: "text-bonfire" },
              ].map((a) => (
                <button key={a.label} type="button" className={`w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 hover:bg-gray-lightest transition-colors text-sm font-medium ${a.color}`}>
                  <div className="flex items-center gap-3">
                    <span className="text-text-secondary">{a.icon}</span>
                    {a.label}
                  </div>
                  <ChevronRight size={13} className="text-text-secondary" />
                </button>
              ))}
            </div>
          </div>

          {/* Activity */}
          <div className="px-5 py-4">
            <p className="text-xs font-bold text-text-secondary uppercase tracking-wide mb-3">Recent activity</p>
            <div className="space-y-3">
              {activity.map((a, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-bg-base flex items-center justify-center flex-shrink-0 mt-0.5">
                    <BonfireIcon id={a.icon as Parameters<typeof BonfireIcon>[0]["id"]} size={13} className="text-text-secondary" />
                  </div>
                  <div>
                    <p className="text-sm text-text-primary leading-snug">{a.text}</p>
                    <p className="text-[11px] text-text-secondary mt-0.5">{a.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// ─── Person Detail Panel ────────────────────────────────────────────────────────

const MOCK_PERSON_ACTIVITY: Record<string, { icon: string; text: string; time: string }[]> = {
  p1: [
    { icon: "dues",       text: "HOA dues paid — $225.00",               time: "Apr 10, 2026" },
    { icon: "violations", text: "Violation notice sent — Parking",        time: "Mar 28, 2026" },
    { icon: "filehub",    text: "Uploaded board meeting minutes",         time: "Feb 20, 2026" },
  ],
  p4: [
    { icon: "dues",       text: "Outstanding balance — $225.00",         time: "Apr 1, 2026" },
    { icon: "messages",   text: "Sent message to board",                 time: "Mar 22, 2026" },
  ],
  p11: [
    { icon: "violations", text: "Parking violation fined — $75.00",      time: "Apr 10, 2026" },
    { icon: "dues",       text: "Outstanding balance — $75.00",          time: "Mar 1, 2026" },
  ],
};

const DEFAULT_PERSON_ACTIVITY = [
  { icon: "community", text: "Joined community",          time: "On join date" },
  { icon: "newsfeed",  text: "Commented on welcome post", time: "Day 1" },
];

function PersonDetailPanel({
  person, idx, onClose,
}: {
  person: Person;
  idx: number;
  onClose: () => void;
}) {
  const avatarColor = AVATAR_COLORS[idx % AVATAR_COLORS.length];
  const statusCfg   = STATUS_CONFIG[person.status];
  const activity    = MOCK_PERSON_ACTIVITY[person.id] ?? DEFAULT_PERSON_ACTIVITY;
  const residence   = person.residenceId ? RESIDENCES.find((r) => r.id === person.residenceId) : undefined;
  const hasBalance  = residence && residence.balance !== "$0.00";

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]" onClick={onClose} />
      <div className="fixed right-0 top-0 z-50 h-full w-full max-w-sm bg-white shadow-modal flex flex-col animate-slide-in" role="dialog" aria-modal="true">

        <div className="flex items-center justify-between px-5 py-4 border-b border-border-primary flex-shrink-0">
          <p className="text-sm font-bold text-text-primary">Person Profile</p>
          <button type="button" onClick={onClose} className="w-7 h-7 rounded-lg hover:bg-gray-lightest flex items-center justify-center text-text-secondary">
            <X size={15} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">

          {/* Hero */}
          <div className="px-5 pt-6 pb-5 border-b border-border-primary">
            <div className="flex items-start gap-4">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-bold flex-shrink-0 ${avatarColor}`}>
                {initials(person)}
              </div>
              <div className="flex-1 min-w-0 pt-1">
                <h2 className="text-lg font-bold text-text-primary leading-tight">{fullName(person)}</h2>
                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                  <span className={`badge text-xs ${ROLE_COLORS[person.role] ?? "bg-gray-lightest text-text-secondary"}`}>{person.role}</span>
                  <span className={`flex items-center gap-1 text-xs font-semibold ${statusCfg.color}`}>
                    {statusCfg.icon} {person.status}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Contact */}
          <div className="px-5 py-4 space-y-2.5 border-b border-border-primary">
            <p className="text-xs font-bold text-text-secondary uppercase tracking-wide">Contact</p>
            <div className="flex items-center gap-3">
              <Mail size={13} className="text-text-secondary flex-shrink-0" />
              <a href={`mailto:${person.email}`} className="text-sm text-cypress hover:underline truncate">{person.email}</a>
            </div>
            <div className="flex items-center gap-3">
              <Phone size={13} className="text-text-secondary flex-shrink-0" />
              <a href={`tel:${person.phone}`} className="text-sm text-text-primary hover:text-cypress">{person.phone}</a>
            </div>
            {person.residenceAddress ? (
              <div className="flex items-start gap-3">
                <MapPin size={13} className="text-text-secondary flex-shrink-0 mt-0.5" />
                <div>
                  <span className="text-sm text-text-primary">{person.residenceAddress}</span>
                  {person.isPrimary && (
                    <span className="ml-2 text-[9px] font-bold text-cypress bg-cypress/10 border border-cypress/20 px-1.5 py-0.5 rounded-lg">Primary contact</span>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-3">
                <MapPin size={13} className="text-text-secondary flex-shrink-0 mt-0.5" />
                <span className="text-sm text-text-secondary italic">No residence — external member</span>
              </div>
            )}
          </div>

          {/* Residence financial tie-in */}
          {residence && (
            <div className="px-5 py-4 border-b border-border-primary">
              <p className="text-xs font-bold text-text-secondary uppercase tracking-wide mb-3">Residence Account</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-bg-base px-3 py-2.5">
                  <p className="text-[10px] font-bold text-text-secondary uppercase tracking-wide mb-1">Member since</p>
                  <p className="text-sm font-semibold text-text-primary">{person.joinDate}</p>
                </div>
                <div className={`rounded-xl px-3 py-2.5 ${hasBalance ? "bg-bonfire/5 border border-bonfire/20" : "bg-bg-base"}`}>
                  <p className="text-[10px] font-bold text-text-secondary uppercase tracking-wide mb-1">Balance</p>
                  <p className={`text-sm font-semibold ${hasBalance ? "text-bonfire" : "text-text-primary"}`}>
                    {residence.balance}
                    {hasBalance && <span className="ml-1 text-[10px] font-bold">OVERDUE</span>}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="px-5 py-4 border-b border-border-primary">
            <p className="text-xs font-bold text-text-secondary uppercase tracking-wide mb-3">Actions</p>
            <div className="space-y-1">
              {[
                { icon: <MessageSquare size={14} />, label: "Send message",       color: "text-text-primary" },
                { icon: <Send          size={14} />, label: "Resend invite",      color: "text-text-primary", show: person.status === "Pending" },
                { icon: <UserCog       size={14} />, label: "Change role",        color: "text-text-primary" },
                { icon: <DollarSign    size={14} />, label: "View dues history",  color: "text-text-primary", show: !!person.residenceId },
                { icon: <AlertTriangle size={14} />, label: "View violations",    color: "text-text-primary", show: !!person.residenceId },
                { icon: <Trash2        size={14} />, label: "Remove person",      color: "text-bonfire" },
              ]
                .filter((a) => a.show !== false)
                .map((a) => (
                  <button key={a.label} type="button" className={`w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 hover:bg-gray-lightest transition-colors text-sm font-medium ${a.color}`}>
                    <div className="flex items-center gap-3"><span className="text-text-secondary">{a.icon}</span>{a.label}</div>
                    <ChevronRight size={13} className="text-text-secondary" />
                  </button>
                ))}
            </div>
          </div>

          {/* Activity */}
          <div className="px-5 py-4">
            <p className="text-xs font-bold text-text-secondary uppercase tracking-wide mb-3">Recent activity</p>
            <div className="space-y-3">
              {activity.map((a, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-bg-base flex items-center justify-center flex-shrink-0 mt-0.5">
                    <BonfireIcon id={a.icon as Parameters<typeof BonfireIcon>[0]["id"]} size={13} className="text-text-secondary" />
                  </div>
                  <div>
                    <p className="text-sm text-text-primary leading-snug">{a.text}</p>
                    <p className="text-[11px] text-text-secondary mt-0.5">{a.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// ─── Group Card ─────────────────────────────────────────────────────────────────

function GroupCard({
  group, residences, people, onEdit, onDelete,
}: {
  group: Group;
  residences: Residence[];
  people: Person[];
  onEdit: (g: Group) => void;
  onDelete: (id: string) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const colorClass = GROUP_COLOR_MAP[group.color] ?? GROUP_COLOR_MAP.cypress;
  const dotClass   = GROUP_DOT[group.color] ?? GROUP_DOT.cypress;
  const count      = group.memberIds.length;

  return (
    <div className="card p-4">
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2.5 flex-1 min-w-0">
          <div className={`w-2.5 h-2.5 rounded-sm flex-shrink-0 ${dotClass}`} />
          <p className="text-sm font-bold text-text-primary truncate">{group.name}</p>
          {group.isSystem && <Lock size={11} className="text-text-secondary flex-shrink-0" />}
        </div>
        {!group.isSystem && (
          <div className="relative flex-shrink-0">
            <button type="button" onClick={() => setMenuOpen(!menuOpen)} className="w-7 h-7 rounded-lg hover:bg-gray-lightest flex items-center justify-center text-text-secondary">
              <MoreHorizontal size={14} />
            </button>
            {menuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 top-full mt-1 z-20 w-36 rounded-2xl border border-border-primary bg-white shadow-modal py-1 overflow-hidden">
                  <button type="button" onClick={() => { onEdit(group); setMenuOpen(false); }} className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-text-primary hover:bg-gray-lightest">
                    <Pencil size={12} className="text-text-secondary" /> Edit group
                  </button>
                  <div className="h-px bg-border-primary mx-2 my-1" />
                  <button type="button" onClick={() => { onDelete(group.id); setMenuOpen(false); }} className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-bonfire hover:bg-bonfire/5">
                    <Trash2 size={12} /> Delete
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      <p className="text-xs text-text-secondary leading-relaxed mb-3 line-clamp-2">{group.description}</p>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className={`flex items-center gap-1.5 text-[10px] font-bold px-2 py-0.5 rounded-lg border ${colorClass}`}>
            {group.targetType === "residences" ? <Home size={9} /> : <Users size={9} />}
            {count} {group.targetType === "residences" ? "residences" : "people"}
          </span>
        </div>
        <span className="text-[10px] font-semibold text-text-secondary capitalize">
          {group.isSystem ? "System" : "Custom"}
        </span>
      </div>
    </div>
  );
}

// ─── Group Edit Panel ──────────────────────────────────────────────────────────

const GROUP_COLORS = ["cypress", "ocean", "indigo", "amber", "bonfire"] as const;

function GroupPanel({
  group, residences, people, onClose, onSave,
}: {
  group?: Group;
  residences: Residence[];
  people: Person[];
  onClose: () => void;
  onSave: (g: Omit<Group, "id"> & { id?: string }) => void;
}) {
  const isEdit = !!group;
  const [name, setName]               = useState(group?.name ?? "");
  const [description, setDescription] = useState(group?.description ?? "");
  const [targetType, setTargetType]   = useState<"residences" | "people">(group?.targetType ?? "residences");
  const [memberIds, setMemberIds]     = useState<string[]>(group?.memberIds ?? []);
  const [color, setColor]             = useState(group?.color ?? "cypress");
  const [memberSearch, setMemberSearch] = useState("");

  const candidates =
    targetType === "residences"
      ? residences.filter((r) => r.address.toLowerCase().includes(memberSearch.toLowerCase()))
      : people.filter((p) => fullName(p).toLowerCase().includes(memberSearch.toLowerCase()) || p.email.toLowerCase().includes(memberSearch.toLowerCase()));

  function toggleMember(id: string) {
    setMemberIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  }

  function handleSave() {
    if (!name.trim()) return;
    onSave({ id: group?.id, name: name.trim(), description: description.trim(), targetType, memberIds, isSystem: false, color });
    onClose();
  }

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]" onClick={onClose} />
      <div className="fixed right-0 top-0 z-50 h-full w-full max-w-md bg-white shadow-modal flex flex-col animate-slide-in" role="dialog" aria-modal="true">

        <div className="flex items-center justify-between px-5 py-4 border-b border-border-primary flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-cypress/10 flex items-center justify-center">
              <Tag size={15} className="text-cypress" />
            </div>
            <p className="text-sm font-bold text-text-primary">{isEdit ? "Edit Group" : "New Group"}</p>
          </div>
          <button type="button" onClick={onClose} className="w-7 h-7 rounded-lg hover:bg-gray-lightest flex items-center justify-center text-text-secondary">
            <X size={15} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          <div>
            <label className="label">Group name <span className="text-bonfire">*</span></label>
            <input className="input" placeholder="e.g. Phase 1 Homes" value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <div>
            <label className="label">Description</label>
            <textarea className="input resize-none" rows={2} placeholder="What is this group used for?" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>

          {/* Target type */}
          <div>
            <label className="label mb-2">Group contains</label>
            <div className="grid grid-cols-2 gap-2">
              {([["residences", "Residences", <Home size={14} />], ["people", "Users", <Users size={14} />]] as const).map(([val, label, icon]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => { setTargetType(val); setMemberIds([]); }}
                  className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-all ${targetType === val ? "border-cypress/40 bg-cypress/5 text-cypress" : "border-border-primary hover:border-cypress/25 text-text-secondary"}`}
                >
                  {icon} {label}
                </button>
              ))}
            </div>
          </div>

          {/* Color */}
          <div>
            <label className="label mb-2">Color</label>
            <div className="flex gap-2">
              {GROUP_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-7 h-7 rounded-lg transition-all ${GROUP_DOT[c]} ${color === c ? "ring-2 ring-offset-2 ring-current opacity-100" : "opacity-50 hover:opacity-80"}`}
                />
              ))}
            </div>
          </div>

          {/* Member picker */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="label">Members ({memberIds.length} selected)</label>
              {memberIds.length > 0 && (
                <button type="button" onClick={() => setMemberIds([])} className="text-xs text-text-secondary hover:text-bonfire">Clear all</button>
              )}
            </div>
            <div className="relative mb-2">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
              <input className="input pl-8 py-2 text-sm" placeholder={`Search ${targetType}…`} value={memberSearch} onChange={(e) => setMemberSearch(e.target.value)} />
            </div>
            <div className="max-h-52 overflow-y-auto rounded-xl border border-border-primary divide-y divide-border-primary">
              {candidates.length === 0 ? (
                <p className="text-xs text-text-secondary text-center py-4">No matches found</p>
              ) : candidates.map((item) => {
                const isChecked = memberIds.includes(item.id);
                const label = targetType === "residences"
                  ? (item as Residence).address
                  : fullName(item as Person);
                const sub = targetType === "residences"
                  ? `${(item as Residence).memberIds.length} occupant${(item as Residence).memberIds.length !== 1 ? "s" : ""}`
                  : (item as Person).residenceAddress ?? "No residence";
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleMember(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-left hover:bg-gray-lightest/60 transition-colors ${isChecked ? "bg-cypress/5" : ""}`}
                  >
                    <div className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${isChecked ? "bg-cypress border-cypress" : "border-gray-light"}`}>
                      {isChecked && <Check size={10} className="text-white" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-text-primary truncate">{label}</p>
                      <p className="text-[10px] text-text-secondary truncate">{sub}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex gap-3 px-5 py-4 border-t border-border-primary flex-shrink-0">
          <button type="button" onClick={onClose} className="btn-secondary flex-1 py-2.5 text-sm">Cancel</button>
          <button type="button" onClick={handleSave} disabled={!name.trim()} className="btn-primary flex-1 py-2.5 text-sm disabled:opacity-40 disabled:cursor-not-allowed">
            {isEdit ? "Save Changes" : "Create Group"}
          </button>
        </div>
      </div>
    </>
  );
}

// ─── Invite Panel ──────────────────────────────────────────────────────────────

function InvitePanel({ onClose }: { onClose: () => void }) {
  const [inviteType, setInviteType] = useState<"resident" | "staff">("resident");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [residenceId, setResidenceId] = useState("");
  const [residentRole, setResidentRole] = useState("Owner");
  const [staffRole, setStaffRole] = useState("Board Member");
  const [formError, setFormError] = useState<string | null>(null);
  const [phase, setPhase] = useState<"form" | "sending" | "success" | "error">("form");

  function validate(): boolean {
    setFormError(null);
    if (!firstName.trim() || !lastName.trim()) {
      setFormError("First and last name are required.");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError("Enter a valid email address.");
      return false;
    }
    if (inviteType === "resident" && !residenceId) {
      setFormError("Select a residence for this invite.");
      return false;
    }
    return true;
  }

  function sendInvite() {
    if (!validate()) return;
    setPhase("sending");
    window.setTimeout(() => {
      if (email.toLowerCase().includes("fail")) {
        setPhase("error");
        return;
      }
      setPhase("success");
    }, 900);
  }

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]" onClick={phase === "sending" ? undefined : onClose} />
      <div className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-white shadow-modal animate-slide-in" role="dialog" aria-modal="true">
        <div className="flex flex-shrink-0 items-center justify-between border-b border-border-primary px-5 py-4">
          <p className="text-sm font-bold text-text-primary">Invite Person</p>
          <button
            type="button"
            onClick={onClose}
            disabled={phase === "sending"}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-text-secondary hover:bg-gray-lightest disabled:opacity-40"
          >
            <X size={15} />
          </button>
        </div>

        {phase === "success" ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 py-12 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-cypress/10 text-cypress">
              <Check size={28} strokeWidth={2.5} />
            </div>
            <p className="text-base font-bold text-text-primary">Invite sent</p>
            <p className="text-sm text-text-secondary">
              We emailed <span className="font-semibold text-text-primary">{email.trim()}</span> with next steps to join Mills Farm HOA.
            </p>
            <button type="button" className="btn-primary mt-4 text-sm" onClick={onClose}>
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 scrollbar-thin">
              {phase === "error" && (
                <div className="rounded-xl border border-bonfire/30 bg-bonfire/5 px-4 py-3 text-sm text-text-primary" role="alert">
                  <p className="font-semibold">Couldn’t send invite</p>
                  <p className="mt-1 text-xs text-text-secondary">
                    Double-check the address. If the inbox includes <span className="font-mono">fail</span> this demo simulates a delivery error.
                  </p>
                  <button type="button" className="btn-secondary mt-3 w-full py-2 text-xs" onClick={() => setPhase("form")}>
                    Back to form
                  </button>
                </div>
              )}
              {formError && phase === "form" && (
                <div className="rounded-xl border border-bonfire/30 bg-bonfire/5 px-4 py-3 text-sm text-text-primary">{formError}</div>
              )}

              <div className="grid grid-cols-2 gap-2">
                {([["resident", "Resident", "Tied to a residence in your community"], ["staff", "Staff / Board", "External admin — no residence required"]] as const).map(([val, label, sub]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      setInviteType(val);
                      setFormError(null);
                    }}
                    className={`flex flex-col items-start gap-0.5 rounded-xl border px-4 py-3 text-left transition-all ${inviteType === val ? "border-cypress/40 bg-cypress/5" : "border-border-primary hover:border-cypress/20"}`}
                  >
                    <p className={`text-xs font-bold ${inviteType === val ? "text-cypress" : "text-text-primary"}`}>{label}</p>
                    <p className="text-[10px] text-text-secondary leading-snug">{sub}</p>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">First name</label>
                  <input className="input" placeholder="Jane" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
                </div>
                <div>
                  <label className="label">Last name</label>
                  <input className="input" placeholder="Smith" value={lastName} onChange={(e) => setLastName(e.target.value)} />
                </div>
              </div>
              <div>
                <label className="label">Email address</label>
                <input className="input" type="email" placeholder="jane@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div>
                <label className="label">
                  Phone <span className="font-normal text-text-secondary">(optional)</span>
                </label>
                <input className="input" type="tel" placeholder="(704) 555-0100" value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>

              {inviteType === "resident" && (
                <>
                  <div>
                    <label className="label">Residence address</label>
                    <select className="input" value={residenceId} onChange={(e) => setResidenceId(e.target.value)}>
                      <option value="">Select existing or type new…</option>
                      {RESIDENCES.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.address}
                        </option>
                      ))}
                      <option value="new">+ Add new residence</option>
                    </select>
                  </div>
                  <div>
                    <label className="label">Role at this residence</label>
                    <select className="input" value={residentRole} onChange={(e) => setResidentRole(e.target.value)}>
                      <option>Owner</option>
                      <option>Co-owner</option>
                      <option>Household Member</option>
                      <option>Renter</option>
                    </select>
                  </div>
                </>
              )}

              {inviteType === "staff" && (
                <div>
                  <label className="label">Role</label>
                  <select className="input" value={staffRole} onChange={(e) => setStaffRole(e.target.value)}>
                    <option>Board Member</option>
                    <option>Property Manager</option>
                    <option>Management Company</option>
                  </select>
                </div>
              )}

              <div className="rounded-xl border border-border-primary bg-bg-base px-4 py-3">
                <p className="mb-0.5 text-xs font-semibold text-text-primary">How invites work</p>
                <p className="text-xs leading-relaxed text-text-secondary">
                  They&apos;ll receive an email or SMS with a 6-digit code to enter in the Bonfire app to join this community.
                </p>
              </div>
            </div>

            <div className="flex flex-shrink-0 gap-3 border-t border-border-primary px-5 py-4">
              <button type="button" onClick={onClose} disabled={phase === "sending"} className="btn-secondary flex-1 py-2.5 text-sm disabled:opacity-40">
                Cancel
              </button>
              <button type="button" onClick={sendInvite} disabled={phase === "sending"} className="btn-primary flex-1 gap-2 py-2.5 text-sm disabled:opacity-40">
                <Send size={13} /> {phase === "sending" ? "Sending…" : "Send Invite"}
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

type MainTab = "residences" | "people" | "groups";

export default function PeoplePage() {
  const [mainTab, setMainTab]       = useState<MainTab>("residences");
  const [search, setSearch]         = useState("");
  const [roleFilter, setRoleFilter] = useState("All");

  const [selectedResidence, setSelectedResidence] = useState<Residence | undefined>();
  const [selectedPerson, setSelectedPerson]       = useState<Person | undefined>();
  const [selectedPersonIdx, setSelectedPersonIdx] = useState(0);
  const [showInvitePanel, setShowInvitePanel]     = useState(false);
  const [showGroupPanel, setShowGroupPanel]       = useState(false);
  const [editingGroup, setEditingGroup]           = useState<Group | undefined>();

  const [groups, setGroups] = useState<Group[]>(INITIAL_GROUPS);
  const [listToast, setListToast] = useState<{ title: string; message?: string } | null>(null);
  const nextId = useRef(100);

  function saveGroup(g: Omit<Group, "id"> & { id?: string }) {
    if (g.id) {
      setGroups((prev) => prev.map((x) => x.id === g.id ? { ...x, ...g, id: x.id } : x));
    } else {
      setGroups((prev) => [...prev, { ...g, id: `cg${nextId.current++}` }]);
    }
  }
  function deleteGroup(id: string) { setGroups((prev) => prev.filter((g) => g.id !== id)); }

  const q = search.toLowerCase();

  const filteredResidences = RESIDENCES.filter((r) => {
    const primary = personById(r.primaryContactId);
    return !q || r.address.toLowerCase().includes(q) || (primary && fullName(primary).toLowerCase().includes(q));
  });

  const nonResidentRoles: PersonRole[] = ["Property Manager", "Management Company"];
  const filteredPeople = PEOPLE.filter((p) => {
    const matchSearch = !q || fullName(p).toLowerCase().includes(q) || p.email.toLowerCase().includes(q) || (p.residenceAddress ?? "").toLowerCase().includes(q);
    const matchRole   = roleFilter === "All" || p.role === roleFilter;
    return matchSearch && matchRole;
  });

  const residentPeople    = filteredPeople.filter((p) => p.residenceId);
  const nonResidentPeople = filteredPeople.filter((p) => !p.residenceId);

  const totalPeople    = PEOPLE.length;
  const pendingPeople  = PEOPLE.filter((p) => p.status === "Pending").length;
  const customGroups   = groups.filter((g) => !g.isSystem).length;

  const ROLES = ["All", "Owner", "Co-owner", "Household Member", "Renter", "Board Member", "Property Manager", "Management Company"];

  return (
    <div>
      <Topbar title="Residences & Users" />

      <main className="max-w-6xl space-y-5 p-6">
        {listToast && (
          <ToastBanner kind="success" title={listToast.title} message={listToast.message} onDismiss={() => setListToast(null)} />
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard icon={<Home size={16} />}  tone="cypress" label="Residences"     value={RESIDENCES.length} />
          <StatCard icon={<Users size={16} />} tone="ocean"   label="Total users"    value={totalPeople} />
          <StatCard icon={<Clock size={16} />} tone="amber"   label="Pending invites" value={pendingPeople} alert={pendingPeople > 0} />
          <StatCard icon={<Tag size={16} />}   tone="indigo"  label="Groups"         value={groups.length} />
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border-primary w-fit">
          {([["residences","Residences"], ["people","Users"], ["groups","Groups"]] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setMainTab(key)}
              className={`relative px-4 py-2.5 text-sm font-semibold transition-colors ${mainTab === key ? "text-text-primary" : "text-text-secondary hover:text-text-primary"}`}
            >
              {label}
              {key === "people" && pendingPeople > 0 && (
                <span className="ml-1.5 text-[10px] font-bold bg-amber-100 text-amber-700 rounded-lg px-1.5 py-0.5">{pendingPeople}</span>
              )}
              {mainTab === key && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-cypress rounded-full" />}
            </button>
          ))}
        </div>

        {/* ── Residences tab ── */}
        {mainTab === "residences" && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
                <input className="input pl-8 py-2 text-sm" placeholder="Search by address or contact…" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <div className="ml-auto flex items-center gap-2">
                <button
                  type="button"
                  className="btn-secondary gap-1.5 text-sm"
                  onClick={() =>
                    setListToast({ title: "Export queued", message: "residences_export.csv will download when ready." })
                  }
                >
                  <Download size={13} /> Export
                </button>
                <button type="button" onClick={() => setShowInvitePanel(true)} className="btn-primary gap-1.5 text-sm">
                  <Plus size={14} /> Add Residence
                </button>
              </div>
            </div>

            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border-primary bg-bg-base">
                      {["Address", "Primary Contact", "Occupancy", "Balance", "Status", "Since", ""].map((h) => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-primary">
                    {filteredResidences.map((res) => {
                      const primary    = personById(res.primaryContactId);
                      const hasBalance = res.balance !== "$0.00";
                      const statusCfg  = STATUS_CONFIG[res.status];
                      return (
                        <tr
                          key={res.id}
                          className="hover:bg-gray-lightest/50 transition-colors cursor-pointer group"
                          onClick={() => setSelectedResidence(res)}
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2.5">
                              <div className="w-7 h-7 rounded-xl bg-cypress/10 flex items-center justify-center flex-shrink-0">
                                <Home size={13} className="text-cypress" />
                              </div>
                              <p className="text-sm font-semibold text-text-primary whitespace-nowrap">{res.address}</p>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-text-secondary">{primary ? fullName(primary) : "—"}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1.5">
                              <Users size={12} className="text-text-secondary" />
                              <span className="text-sm text-text-secondary">
                                {res.memberIds.length} {res.memberIds.length === 1 ? "user" : "users"}
                              </span>
                            </div>
                          </td>
                          <td className={`px-4 py-3 text-sm font-semibold ${hasBalance ? "text-bonfire" : "text-text-secondary"}`}>
                            {res.balance}
                          </td>
                          <td className="px-4 py-3">
                            <span className={`flex items-center gap-1 text-xs font-semibold ${statusCfg.color}`}>
                              {statusCfg.icon} {res.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-xs text-text-secondary whitespace-nowrap">{res.joinDate}</td>
                          <td className="px-4 py-3">
                            <ChevronRight size={14} className="text-text-secondary flex-shrink-0" />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {filteredResidences.length === 0 && (
                <div className="py-12 text-center text-sm text-text-secondary">No residences match your search.</div>
              )}
            </div>
          </div>
        )}

        {/* ── People tab ── */}
        {mainTab === "people" && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="relative flex-1 min-w-48">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
                <input className="input pl-8 py-2 text-sm" placeholder="Search by name, email, or address…" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <select className="input py-2 text-sm" style={{ width: "auto", minWidth: "160px" }} value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
                {ROLES.map((r) => <option key={r}>{r}</option>)}
              </select>
              <div className="ml-auto flex gap-2">
                <button
                  type="button"
                  className="btn-secondary gap-1.5 text-sm"
                  onClick={() =>
                    setListToast({ title: "Export queued", message: "users_export.csv will download when ready." })
                  }
                >
                  <Download size={13} /> Export
                </button>
                <button type="button" onClick={() => setShowInvitePanel(true)} className="btn-primary gap-1.5 text-sm">
                  <Plus size={14} /> Invite Person
                </button>
              </div>
            </div>

            {/* Residents section */}
            <div className="card overflow-hidden">
              <div className="px-4 py-3 border-b border-border-primary bg-bg-base flex items-center gap-2">
                <Home size={13} className="text-cypress" />
                <p className="text-xs font-bold text-text-primary">Residents ({residentPeople.length})</p>
                <p className="text-xs text-text-secondary ml-1">Users linked to a residence</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border-primary bg-gray-lightest/40">
                      {["Person", "Residence", "Role", "Status", "Joined", ""].map((h) => (
                        <th key={h} className="px-4 py-2.5 text-left text-[10px] font-semibold text-text-secondary uppercase tracking-wider whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-primary">
                    {residentPeople.map((p, i) => (
                      <tr key={p.id} className="hover:bg-gray-lightest/50 transition-colors cursor-pointer group" onClick={() => { setSelectedPerson(p); setSelectedPersonIdx(i); }}>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0 ${AVATAR_COLORS[i % AVATAR_COLORS.length]}`}>
                              {initials(p)}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-text-primary">{fullName(p)}</p>
                              <p className="text-[11px] text-text-secondary">{p.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-text-secondary whitespace-nowrap">
                          {p.residenceAddress}
                          {p.isPrimary && <span className="ml-1.5 text-[9px] font-bold text-cypress bg-cypress/10 border border-cypress/20 px-1.5 py-0.5 rounded-lg">Primary</span>}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`badge text-[10px] ${ROLE_COLORS[p.role] ?? "bg-gray-lightest text-text-secondary"}`}>{p.role}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`flex items-center gap-1 text-xs font-semibold ${STATUS_CONFIG[p.status].color}`}>
                            {STATUS_CONFIG[p.status].icon} {p.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-text-secondary whitespace-nowrap">{p.joinDate}</td>
                        <td className="px-4 py-3">
                          <ChevronRight size={14} className="text-text-secondary flex-shrink-0" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Non-residents section */}
            {nonResidentPeople.length > 0 && (
              <div className="card overflow-hidden">
                <div className="px-4 py-3 border-b border-border-primary bg-bg-base flex items-center gap-2">
                  <Users size={13} className="text-indigo-stroke" />
                  <p className="text-xs font-bold text-text-primary">Staff & Board ({nonResidentPeople.length})</p>
                  <p className="text-xs text-text-secondary ml-1">External members without a residence</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border-primary bg-gray-lightest/40">
                        {["Person", "Residence", "Role", "Status", "Joined", ""].map((h) => (
                          <th key={h} className="px-4 py-2.5 text-left text-[10px] font-semibold text-text-secondary uppercase tracking-wider whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-primary">
                      {nonResidentPeople.map((p, i) => (
                        <tr key={p.id} className="hover:bg-gray-lightest/50 transition-colors cursor-pointer group" onClick={() => { setSelectedPerson(p); setSelectedPersonIdx(i + residentPeople.length); }}>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0 ${AVATAR_COLORS[(i + residentPeople.length) % AVATAR_COLORS.length]}`}>
                                {initials(p)}
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-text-primary">{fullName(p)}</p>
                                <p className="text-[11px] text-text-secondary">{p.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-text-secondary italic">No residence</td>
                          <td className="px-4 py-3">
                            <span className={`badge text-[10px] ${ROLE_COLORS[p.role] ?? "bg-gray-lightest text-text-secondary"}`}>{p.role}</span>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`flex items-center gap-1 text-xs font-semibold ${STATUS_CONFIG[p.status].color}`}>
                              {STATUS_CONFIG[p.status].icon} {p.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-xs text-text-secondary whitespace-nowrap">{p.joinDate}</td>
                          <td className="px-4 py-3">
                            <ChevronRight size={14} className="text-text-secondary flex-shrink-0" />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Groups tab ── */}
        {mainTab === "groups" && (
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-4">
              <p className="text-xs text-text-secondary max-w-lg leading-relaxed">
                Groups let you target residences or people when sending notifications, dues, and assessments. System groups are maintained automatically. Create custom groups for targeted outreach.
              </p>
              <button type="button" onClick={() => { setEditingGroup(undefined); setShowGroupPanel(true); }} className="btn-primary py-2 px-4 text-sm gap-2 flex-shrink-0">
                <Plus size={14} /> New Group
              </button>
            </div>

            {/* System groups */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Lock size={12} className="text-text-secondary" />
                <p className="text-xs font-bold text-text-secondary uppercase tracking-wide">System groups</p>
                <p className="text-xs text-text-secondary">Automatically maintained — cannot be deleted</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {groups.filter((g) => g.isSystem).map((g) => (
                  <GroupCard key={g.id} group={g} residences={RESIDENCES} people={PEOPLE} onEdit={(x) => { setEditingGroup(x); setShowGroupPanel(true); }} onDelete={deleteGroup} />
                ))}
              </div>
            </div>

            {/* Custom groups */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Tag size={12} className="text-text-secondary" />
                <p className="text-xs font-bold text-text-secondary uppercase tracking-wide">Custom groups ({customGroups})</p>
              </div>
              {groups.filter((g) => !g.isSystem).length === 0 ? (
                <div className="rounded-2xl border-2 border-dashed border-cypress/30 bg-cypress/3 p-8 text-center">
                  <div className="w-10 h-10 rounded-xl bg-cypress/10 flex items-center justify-center mx-auto mb-3">
                    <Tag size={18} className="text-cypress" />
                  </div>
                  <p className="text-sm font-semibold text-text-primary mb-1">No custom groups yet</p>
                  <p className="text-xs text-text-secondary mb-3">Create groups to easily target specific residences or people when sending dues, notifications, and more.</p>
                  <button type="button" onClick={() => { setEditingGroup(undefined); setShowGroupPanel(true); }} className="btn-primary text-sm gap-1.5">
                    <Plus size={13} /> Create your first group
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {groups.filter((g) => !g.isSystem).map((g) => (
                    <GroupCard key={g.id} group={g} residences={RESIDENCES} people={PEOPLE} onEdit={(x) => { setEditingGroup(x); setShowGroupPanel(true); }} onDelete={deleteGroup} />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Panels */}
      {selectedResidence && (
        <ResidenceDetailPanel residence={selectedResidence} onClose={() => setSelectedResidence(undefined)} />
      )}
      {selectedPerson && (
        <PersonDetailPanel person={selectedPerson} idx={selectedPersonIdx} onClose={() => setSelectedPerson(undefined)} />
      )}
      {showInvitePanel && (
        <InvitePanel onClose={() => setShowInvitePanel(false)} />
      )}
      {showGroupPanel && (
        <GroupPanel
          group={editingGroup}
          residences={RESIDENCES}
          people={PEOPLE}
          onClose={() => { setShowGroupPanel(false); setEditingGroup(undefined); }}
          onSave={saveGroup}
        />
      )}
    </div>
  );
}
