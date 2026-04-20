"use client";

import { useCallback, useEffect, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { StepIndicator } from "@/components/ui/StepIndicator";
import { Step1Basics } from "@/components/wizard/Step1Basics";
import { Step2AI } from "@/components/wizard/Step2AI";
import { Step3Plan } from "@/components/wizard/Step3Plan";
import { Step5Invites, type ResidentInvite } from "@/components/wizard/Step5Invites";
import { Step5Review } from "@/components/wizard/Step5Review";
import { OnboardingWelcomeOverlay } from "@/components/wizard/OnboardingWelcomeOverlay";
import {
  MOCK_COMMUNITY,
  MOCK_AMENITIES,
  MOCK_VIOLATIONS,
  MOCK_RESIDENTS,
  OPTIONAL_FEATURES,
  PLANS,
  type MockResident,
  type ViolationCategory,
} from "@/lib/mock-data";
import type { RecurringPaymentMethod } from "@/lib/onboarding-types";

const STEPS = ["Community", "AI", "Plan", "Invites", "Launch"];

/** Onboarding assumes full platform access; modules are managed later in settings. */
const ONBOARDING_ALL_FEATURES = new Set(OPTIONAL_FEATURES.map((f) => f.id));

export default function StartPage() {
  const [step, setStep] = useState(0);

  // Step 1 data
  const [basics, setBasics] = useState({
    name: MOCK_COMMUNITY.name,
    city: MOCK_COMMUNITY.city,
    state: MOCK_COMMUNITY.state,
    type: MOCK_COMMUNITY.type,
    photo: null as string | null,
  });

  // Step 2 data
  const [description, setDescription] = useState(MOCK_COMMUNITY.description);
  const [amenities, setAmenities] = useState(MOCK_AMENITIES.map((a) => ({ ...a })));
  const [violations, setViolations] = useState<ViolationCategory[]>(
    MOCK_VIOLATIONS.map((v) => ({ ...v }))
  );
  /** Set when AI analysis completes; controls plan-step recommendation line only. */
  const [aiIdentifiedResidenceCount, setAiIdentifiedResidenceCount] = useState<number | null>(null);

  const handleAnalysisComplete = useCallback(() => {
    setAiIdentifiedResidenceCount(MOCK_RESIDENTS.length);
  }, []);

  // Step 3 — plan + billing on one screen
  const [plan, setPlan] = useState("firewood");
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");
  const [paymentMethod, setPaymentMethod] = useState<RecurringPaymentMethod | null>(null);

  // Invites (optional) — table empty when AI setup was skipped; seeded from mock when AI identified residents
  const [inviteResidents, setInviteResidents] = useState<MockResident[]>([]);
  const [invites, setInvites] = useState<ResidentInvite[]>([]);

  useEffect(() => {
    if (step !== 3) return;
    setInviteResidents((prev) => {
      if (prev.length > 0) return prev;
      return aiIdentifiedResidenceCount != null ? MOCK_RESIDENTS.map((r) => ({ ...r })) : [];
    });
  }, [step, aiIdentifiedResidenceCount]);

  const handlePlanSelect = (id: string) => {
    setPlan(id);
    const p = PLANS.find((x) => x.id === id);
    if (p?.priceMonthly === 0 || p?.priceMonthly == null) {
      setPaymentMethod("none");
    } else {
      setPaymentMethod(null);
    }
  };

  const next = () => setStep((s) => Math.min(s + 1, STEPS.length - 1));
  const back = () => setStep((s) => Math.max(s - 1, 0));

  return (
    <div className="min-h-screen bg-bg-base flex flex-col">
      {/* Top bar */}
      <header className="sticky top-0 z-20 border-b border-border-primary bg-white/80 backdrop-blur-sm">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3 sm:gap-6">
          <Logo size="lg" />
          <div className="flex min-w-0 flex-1 justify-end pl-2 sm:pl-4">
            <StepIndicator steps={STEPS} current={step} />
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 flex items-start justify-center py-10 px-4 sm:px-6">
        <div className="w-full max-w-3xl">
          {step === 0 && (
            <Step1Basics
              data={basics}
              onChange={(d) => setBasics((prev) => ({ ...prev, ...d }))}
              onNext={next}
            />
          )}
          {step === 1 && (
            <Step2AI
              communityName={basics.name}
              description={description}
              amenities={amenities}
              violations={violations}
              onDescriptionChange={setDescription}
              onAmenitiesChange={setAmenities}
              onViolationsChange={setViolations}
              onAnalysisComplete={handleAnalysisComplete}
              onNext={next}
              onSkip={next}
            />
          )}
          {step === 2 && (
            <Step3Plan
              selectedPlan={plan}
              billingCycle={billingCycle}
              onBillingCycleChange={setBillingCycle}
              residentCount={aiIdentifiedResidenceCount ?? MOCK_RESIDENTS.length}
              aiIdentifiedResidenceCount={aiIdentifiedResidenceCount}
              onSelect={handlePlanSelect}
              paymentMethod={paymentMethod}
              onPaymentMethodChange={setPaymentMethod}
              onNext={next}
              onBack={back}
            />
          )}
          {step === 3 && (
            <Step5Invites
              communityName={basics.name}
              residents={inviteResidents}
              onResidentsChange={setInviteResidents}
              selectedPlanId={plan}
              invites={invites}
              onInvitesChange={setInvites}
              onNext={next}
              onBack={back}
            />
          )}
          {step === 4 && (
            <Step5Review
              data={{
                ...basics,
                description,
                amenities,
                violations,
                plan,
                billingCycle,
                features: ONBOARDING_ALL_FEATURES,
                paymentMethod: paymentMethod ?? "none",
                inviteCount: invites.length,
              }}
              onBack={back}
            />
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border-primary py-4 px-6 text-center">
        <p className="text-xs text-text-secondary">
          © {new Date().getFullYear()} Bonfire Together LLC · By continuing you agree to our{" "}
          <a href="#" className="underline hover:text-text-primary">Terms of Service</a>
        </p>
      </footer>

      <OnboardingWelcomeOverlay />
    </div>
  );
}
