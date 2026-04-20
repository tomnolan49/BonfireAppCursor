// ─── Mock Community ───────────────────────────────────────────────────────────
export const MOCK_COMMUNITY = {
  name: "Mills Farm HOA",
  city: "Charlotte",
  state: "NC",
  type: "HOA",
  description:
    "Mills Farm is a premier master-planned community in South Charlotte, NC, featuring 847 single-family homes across beautifully maintained neighborhoods. Our community is known for award-winning amenities, an active social calendar, and a strong commitment to preserving property values and quality of life for all residents.",
  unitCount: 847,
  residentCount: 1203,
  photo: null as string | null,
};

// ─── Mock AI-uploaded files ────────────────────────────────────────────────────
export interface MockFile {
  id: string;
  name: string;
  type: "pdf" | "doc" | "xlsx" | "img" | "html" | "url";
  size: string;
  status: "pending" | "analyzing" | "done" | "error";
  progress: number;
  extractedSnippet?: string;
}

export const MOCK_FILES: MockFile[] = [
  {
    id: "f1",
    name: "Covenants-Restrictions.pdf",
    type: "pdf",
    size: "2.4 MB",
    status: "pending",
    progress: 0,
    extractedSnippet:
      "Article IV, Section 2: No structure shall be erected, placed, or altered on any lot until construction plans and specifications have been approved by the Architectural Review Committee…",
  },
  {
    id: "f2",
    name: "Rules-Regulations-2026.pdf",
    type: "pdf",
    size: "1.1 MB",
    status: "pending",
    progress: 0,
    extractedSnippet:
      "Pool hours: 6:00 AM – 10:00 PM. Guests must be accompanied by a resident at all times. Maximum 4 guests per household per visit. No glass containers permitted in pool area…",
  },
  {
    id: "f3",
    name: "Residents-2026.xlsx",
    type: "xlsx",
    size: "340 KB",
    status: "pending",
    progress: 0,
    extractedSnippet:
      "Sheet: Residents — 847 rows detected. Columns: Unit#, First Name, Last Name, Email, Phone, Move-in Date, Ownership Status, HOA Balance…",
  },
  {
    id: "f4",
    name: "Amenities-Map.jpg",
    type: "img",
    size: "5.7 MB",
    status: "pending",
    progress: 0,
    extractedSnippet:
      "Image analysis: Community map with labeled amenities — Main Pool, Lap Pool, Clubhouse, Tennis Courts (4), Pickleball Courts (2), Dog Park, Playground (3 locations)…",
  },
  {
    id: "f5",
    name: "Website-export.html",
    type: "html",
    size: "180 KB",
    status: "pending",
    progress: 0,
    extractedSnippet:
      "Extracted: Contact info, board member names, meeting schedule, community news, upcoming events, vendor directory, governance documents listing…",
  },
];

// ─── Mock Amenities ────────────────────────────────────────────────────────────
export const MOCK_AMENITIES = [
  { id: "a1", name: "Main Pool", enabled: true },
  { id: "a2", name: "Lap Pool", enabled: true },
  { id: "a3", name: "Clubhouse", enabled: true },
  { id: "a4", name: "Tennis Courts", enabled: true },
  { id: "a5", name: "Pickleball Courts", enabled: true },
  { id: "a6", name: "Dog Park", enabled: true },
  { id: "a7", name: "Playground", enabled: true },
  { id: "a8", name: "Fitness Center", enabled: true },
  { id: "a9", name: "Basketball Court", enabled: false },
  { id: "a10", name: "Trails / Walking Path", enabled: true },
];

// ─── Mock Violation Categories ─────────────────────────────────────────────────
export interface ViolationCategory {
  id: string;
  category: string;
  rule: string;
  fine: string;
}

