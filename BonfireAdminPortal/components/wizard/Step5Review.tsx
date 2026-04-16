"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2, MapPin, Users, Check, Zap, Loader2, CheckCircle2
} from "lucide-react";
import { PLANS, CORE_FEATURES, OPTIONAL_FEATURES } from "@/lib/mock-data";
import type { ViolationCategory } from "@/lib/mock-data";

interface WizardData {
  name: string;
  city: string;
  state: string;
  zip: string;
  type: string;
  photo: string | null;
  description: string;
  amenities: { id: string; name: string; enabled: boolean }[];
  violations: ViolationCategory[];
  plan: string;
  features: Set<string>;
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
  "Importing amenities and rules…",
  "Preparing your dashboard…",
  "All done!",
];

export function Step5Review({ data, onBack }: Step5Props) {
  const router = useRouter();
  const [phase, setPhase] = useState<LaunchPhase>("idle");
  const [creationStep, setCreationStep] = useState(0);

  const plan = PLANS.find((p) => p.id === data.plan);
  const enabledOptional = OPTIONAL_FEATURES.filter((f) => data.features.has(f.id));

  const handleLaunch = async () => {
    setPhase("creating");
    for (let i = 0; i < CREATION_STEPS.length; i++) {
      await new Promise((r) => setTimeout(r, 900));
      setCreationStep(i + 1);
    }
    setPhase("done");
    setTimeout(() => router.push("/admin"), 1200);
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
    <div className="animate-fade-up space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-text-primary">Review &amp; launch</h2>
        <p className="mt-1.5 text-text-secondary">
          Everything looks great. Review your setup and create your community.
        </p>
      </div>

      {/* Community summary card */}
      <div className="card p-5 space-y-4">
        <div className="flex items-center gap-4">
          {data.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={data.photo} alt="" className="w-14 h-14 rounded-xl object-cover" />
          ) : (
            <div className="w-14 h-14 rounded-xl bg-cypress/10 flex items-center justify-center">
              <Building2 size={26} className="text-cypress" />
            </div>
          )}
          <div>
            <h3 className="text-lg font-bold text-text-primary">{data.name || "My Community"}</h3>
            <div className="flex items-center gap-1.5 text-sm text-text-secondary mt-0.5">
              <MapPin size={13} />
              {[data.city, data.state, data.zip].filter(Boolean).join(", ") || "Location not set"}
            </div>
            <span className="mt-1 badge bg-cypress/10 text-cypress text-xs">{data.type}</span>
          </div>
        </div>

        {data.description && (
          <p className="text-sm text-text-secondary border-t border-border-primary pt-4 leading-relaxed">
            {data.description.slice(0, 220)}…
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Plan */}
        <div className="card p-4">
          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">Plan</p>
          {plan && (
            <div>
              <p className="text-base font-bold text-text-primary">{plan.name}</p>
              <p className="text-sm text-cypress font-semibold">{plan.priceLabel}</p>
              <p className="text-xs text-text-secondary mt-1">{plan.users}</p>
            </div>
          )}
        </div>

        {/* Amenities */}
        <div className="card p-4">
          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">Amenities</p>
          <p className="text-base font-bold text-text-primary">
            {data.amenities.filter((a) => a.enabled).length}
          </p>
          <p className="text-xs text-text-secondary mt-1">
            {data.amenities
              .filter((a) => a.enabled)
              .slice(0, 3)
              .map((a) => a.name)
              .join(", ")}
            {data.amenities.filter((a) => a.enabled).length > 3 && " & more"}
          </p>
        </div>

        {/* Features */}
        <div className="card p-4">
          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-2">Features</p>
          <p className="text-base font-bold text-text-primary">
            {CORE_FEATURES.length + enabledOptional.length}
          </p>
          <p className="text-xs text-text-secondary mt-1">
            {CORE_FEATURES.length} core + {enabledOptional.length} optional
          </p>
        </div>
      </div>

      {/* Features list */}
      <div className="card p-5">
        <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3">Enabled features</p>
        <div className="flex flex-wrap gap-2">
          {CORE_FEATURES.map((f) => (
            <span key={f.id} className="flex items-center gap-1.5 rounded-full bg-cypress/10 text-cypress text-xs font-semibold px-3 py-1">
              <Check size={11} />
              {f.name}
            </span>
          ))}
          {enabledOptional.map((f) => (
            <span key={f.id} className="flex items-center gap-1.5 rounded-full bg-cypress/10 text-cypress text-xs font-semibold px-3 py-1">
              <Check size={11} />
              {f.name}
            </span>
          ))}
        </div>
      </div>

      <div className="rounded-xl bg-bonfire/5 border border-bonfire/20 p-4 flex items-center gap-3">
        <Zap size={16} className="text-bonfire flex-shrink-0" />
        <p className="text-sm text-text-secondary">
          <span className="font-semibold text-text-primary">You&apos;re starting a 14-day free trial.</span>{" "}
          No credit card required. You can upgrade or cancel anytime from settings.
        </p>
      </div>

      <div className="flex justify-between pt-2">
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
