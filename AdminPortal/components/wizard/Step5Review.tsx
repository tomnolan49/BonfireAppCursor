"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, MapPin, Users, Check, Zap, Loader2, CheckCircle2 } from "lucide-react";
import { PLANS, formatPlanPriceLine } from "@/lib/mock-data";
import type { ViolationCategory } from "@/lib/mock-data";
import type { RecurringPaymentMethod } from "@/lib/onboarding-types";
import { ADMIN_DESKTOP_HINT_SESSION_KEY } from "@/components/dashboard/AdminDesktopHintOverlay";

interface WizardData {
  name: string;
  city: string;
  state: string;
  type: string;
  photo: string | null;
  description: string;
  amenities: { id: string; name: string; enabled: boolean }[];
  violations: ViolationCategory[];
  plan: string;
  billingCycle: "monthly" | "yearly";
  features: Set<string>;
  paymentMethod: RecurringPaymentMethod;
  /** Number of residences queued for invite (0 = skipped / none yet). */
  inviteCount: number;
}

interface Step5Props {
  data: WizardData;
  onBack: () => void;
}

type LaunchPhase = "idle" | "creating" | "done";

const CREATION_STEPS = [
  "Creating your community workspace…",
  "Configuring AI assistant…",
  "Setting up resident portal…",
  "Applying your community settings…",
  "Preparing your dashboard…",
  "All done!",
];

export function Step5Review({ data, onBack }: Step5Props) {
  const router = useRouter();
  const [phase, setPhase] = useState<LaunchPhase>("idle");
  const [creationStep, setCreationStep] = useState(0);

  const plan = PLANS.find((p) => p.id === data.plan);
  const isPaidPlan = plan != null && plan.priceMonthly != null && plan.priceMonthly > 0;
  const paymentLabel =
    data.paymentMethod === "card"
      ? "Credit or debit card"
      : data.paymentMethod === "ach"
        ? "Bank account (ACH)"
        : "No subscription charge";

  const handleLaunch = async () => {
    setPhase("creating");
    for (let i = 0; i < CREATION_STEPS.length; i++) {
      await new Promise((r) => setTimeout(r, 900));
      setCreationStep(i + 1);
    }
    setPhase("done");
    setTimeout(() => {
      try {
        sessionStorage.setItem(ADMIN_DESKTOP_HINT_SESSION_KEY, "1");
      } catch {
        /* ignore */
      }
      router.push("/admin");
    }, 1200);
  };

  if (phase === "creating" || phase === "done") {
    return (
      <div className="animate-fade-up flex flex-col items-center justify-center py-12 space-y-6 text-center">
        <div className="relative">
          <div className="w-20 h-20 rounded-full bg-cypress/10 flex items-center justify-center">
            {phase === "done" ? (
              <CheckCircle2 size={40} className="text-cypress animate-fade-in" />
            ) : (
              <Loader2 size={36} className="text-cypress animate-spin" />
            )}
          </div>
          {phase === "creating" && (
            <div className="absolute inset-0 rounded-full border-4 border-cypress/20 animate-ping" />
          )}
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-text-primary">
            {phase === "done" ? "Your community is ready! 🎉" : "Creating your community…"}
          </h2>
          <p className="text-text-secondary">
            {phase === "done"
              ? "Redirecting you to your Bonfire dashboard…"
              : CREATION_STEPS[Math.min(creationStep, CREATION_STEPS.length - 1)]}
          </p>
        </div>

        {/* Progress steps */}
        <div className="w-full max-w-sm space-y-2 text-left">
          {CREATION_STEPS.slice(0, -1).map((step, i) => (
            <div key={i} className={`flex items-center gap-3 text-sm transition-all duration-300 ${i < creationStep ? "text-text-primary" : "text-text-secondary"}`}>
              <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${i < creationStep ? "bg-cypress" : "bg-gray-light"}`}>
                {i < creationStep ? (
                  <Check size={11} className="text-white" />
                ) : (
                  <div className="w-2 h-2 rounded-full bg-gray-medium" />
                )}
              </div>
              {step}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-up space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-text-primary">Review &amp; launch</h2>
        <p className="mt-1 text-sm text-text-secondary">Quick check — then create your community.</p>
      </div>

      <div className="card divide-y divide-border-primary overflow-hidden">
        <div className="flex items-start gap-4 p-5">
          {data.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={data.photo} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover" />
          ) : (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-cypress/10">
              <Building2 size={26} className="text-cypress" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h3 className="text-lg font-bold text-text-primary">{data.name || "My Community"}</h3>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-text-secondary">
              <span className="inline-flex items-center gap-1">
                <MapPin size={13} className="shrink-0" aria-hidden />
                {[data.city, data.state].filter(Boolean).join(", ") || "Location not set"}
              </span>
              <span className="text-border-primary">·</span>
              <span className="badge bg-cypress/10 text-xs font-semibold text-cypress">{data.type}</span>
            </div>
            {data.inviteCount > 0 && (
              <p className="mt-2 text-xs text-text-secondary">
                {data.inviteCount} invite{data.inviteCount === 1 ? "" : "s"} queued — you can change this later in
                the directory.
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-text-secondary">Plan</p>
            {plan && (
              <>
                <p className="mt-1 text-base font-bold text-text-primary">{plan.name}</p>
                <p className="text-sm font-semibold text-cypress">{formatPlanPriceLine(plan, data.billingCycle)}</p>
              </>
            )}
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-text-secondary">After trial</p>
            <p className="mt-1 text-base font-bold text-text-primary">{paymentLabel}</p>
            <p className="mt-0.5 text-xs text-text-secondary">
              {isPaidPlan
                ? "This is how you’ll be billed when the trial ends (unless you cancel)."
                : "No paid subscription for this plan."}
            </p>
          </div>
        </div>

        <div className="flex gap-3 bg-bonfire/[0.06] p-4">
          <Zap size={18} className="mt-0.5 shrink-0 text-bonfire" aria-hidden />
          <p className="text-sm leading-relaxed text-text-secondary">
            {isPaidPlan && (data.paymentMethod === "card" || data.paymentMethod === "ach") ? (
              <>
                <span className="font-semibold text-text-primary">14-day free trial.</span> Nothing charged today.
                After day 14, your {data.billingCycle === "yearly" ? "annual" : "monthly"} price bills to this{" "}
                {data.paymentMethod === "card" ? "card" : "bank account"} unless you cancel first. Change or cancel
                anytime in settings.
              </>
            ) : (
              <>
                <span className="font-semibold text-text-primary">{plan?.name ?? "This plan"} has no platform fee</span>{" "}
                for your size. You can upgrade later if you need more.
              </>
            )}
          </p>
        </div>
      </div>

      <div className="flex justify-between pt-1">
        <button type="button" onClick={onBack} className="btn-secondary">
          Back
        </button>
        <button
          type="button"
          onClick={handleLaunch}
          className="btn-primary px-8 py-3 text-base bg-bonfire hover:bg-bonfire/90"
          style={{ backgroundColor: "#ff5f45" }}
        >
          <Users size={16} />
          Create My Bonfire Community
        </button>
      </div>
    </div>
  );
}