export const MOCK_VIOLATIONS: ViolationCategory[] = [
  { id: "v1", category: "Lawn & Landscaping", rule: "Grass must not exceed 6 inches in height", fine: "$50" },
  { id: "v2", category: "Trash & Recycling", rule: "Bins must be stored out of sight by 8 PM on collection day", fine: "$25" },
  { id: "v3", category: "Parking", rule: "No vehicle parking on grass or unpaved surfaces", fine: "$75" },
  { id: "v4", category: "Exterior Modifications", rule: "All modifications require ARC approval prior to start", fine: "$150" },
  { id: "v5", category: "Noise", rule: "Quiet hours 10 PM – 7 AM weekdays, 11 PM – 8 AM weekends", fine: "$100" },
  { id: "v6", category: "Pets", rule: "Pets must be on leash in all common areas at all times", fine: "$50" },
  { id: "v7", category: "Pool Rules", rule: "No glass containers in pool area; guests must be accompanied", fine: "$100" },
  { id: "v8", category: "Holiday Decorations", rule: "Seasonal decorations must be removed within 30 days after holiday", fine: "$25" },
];

// ─── Mock Residents ────────────────────────────────────────────────────────────
export interface MockResident {
  id: string;
  firstName: string;
  lastName: string;
  /** Empty string when unknown / not collected */
  email: string;
  unit: string;
  address: string;
  role: "Owner" | "Renter" | "Board Member" | "Tenant" | "Property Manager";
  selected: boolean;
  status: "Active" | "Pending" | "Inactive";
  moveIn: string;
  /** Empty string when unknown / not collected */
  phone: string;
  balance: string;
}

export const MOCK_RESIDENTS: MockResident[] = [
  { id: "r1",  firstName: "Sarah",   lastName: "Mitchell",  email: "smitchell@email.com",  unit: "1024", address: "1024 Millstone Creek Rd",   role: "Board Member", selected: true,  status: "Active",   moveIn: "Mar 2019", phone: "(704) 555-0182", balance: "$0.00"   },
  { id: "r2",  firstName: "James",   lastName: "Torres",    email: "",                     unit: "1108", address: "1108 Millstone Creek Rd",   role: "Owner",        selected: true,  status: "Active",   moveIn: "Aug 2021", phone: "(704) 555-0247", balance: "$0.00"   },
  { id: "r3",  firstName: "Priya",   lastName: "Nair",      email: "pnair@email.com",      unit: "1205", address: "1205 Bonfire Trail",        role: "Owner",        selected: true,  status: "Active",   moveIn: "Jan 2022", phone: "",               balance: "$225.00" },
  { id: "r4",  firstName: "Marcus",  lastName: "Johnson",   email: "mjohnson@email.com",   unit: "1312", address: "1312 Bonfire Trail",        role: "Board Member", selected: true,  status: "Active",   moveIn: "Jun 2018", phone: "(704) 555-0428", balance: "$0.00"   },
  { id: "r5",  firstName: "Emily",   lastName: "Chen",      email: "echen@email.com",      unit: "1416", address: "1416 Hearthstone Ln",       role: "Owner",        selected: true,  status: "Active",   moveIn: "Nov 2020", phone: "(704) 555-0513", balance: "$0.00"   },
  { id: "r6",  firstName: "David",   lastName: "Park",      email: "",                     unit: "1519", address: "1519 Hearthstone Ln",       role: "Renter",       selected: true,  status: "Active",   moveIn: "Feb 2023", phone: "(704) 555-0674", balance: "$0.00"   },
  { id: "r7",  firstName: "Linda",   lastName: "Watson",    email: "lwatson@email.com",    unit: "1622", address: "1622 Ember Ridge Ct",       role: "Owner",        selected: false, status: "Active",   moveIn: "Sep 2017", phone: "",               balance: "$450.00" },
  { id: "r8",  firstName: "Carlos",  lastName: "Rivera",    email: "crivera@email.com",    unit: "1724", address: "1724 Ember Ridge Ct",       role: "Owner",        selected: true,  status: "Active",   moveIn: "May 2021", phone: "(704) 555-0836", balance: "$0.00"   },
  { id: "r9",  firstName: "Aisha",   lastName: "Williams",  email: "",                     unit: "1830", address: "1830 Crestwood Farm Dr",    role: "Owner",        selected: true,  status: "Active",   moveIn: "Oct 2022", phone: "(704) 555-0915", balance: "$0.00"   },
  { id: "r10", firstName: "Michael", lastName: "Thompson",  email: "mthompson@email.com",  unit: "1933", address: "1933 Crestwood Farm Dr",    role: "Renter",       selected: false, status: "Pending",  moveIn: "Apr 2024", phone: "(704) 555-1042", balance: "$0.00"   },
  { id: "r11", firstName: "Jessica", lastName: "Lee",       email: "jlee@email.com",       unit: "2012", address: "2012 Millstone Creek Rd",   role: "Board Member", selected: true,  status: "Active",   moveIn: "Jan 2020", phone: "",               balance: "$0.00"   },
  { id: "r12", firstName: "Robert",  lastName: "Anderson",  email: "",                     unit: "2115", address: "2115 Bonfire Trail",        role: "Owner",        selected: true,  status: "Active",   moveIn: "Jul 2019", phone: "(704) 555-1264", balance: "$0.00"   },
  { id: "r13", firstName: "Nina",    lastName: "Patel",     email: "npatel@email.com",     unit: "2218", address: "2218 Hearthstone Ln",       role: "Owner",        selected: true,  status: "Active",   moveIn: "Mar 2023", phone: "(704) 555-1375", balance: "$225.00" },
  { id: "r14", firstName: "Thomas",  lastName: "Garcia",    email: "",                     unit: "2321", address: "2321 Ember Ridge Ct",       role: "Renter",       selected: false, status: "Inactive", moveIn: "Aug 2020", phone: "",               balance: "$0.00"   },
  { id: "r15", firstName: "Olivia",  lastName: "Brown",     email: "obrown@email.com",     unit: "2424", address: "2424 Crestwood Farm Dr",    role: "Owner",        selected: true,  status: "Active",   moveIn: "Dec 2021", phone: "(704) 555-1593", balance: "$0.00"   },
  { id: "r16", firstName: "Kevin",   lastName: "Davis",     email: "kdavis@email.com",     unit: "2527", address: "2527 Millstone Creek Rd",   role: "Owner",        selected: true,  status: "Active",   moveIn: "Jun 2022", phone: "(704) 555-1612", balance: "$0.00"   },
  { id: "r17", firstName: "Sandra",  lastName: "Wilson",    email: "",                     unit: "2630", address: "2630 Bonfire Trail",        role: "Owner",        selected: true,  status: "Active",   moveIn: "Feb 2018", phone: "(704) 555-1748", balance: "$0.00"   },
  { id: "r18", firstName: "Daniel",  lastName: "Martinez",  email: "dmartinez@email.com",  unit: "2733", address: "2733 Ember Ridge Ct",       role: "Board Member", selected: true,  status: "Active",   moveIn: "Sep 2019", phone: "(704) 555-1859", balance: "$0.00"   },
];

