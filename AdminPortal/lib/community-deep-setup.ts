/**
 * Copy and template ideas for post-onboarding “deep setup” of amenities,
 * violations, and approvals. Used on the dashboard and can be reused by AI flows later.
 */

export type SetupAreaId = "amenities" | "violations" | "approvals";

export interface SetupArea {
  id: SetupAreaId;
  title: string;
  description: string;
  href: string;
  setupBullets: string[];
}

export const COMMUNITY_SETUP_AREAS: SetupArea[] = [
  {
    id: "amenities",
    title: "Amenities",
    description:
      "AI may have suggested names and hours. You still set booking rules, capacity, fees, blackout dates, and who can approve exceptions.",
    href: "/admin/community/amenities",
    setupBullets: [
      "Hours, capacity, and reservation length",
      "Guest policies and resident vs. board approvals",
      "Deposits, cleaning fees, and cancellation windows",
    ],
  },
  {
    id: "violations",
    title: "Violations & compliance",
    description:
      "Identified categories are a starting point. Each type needs cure periods, fines, escalation, and whether warnings auto-escalate.",
    href: "/admin/community/violations",
    setupBullets: [
      "Cure periods and repeat-offense rules",
      "Fine schedules and hearing / appeal workflow",
      "Photo requirements and board escalation thresholds",
    ],
  },
  {
    id: "approvals",
    title: "Approval requests",
    description:
      "ARC and architectural reviews need checklists, required documents, SLA targets, and routing when you use approvals without AI drafts.",
    href: "/admin/community/approvals",
    setupBullets: [
      "ARC vs. general request types and required attachments",
      "Reviewer roles and due dates",
      "Auto-reminders and denial / revision templates",
    ],
  },
];

export interface TemplateIdea {
  name: string;
  summary: string;
}

export interface TemplatePack {
  areaId: SetupAreaId;
  label: string;
  ideas: TemplateIdea[];
}

/** Short starter ideas — boards can adapt instead of writing from a blank page */
export const COMMUNITY_SETUP_TEMPLATE_PACKS: TemplatePack[] = [
  {
    areaId: "violations",
    label: "Common violation templates",
    ideas: [
      {
        name: "Landscaping & lawn",
        summary: "Grass height limits, weed control, tree maintenance; 10-day cure, graduated fines.",
      },
      {
        name: "Parking & vehicles",
        summary: "Assigned spaces, commercial vehicles, inoperable cars; tow authorization after notice.",
      },
      {
        name: "Pets & noise",
        summary: "Leash rules, waste pickup, quiet hours; strike-based escalation.",
      },
    ],
  },
  {
    areaId: "amenities",
    label: "Amenity starter packs",
    ideas: [
      {
        name: "Pool & spa",
        summary: "Adult swim blocks, guest limits, weather closures, party add-on fee.",
      },
      {
        name: "Clubhouse / party room",
        summary: "Deposit, cleanup checklist, alcohol policy, insurance for large events.",
      },
      {
        name: "Fitness center",
        summary: "Age limits, towel policy, equipment etiquette, after-hours access.",
      },
    ],
  },
  {
    areaId: "approvals",
    label: "Approval & ARC patterns",
    ideas: [
      {
        name: "Exterior paint & siding",
        summary: "Color deck attachment, sample photos, 30-day review SLA.",
      },
      {
        name: "Fence & landscaping changes",
        summary: "Survey or plot plan, height limits, neighbor notification step.",
      },
      {
        name: "Solar & roof projects",
        summary: "Installer license, equipment specs, roof warranty acknowledgment.",
      },
    ],
  },
];

/** Example prompts residents can use with Bonfire AI in admin to speed up configuration */
export const COMMUNITY_SETUP_AI_PROMPTS: string[] = [
  "Create violation types for landscaping, parking, and pets with cure periods, typical fines, and when to escalate to the board.",
  "Suggest amenity booking rules for our pool and gym: hours, capacity, guest limits, and cancellation policy.",
  "Draft ARC approval requirements for exterior paint, fences, and solar including required documents and review timelines.",
];
