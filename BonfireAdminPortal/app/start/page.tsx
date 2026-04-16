"use client";

import { useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { StepIndicator } from "@/components/ui/StepIndicator";
import { Step1Basics } from "@/components/wizard/Step1Basics";
import { Step2AI } from "@/components/wizard/Step2AI";
import { Step3Plan } from "@/components/wizard/Step3Plan";
import { Step5Invites, type ResidentInvite } from "@/components/wizard/Step5Invites";
import { Step5Review } from "@/components/wizard/Step5Review";
import {
  MOCK_COMMUNITY,
  MOCK_AMENITIES,
  MOCK_VIOLATIONS,
  MOCK_RESIDENTS,
  OPTIONAL_FEATURES,
  type ViolationCategory,
} from "@/lib/mock-data";

const STEPS = ["Community", "AI Setup", "Plan & Features", "Invites", "Launch"];

export default function StartPage() {
  const [step, setStep] = useState(0);

  // Step 1 data
  const [basics, setBasics] = useState({
    name: MOCK_COMMUNITY.name,
    city: MOCK_COMMUNITY.city,
    state: MOCK_COMMUNITY.state,
    zip: MOCK_COMMUNITY.zip,
    type: MOCK_COMMUNITY.type,
    photo: null as string | null,
  });

  // Step 2 data
  const [description, setDescription] = useState(MOCK_COMMUNITY.description);
  const [amenities, setAmenities] = useState(MOCK_AMENITIES.map((a) => ({ ...a })));
  const [violations, setViolations] = useState<ViolationCategory[]>(
    MOCK_VIOLATIONS.map((v) => ({ ...v }))
  );

  // Step 3 data — plan + features combined
  const [plan, setPlan] = useState("community");
  const [enabledFeatures, setEnabledFeatures] = useState<Set<string>>(
    new Set(OPTIONAL_FEATURES.filter((_, i) => i < 4).map((f) => f.id))
  );

  // Step 4 data — invites
  const [invites, setInvites] = useState<ResidentInvite[]>(
    MOCK_RESIDENTS.map((r) => ({
      residentId: r.id,
      method: r.email ? "email" : "sms",
      role: r.role as ResidentInvite["role"],
    }))
  );

  const toggleFeature = (id: string) => {
    setEnabledFeatures((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const next = () => setStep((s) => Math.min(s + 1, STEPS.length - 1));
  const back = () => setStep((s) => Math.max(s - 1, 0));

  return (
    <div className="min-h-screen bg-bg-base flex flex-col">
      {/* Top bar */}
      <header className="sticky top-0 z-20 border-b border-border-primary bg-white/80 backdrop-blur-sm">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          <Logo size="lg" />
          <div className="flex">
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
              onNext={next}
              onSkip={next}
            />
          )}
          {step === 2 && (
            <Step3Plan
              selectedPlan={plan}
              residentCount={MOCK_RESIDENTS.length}
              enabledFeatures={enabledFeatures}
              onSelect={setPlan}
              onToggle={toggleFeature}
              onNext={next}
              onBack={back}
            />
          )}
          {step === 3 && (
            <Step5Invites
              residents={MOCK_RESIDENTS}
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
                features: enabledFeatures,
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
    </div>
  );
}