// ─── Community residences (household / dues unit; one balance per address) ───

export interface MockCommunityResidence {
  id: string;
  address: string;
  unit: string;
  primaryContactName: string;
  memberIds: string[];
}

function buildMockCommunityResidences(residents: MockResident[]): MockCommunityResidence[] {
  const byAddr = new Map<string, MockResident[]>();
  residents.forEach((r) => {
    const arr = byAddr.get(r.address) ?? [];
    arr.push(r);
    byAddr.set(r.address, arr);
  });
  const out: MockCommunityResidence[] = [];
  let idx = 0;
  for (const [, members] of byAddr) {
    const sorted = [...members].sort((a, b) => {
      const rank = (x: MockResident) =>
        x.role === "Owner" ? 0 : x.role === "Board Member" ? 1 : x.role === "Renter" ? 2 : 3;
      const d = rank(a) - rank(b);
      return d !== 0 ? d : a.id.localeCompare(b.id);
    });
    const primary = sorted[0];
    idx += 1;
    out.push({
      id: `home-${idx}`,
      address: primary.address,
      unit: primary.unit,
      primaryContactName: `${primary.firstName} ${primary.lastName}`,
      memberIds: sorted.map((m) => m.id),
    });
  }
  return out.sort((a, b) => a.address.localeCompare(b.address));
}

export const MOCK_COMMUNITY_RESIDENCES = buildMockCommunityResidences(MOCK_RESIDENTS);

export const MOCK_RESIDENT_TO_HOME_ID: Record<string, string> = (() => {
  const m: Record<string, string> = {};
  MOCK_COMMUNITY_RESIDENCES.forEach((home) => {
    home.memberIds.forEach((rid) => {
      m[rid] = home.id;
    });
  });
  return m;
})();

