"use client";

import { Check, Lock, Users, Zap, Info } from "lucide-react";
import { BonfireToggle } from "@/components/ui/BonfireToggle";
import { PLANS, CORE_FEATURES, OPTIONAL_FEATURES } from "@/lib/mock-data";

interface Step3Props {
  selectedPlan: string;
  residentCount: number;
  enabledFeatures: Set<string>;
  onSelect: (id: string) => void;
  onToggle: (id: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export function Step3Plan({
  selectedPlan,
  residentCount,
  enabledFeatures,
  onSelect,
  onToggle,
  onNext,
  onBack,
}: Step3Props) {
  const recommendedPlanId = PLANS.find(
    (p) => p.userMax === null || p.userMax >= residentCount
  )?.id ?? "enterprise";

  const selectedPlanData = PLANS.find((p) => p.id === selectedPlan);

  return (
    <div className="animate-fade-up space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-text-primary">Plan &amp; features</h2>
        <p className="mt-1.5 text-text-secondary">
          All plans include every feature — your plan determines how many residents can join.
        </p>
      </div>

      {/* AI resident count banner */}
      <div className="rounded-xl border border-cypress/25 bg-cypress/5 px-4 py-3 flex items-center gap-3">
        <Info size={13} className="text-cypress flex-shrink-0" />
        <p className="text-sm text-text-secondary">
          Bonfire AI found{" "}
          <span className="font-bold text-cypress">{residentCount} residents</span>{" "}
          in your documents —{" "}
          <span className="font-semibold text-text-primary">
            {PLANS.find((p) => p.id === recommendedPlanId)?.name}
          </span>{" "}
          is recommended for your community size.
        </p>
      </div>

      {/* Plan selection — horizontal row */}
      <div className="space-y-2">
        {PLANS.map((plan) => {
          const isSelected = selectedPlan === plan.id;
          const isRecommended = plan.id === recommendedPlanId;
          const fits = plan.userMax === null || plan.userMax >= residentCount;

          return (
            <button
              key={plan.id}
              type="button"
              onClick={() => onSelect(plan.id)}
              className={`w-full flex items-center gap-4 rounded-2xl border-2 px-5 py-4 text-left transition-all duration-200 ${
                isSelected
                  ? "border-cypress bg-cypress/5 shadow-card"
                  : "border-border-primary bg-white hover:border-cypress/40 hover:bg-gray-lightest/30"
              }`}
            >
              {/* Radio dot */}
              <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${
                isSelected ? "border-cypress" : "border-gray-medium"
              }`}>
                {isSelected && <div className="w-2 h-2 rounded-full bg-cypress" />}
              </div>

              {/* Plan name + price */}
              <div className="w-32 flex-shrink-0">
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-bold ${isSelected ? "text-cypress" : "text-text-primary"}`}>
                    {plan.name}
                  </span>
                  {isRecommended && (
                    <span className="text-[10px] font-bold bg-cypress text-white px-1.5 py-0.5 rounded-lg">
                      Recommended
                    </span>
                  )}
                </div>
                <p className={`text-xs mt-0.5 ${isSelected ? "text-cypress/70" : "text-text-secondary"}`}>
                  {plan.price === null
                    ? "Contact sales"
                    : plan.price === 0
                    ? "Free forever"
                    : `$${plan.price} / mo`}
                </p>
              </div>

              {/* User capacity */}
              <div className={`flex items-center gap-1.5 w-36 flex-shrink-0 text-sm font-semibold ${
                fits ? (isSelected ? "text-cypress" : "text-text-primary") : "text-text-secondary line-through"
              }`}>
                <Users size={13} className="flex-shrink-0" />
                {plan.users}
              </div>

              {/* Key differentiator */}
              <p className="flex-1 text-xs text-text-secondary hidden sm:block leading-relaxed">
                {plan.features[plan.features.length - 1]}
                {!fits && (
                  <span className="ml-2 text-bonfire font-medium not-italic">
                    · Too small for {residentCount} residents
                  </span>
                )}
              </p>

              {/* Price (large, right-aligned) */}
              <div className="text-right flex-shrink-0 w-16 hidden md:block">
                {plan.price === null ? (
                  <span className="text-sm font-bold text-text-secondary">—</span>
                ) : plan.price === 0 ? (
                  <span className="text-base font-bold text-text-primary">Free</span>
                ) : (
                  <span className={`text-base font-bold ${isSelected ? "text-cypress" : "text-text-primary"}`}>
                    ${plan.price}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Contact sales note */}
      <div className="flex items-center gap-2.5 rounded-xl bg-gray-lightest border border-border-primary px-4 py-3">
        <Zap size={14} className="text-bonfire flex-shrink-0" />
        <p className="text-sm text-text-secondary">
          14-day free trial on all plans.{" "}
          <a href="mailto:hello@bonfire.community" className="text-cypress font-semibold hover:underline">
            Contact us
          </a>{" "}
          for enterprise pricing or custom contracts.
        </p>
      </div>

      {/* Divider */}
      <div className="border-t border-border-primary" />

      {/* Features header */}
      <div>
        <h3 className="text-lg font-bold text-text-primary">App features</h3>
        <p className="text-sm text-text-secondary mt-1">
          Core features are always on. Toggle optional modules to enable them at launch — you can change these anytime.
        </p>
      </div>

      {/* Core features */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Lock size={12} className="text-cypress" />
          <span className="text-xs font-bold text-text-secondary uppercase tracking-wider">Always included</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {CORE_FEATURES.map((f) => (
            <div
              key={f.id}
              className="flex items-center gap-2.5 rounded-xl border border-cypress/20 bg-cypress/5 px-3 py-2.5"
            >
              <div className="w-4 h-4 rounded-full bg-cypress flex items-center justify-center flex-shrink-0">
                <Check size={9} className="text-white" />
              </div>
              <span className="text-xs font-semibold text-text-primary leading-tight">{f.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Optional features */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs font-bold text-text-secondary uppercase tracking-wider">Optional modules</span>
          <span className="text-[10px] font-semibold bg-gray-lightest text-text-secondary border border-border-primary px-2 py-0.5 rounded-lg">
            Toggle to enable
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {OPTIONAL_FEATURES.map((f) => {
            const enabled = enabledFeatures.has(f.id);
            return (
              <div
                key={f.id}
                onClick={() => onToggle(f.id)}
                className={`flex items-center gap-3 rounded-xl border px-4 py-3 cursor-pointer transition-all duration-200 ${
                  enabled
                    ? "border-cypress/40 bg-cypress/5"
                    : "border-border-primary bg-white hover:bg-gray-lightest/50 hover:border-cypress/30"
                }`}
              >
                <BonfireToggle
                  checked={enabled}
                  onChange={() => onToggle(f.id)}
                  label={f.name}
                />
                <div className="min-w-0">
                  <p className={`text-sm font-semibold truncate ${enabled ? "text-text-primary" : "text-text-secondary"}`}>
                    {f.name}
                  </p>
                  <p className="text-xs text-text-secondary truncate mt-0.5">{f.description}</p>
                </div>
              </div>
            );
          })}
        </div>
        <p className="text-xs text-text-secondary mt-3">
          Optional modules can be enabled or disabled anytime from admin settings.
        </p>
      </div>

      {/* Actions */}
      <div className="flex justify-between pt-2">
        <button type="button" onClick={onBack} className="btn-secondary">
          Back
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={!selectedPlan}
          className="btn-primary px-8 py-3 text-base"
        >
          Continue
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}