/** Residences where at least one linked mock member has a non-zero balance string. */
export function countResidencesWithUnpaidBalance(): number {
  return MOCK_COMMUNITY_RESIDENCES.filter((home) =>
    home.memberIds.some((rid) => {
      const r = MOCK_RESIDENTS.find((x) => x.id === rid);
      return r && r.balance !== "$0.00";
    })
  ).length;
}

// ─── Plans ─────────────────────────────────────────────────────────────────────

/** Yearly billing applies this discount off 12× monthly (10% off). */
export const PLAN_YEARLY_DISCOUNT = 0.1;

export interface SubscriptionPlan {
  id: string;
  name: string;
  /** USD per month; null = contact / custom (large or multi-community) */
  priceMonthly: number | null;
  /** e.g. "Up to 50 residences" — also used for capacity checks via userMax */
  users: string;
  /** Maximum residences; null = no self-serve cap (contact sales) */
  userMax: number | null;
  popular: boolean;
  features: string[];
}

export function yearlyTotalFromMonthly(monthly: number): number {
  return Math.round(monthly * 12 * (1 - PLAN_YEARLY_DISCOUNT) * 100) / 100;
}

/** Effective monthly when paying yearly (same as monthly × (1 − discount)). */
export function effectiveMonthlyWhenYearly(monthly: number): number {
  return Math.round(monthly * (1 - PLAN_YEARLY_DISCOUNT) * 100) / 100;
}

export function formatPlanPriceLine(plan: SubscriptionPlan, billing: "monthly" | "yearly"): string {
  if (plan.priceMonthly === null) {
    return "Contact us";
  }
  if (plan.priceMonthly === 0) {
    return "Free";
  }
  if (billing === "monthly") {
    return `$${plan.priceMonthly}/month`;
  }
  const yr = yearlyTotalFromMonthly(plan.priceMonthly);
  const eq = effectiveMonthlyWhenYearly(plan.priceMonthly);
  return `$${yr}/year ($${eq}/mo, save ${Math.round(PLAN_YEARLY_DISCOUNT * 100)}%)`;
}

/** Short label for compact UI (e.g. plan list right column). */
export function formatPlanPriceShort(plan: SubscriptionPlan, billing: "monthly" | "yearly"): string {
  if (plan.priceMonthly === null) {
    return "—";
  }
  if (plan.priceMonthly === 0) {
    return "Free";
  }
  if (billing === "monthly") {
    return `$${plan.priceMonthly}`;
  }
  return `$${effectiveMonthlyWhenYearly(plan.priceMonthly)}`;
}

export const PLANS: SubscriptionPlan[] = [
  {
    id: "spark",
    name: "Spark (Free)",
    priceMonthly: 0,
    users: "Up to 10 residences",
    userMax: 10,
    popular: false,
    features: ["Community Newsfeed", "Resident Directory", "Bonfire AI (limited)", "File Hub"],
  },
  {
    id: "kindling",
    name: "Kindling",
    priceMonthly: 40,
    users: "Up to 50 residences",
    userMax: 50,
    popular: false,
    features: ["Everything in Spark", "Private Messaging", "Notifications", "Service Recommendations", "Email support"],
  },
  {
    id: "firewood",
    name: "Firewood",
    priceMonthly: 80,
    users: "Up to 100 residences",
    userMax: 100,
    popular: true,
    features: ["Everything in Kindling", "Dues & Payments", "Amenities Reservations", "Events Calendar", "Priority support"],
  },
  {
    id: "bonfire",
    name: "Bonfire",
    priceMonthly: 150,
    users: "Up to 200 residences",
    userMax: 200,
    popular: false,
    features: ["Everything in Firewood", "Violations", "Architecture Approvals", "Finances & Reporting", "Dedicated support"],
  },
  {
    id: "beacon",
    name: "Beacon",
    priceMonthly: 350,
    users: "Up to 500 residences",
    userMax: 500,
    popular: false,
    features: ["Everything in Bonfire", "Higher limits & throughput", "Priority onboarding", "Named support", "Volume pricing path"],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    priceMonthly: null,
    users: "More than 500 residences — contact us",
    userMax: null,
    popular: false,
    features: ["Large or multi-community pricing", "Custom integrations", "SLA & onboarding", "Dedicated CSM", "Talk to our team"],
  },
];

// ─── Features ──────────────────────────────────────────────────────────────────
export const CORE_FEATURES = [
  { id: "newsfeed", name: "Community Newsfeed", description: "Posts, announcements, and community updates" },
  { id: "directory", name: "Resident Directory", description: "Searchable community member directory" },
  { id: "recommendations", name: "Service Recommendations", description: "Curated local vendor recommendations" },
  { id: "filehub", name: "File Hub", description: "Document storage and community file sharing" },
  { id: "notifications", name: "Community Notifications", description: "Push and email alerts for all residents" },
  { id: "messaging", name: "Private Messaging", description: "Direct and group messaging between residents" },
];

export const OPTIONAL_FEATURES = [
  {
    id: "payments",
    name: "Dues & Payments",
    description:
      "Collect HOA dues and track payments. In-app payments use Stripe (cards 3.2% + $0.50, ACH 1.5%); you can absorb fees or pass them to residents.",
  },
  { id: "violations", name: "Violations", description: "Track and manage community violations" },
  { id: "approvals", name: "Architecture Approvals", description: "ARC request and approval workflow" },
  { id: "amenities", name: "Amenities Reservations", description: "Online booking for pools, courts, and spaces" },
  { id: "finances", name: "Finances & Reporting", description: "Community budget and financial reports" },
  { id: "events", name: "Events Calendar", description: "Community event creation and RSVP management" },
];

// ─── Amenities ─────────────────────────────────────────────────────────────────
export interface MockAmenityItem {
  id: string;
  name: string;
  shortDescription: string;
  longDescription?: string;
  active: boolean;
  allowReservations: boolean;
  autoApprove: boolean;
  requiresFee: boolean;
  feeAmount?: number;
  requiresDeposit: boolean;
  depositAmount?: number;
  bookingSlotMinutes: number; // e.g. 60 = 1-hour slots
  maxAdvanceDays: number;
  photoUrl?: string;
  gallery?: string[];
  reservationCount: number;
}

export const MOCK_AMENITY_ITEMS: MockAmenityItem[] = [
  {
    id: "am1", name: "Resort Pool", active: true,
    shortDescription: "Olympic-sized community pool with lap lanes, a shallow wading area, and surrounding lounge chairs.",
    longDescription: "The Mills Farm Resort Pool is open May through September. Guests must be accompanied by a resident. Pool rules are posted at the entrance. Maximum occupancy is 75 people. Lifeguard on duty weekends only.",
    allowReservations: true, autoApprove: false,
    requiresFee: false, feeAmount: 0, requiresDeposit: false, depositAmount: 0,
    bookingSlotMinutes: 120, maxAdvanceDays: 14, reservationCount: 12,
  },
  {
    id: "am2", name: "Clubhouse",  active: true,
    shortDescription: "Spacious event hall seating up to 150 guests with full kitchen, AV equipment, and outdoor patio.",
    longDescription: "The Clubhouse is available for private events, board meetings, and community gatherings. A cleaning deposit is required for all private events. Alcohol is permitted for residents 21+.",
    allowReservations: true, autoApprove: false,
    requiresFee: true, feeAmount: 75, requiresDeposit: true, depositAmount: 200,
    bookingSlotMinutes: 240, maxAdvanceDays: 60, reservationCount: 5,
  },
  {
    id: "am3", name: "Tennis Courts", active: true,
    shortDescription: "Two hard-surface tennis courts with night lighting available until 10 PM.",
    allowReservations: true, autoApprove: true,
    requiresFee: false, requiresDeposit: false,
    bookingSlotMinutes: 60, maxAdvanceDays: 7, reservationCount: 8,
  },
  {
    id: "am4", name: "Fitness Center", active: true,
    shortDescription: "Fully equipped gym with cardio machines, free weights, and cable equipment. Open 24/7 with key fob access.",
    allowReservations: false, autoApprove: true,
    requiresFee: false, requiresDeposit: false,
    bookingSlotMinutes: 60, maxAdvanceDays: 3, reservationCount: 0,
  },
  {
    id: "am5", name: "Pickleball Court", active: true,
    shortDescription: "Dedicated pickleball court with regulation lines and portable net. First-come, first-served or reserve in advance.",
    allowReservations: true, autoApprove: true,
    requiresFee: false, requiresDeposit: false,
    bookingSlotMinutes: 60, maxAdvanceDays: 7, reservationCount: 3,
  },
  {
    id: "am6", name: "Outdoor Pavilion", active: false,
    shortDescription: "Covered outdoor pavilion with picnic tables and grills. Currently closed for renovation.",
    allowReservations: true, autoApprove: false,
    requiresFee: false, requiresDeposit: true, depositAmount: 100,
    bookingSlotMinutes: 180, maxAdvanceDays: 30, reservationCount: 0,
  },
  {
    id: "am7", name: "Dog Park", active: true,
    shortDescription: "Fenced off-leash dog park with separate areas for large and small breeds. Water station and waste bags provided.",
    allowReservations: false, autoApprove: true,
    requiresFee: false, requiresDeposit: false,
    bookingSlotMinutes: 60, maxAdvanceDays: 0, reservationCount: 0,
  },
];

export interface MockReservation {
  id: string;
  amenityId: string;
  amenityName: string;
  residentName: string;
  residentAddress: string;
  residentEmail: string;
  date: string;
  timeSlot: string;
  status: "Pending" | "Approved" | "Completed" | "Rejected";
  note?: string;
  feeAmount?: number;
  feePaid?: boolean;
  depositAmount?: number;
  depositReturned?: boolean;
  submittedAt: string;
  approvedBy?: string;
  rejectedBy?: string;
  actionDate?: string;
}

export const MOCK_RESERVATIONS: MockReservation[] = [
  { id: "res1",  amenityId: "am1", amenityName: "Resort Pool",    residentName: "James Torres",    residentAddress: "1108 Millstone Creek Rd", residentEmail: "jtorres@email.com",    date: "Apr 19, 2026", timeSlot: "2:00 PM – 4:00 PM",   status: "Pending",   note: "Family gathering", submittedAt: "Apr 13, 2026" },
  { id: "res2",  amenityId: "am2", amenityName: "Clubhouse",      residentName: "Nina Patel",      residentAddress: "2218 Hearthstone Ln",     residentEmail: "npatel@email.com",     date: "Apr 26, 2026", timeSlot: "5:00 PM – 9:00 PM",   status: "Pending",   note: "Birthday party", feeAmount: 75, feePaid: false, depositAmount: 200, depositReturned: false, submittedAt: "Apr 12, 2026" },
  { id: "res3",  amenityId: "am1", amenityName: "Resort Pool",    residentName: "Emily Chen",      residentAddress: "1416 Hearthstone Ln",     residentEmail: "echen@email.com",      date: "Apr 20, 2026", timeSlot: "10:00 AM – 12:00 PM", status: "Pending",   submittedAt: "Apr 13, 2026" },
  { id: "res4",  amenityId: "am3", amenityName: "Tennis Courts",  residentName: "Marcus Johnson",  residentAddress: "1312 Bonfire Trail",      residentEmail: "mjohnson@email.com",   date: "Apr 17, 2026", timeSlot: "7:00 AM – 8:00 AM",   status: "Approved",  submittedAt: "Apr 10, 2026", approvedBy: "Sarah Mitchell", actionDate: "Apr 11, 2026" },
  { id: "res5",  amenityId: "am5", amenityName: "Pickleball Court", residentName: "Kevin Davis",   residentAddress: "2527 Millstone Creek Rd", residentEmail: "kdavis@email.com",     date: "Apr 18, 2026", timeSlot: "9:00 AM – 10:00 AM",  status: "Approved",  submittedAt: "Apr 11, 2026", approvedBy: "Marcus Johnson", actionDate: "Apr 12, 2026" },
  { id: "res6",  amenityId: "am2", amenityName: "Clubhouse",      residentName: "Sandra Wilson",   residentAddress: "2630 Bonfire Trail",      residentEmail: "swilson@email.com",    date: "Apr 22, 2026", timeSlot: "6:00 PM – 10:00 PM",  status: "Approved",  note: "HOA board meeting", feeAmount: 75, feePaid: true, depositAmount: 200, depositReturned: false, submittedAt: "Apr 5, 2026", approvedBy: "Sarah Mitchell", actionDate: "Apr 6, 2026" },
  { id: "res7",  amenityId: "am3", amenityName: "Tennis Courts",  residentName: "Olivia Brown",    residentAddress: "2424 Crestwood Farm Dr",  residentEmail: "obrown@email.com",     date: "Apr 16, 2026", timeSlot: "4:00 PM – 5:00 PM",   status: "Approved",  submittedAt: "Apr 9, 2026",  approvedBy: "Marcus Johnson", actionDate: "Apr 10, 2026" },
  { id: "res8",  amenityId: "am1", amenityName: "Resort Pool",    residentName: "Carlos Rivera",   residentAddress: "1724 Ember Ridge Ct",     residentEmail: "crivera@email.com",    date: "Apr 5, 2026",  timeSlot: "1:00 PM – 3:00 PM",   status: "Completed", submittedAt: "Apr 1, 2026",  approvedBy: "Sarah Mitchell", actionDate: "Apr 2, 2026" },
  { id: "res9",  amenityId: "am2", amenityName: "Clubhouse",      residentName: "Jessica Lee",     residentAddress: "2012 Millstone Creek Rd", residentEmail: "jlee@email.com",       date: "Mar 30, 2026", timeSlot: "3:00 PM – 7:00 PM",   status: "Completed", feeAmount: 75, feePaid: true, depositAmount: 200, depositReturned: true, submittedAt: "Mar 20, 2026", approvedBy: "Sarah Mitchell", actionDate: "Mar 22, 2026" },
  { id: "res10", amenityId: "am5", amenityName: "Pickleball Court", residentName: "Robert Anderson", residentAddress: "2115 Bonfire Trail",    residentEmail: "randerson@email.com",  date: "Apr 3, 2026",  timeSlot: "8:00 AM – 9:00 AM",   status: "Completed", submittedAt: "Mar 28, 2026", approvedBy: "Marcus Johnson", actionDate: "Mar 29, 2026" },
  { id: "res11", amenityId: "am1", amenityName: "Resort Pool",    residentName: "Aisha Williams",  residentAddress: "1830 Crestwood Farm Dr",  residentEmail: "awilliams@email.com",  date: "Mar 22, 2026", timeSlot: "11:00 AM – 1:00 PM",  status: "Rejected",  note: "Pool is closed for scheduled maintenance on this date", submittedAt: "Mar 18, 2026", rejectedBy: "Sarah Mitchell", actionDate: "Mar 19, 2026" },
];

// ─── Dashboard stats ───────────────────────────────────────────────────────────
export const DASHBOARD_STATS = {
  totalResidents: 1203,
  activeResidents: 1147,
  pendingInvites: 56,
  openViolations: 14,
  pendingApprovals: 7,
  upcomingEvents: 3,
  monthlyDuesCollected: 84320,
  monthlyDuesPending: 6750,
  duesCollectionRate: 92.6,
  newPostsThisWeek: 23,
  aiInsightsAvailable: 5,
};

export const RECENT_ACTIVITY = [
  { id: "a1", type: "invite", message: "Priya Nair accepted your invite", time: "2 min ago", icon: "user-check" },
  { id: "a2", type: "violation", message: "New violation reported at Unit 1622", time: "14 min ago", icon: "alert" },
  { id: "a3", type: "payment", message: "HOA dues payment received — Unit 2218 ($225)", time: "1 hr ago", icon: "dollar" },
  { id: "a4", type: "approval", message: "ARC request submitted — Unit 1930 (deck addition)", time: "2 hr ago", icon: "clipboard" },
  { id: "a5", type: "ai", message: "Bonfire AI generated 3 new community insights", time: "3 hr ago", icon: "sparkle" },
  { id: "a6", type: "event", message: "Summer Kickoff Pool Party added to calendar", time: "5 hr ago", icon: "calendar" },
  { id: "a7", type: "post", message: "Board meeting minutes posted to File Hub", time: "Yesterday", icon: "file" },
  { id: "a8", type: "invite", message: "Daniel Martinez joined as Board Member", time: "Yesterday", icon: "user-check" },
];
