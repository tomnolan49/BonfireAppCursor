"use client";

import { useEffect, useState } from "react";
import { Check, Users, CreditCard, Landmark, ChevronDown, User } from "lucide-react";
import {
  PLANS,
  CORE_FEATURES,
  OPTIONAL_FEATURES,
  formatPlanPriceShort,
} from "@/lib/mock-data";
import type { RecurringPaymentMethod } from "@/lib/onboarding-types";

interface Step3Props {
  selectedPlan: string;
  billingCycle: "monthly" | "yearly";
  onBillingCycleChange: (cycle: "monthly" | "yearly") => void;
  /** Used for plan capacity / “Recommended” on rows (AI count when known, else mock length). */
  residentCount: number;
  /** When set, user completed AI analysis — show size recommendation next to billing toggle. */
  aiIdentifiedResidenceCount: number | null;
  onSelect: (id: string) => void;
  paymentMethod: RecurringPaymentMethod | null;
  onPaymentMethodChange: (m: RecurringPaymentMethod | null) => void;
  onNext: () => void;
  onBack: () => void;
}

export function Step3Plan({
  selectedPlan,
  billingCycle,
  onBillingCycleChange,
  residentCount,
  aiIdentifiedResidenceCount,
  onSelect,
  paymentMethod,
  onPaymentMethodChange,
  onNext,
  onBack,
}: Step3Props) {
  const selectablePlans = PLANS.filter((p) => p.id !== "enterprise");
  const recommendedPlanId =
    selectablePlans.find((p) => p.userMax !== null && p.userMax >= residentCount)?.id ?? null;

  const aiRecommendedPlanId =
    aiIdentifiedResidenceCount != null && aiIdentifiedResidenceCount > 0
      ? selectablePlans.find((p) => p.userMax !== null && p.userMax >= aiIdentifiedResidenceCount)?.id ?? null
      : null;

  const showAiRecommendation = aiRecommendedPlanId != null;
  const aiRecommendedName = PLANS.find((p) => p.id === aiRecommendedPlanId)?.name;

  const selectedPlanMeta = PLANS.find((p) => p.id === selectedPlan);
  const selectedIsPaid =
    selectedPlanMeta != null &&
    selectedPlanMeta.priceMonthly != null &&
    selectedPlanMeta.priceMonthly > 0;

  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [achName, setAchName] = useState("");
  const [achRouting, setAchRouting] = useState("");
  const [achAccount, setAchAccount] = useState("");
  const [billingDisclaimerAccepted, setBillingDisclaimerAccepted] = useState(false);

  useEffect(() => {
    setBillingDisclaimerAccepted(false);
  }, [paymentMethod, selectedPlan, billingCycle]);

  function fillSampleBillingDetails() {
    setCardName("Alex Rivera");
    setCardNumber("4242 4242 4242 4242");
    setCardExpiry("12 / 28");
    setCardCvv("424");
    setAchName("Alex Rivera");
    setAchRouting("110000000");
    setAchAccount("000123456789");
  }

  const billingScheduleLabel = billingCycle === "yearly" ? "yearly" : "monthly";

  const billingDisclaimerFooter = (
    <div className="border-t border-border-primary bg-cypress/[0.04] px-4 py-3 sm:px-5">
      <label className="flex cursor-pointer items-start gap-3 text-left">
        <input
          type="checkbox"
          checked={billingDisclaimerAccepted}
          onChange={(e) => setBillingDisclaimerAccepted(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 rounded border-border-primary accent-cypress focus:outline-none focus-visible:ring-2 focus-visible:ring-cypress/35 focus-visible:ring-offset-2 focus-visible:ring-offset-white"
        />
        <span className="text-xs leading-relaxed text-text-secondary">
          I understand I have a <span className="font-semibold text-text-primary">14-day free trial</span>, I
          won&apos;t be charged until after those 14 days, and I&apos;ll be billed on a recurring{" "}
          <span className="font-semibold text-text-primary">{billingScheduleLabel}</span> basis (matching the billing
          option I selected above).
        </span>
      </label>
    </div>
  );

  const whatYouGet = (
    <div className="rounded-2xl border border-cypress/20 bg-gradient-to-b from-cypress/[0.06] to-white px-4 py-4">
      <h3 className="text-base font-bold text-text-primary">What you get</h3>
      <p className="text-xs text-text-secondary mt-1 leading-relaxed">
        Full platform on your plan — turn sections on anytime in settings.
      </p>
      <ul className="mt-3 flex flex-col gap-1.5 text-xs font-medium text-text-primary">
        {[...CORE_FEATURES, ...OPTIONAL_FEATURES].map((f) => (
          <li key={f.id} className="flex w-full items-center gap-2">
            <Check size={12} className="text-cypress flex-shrink-0" aria-hidden />
            <span>{f.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <div className="animate-fade-up space-y-5">
      <div>
        <h2 className="text-2xl font-bold text-text-primary">Plan &amp; billing</h2>
        <p className="mt-1.5 text-text-secondary">
          Choose a subscription plan, all come with a 14-day trial.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-4">
        <div
          className="inline-flex shrink-0 rounded-xl border border-border-primary bg-gray-lightest p-1"
          role="group"
          aria-label="Billing cycle"
        >
          <button
            type="button"
            onClick={() => onBillingCycleChange("monthly")}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              billingCycle === "monthly"
                ? "bg-white text-text-primary shadow-sm"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => onBillingCycleChange("yearly")}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
              billingCycle === "yearly"
                ? "bg-white text-text-primary shadow-sm"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            Yearly <span className="text-cypress font-bold">10% off</span>
          </button>
        </div>
        {showAiRecommendation && aiRecommendedName && (
          <p className="text-sm text-text-secondary sm:text-right sm:max-w-[20rem] sm:flex-1">
            <span className="font-semibold text-text-primary">{aiRecommendedName}</span> is recommended for your
            community size.
          </p>
        )}
      </div>

      <div className="flex flex-col gap-5 lg:grid lg:grid-cols-[minmax(0,1fr)_17.5rem] lg:items-start lg:gap-6">
        {/* Plans + enterprise note; "What you get" aligns with first plan row on large screens */}
        <div className="order-1 space-y-4">
          <div className="space-y-2">
            {selectablePlans.map((plan) => {
              const isSelected = selectedPlan === plan.id;
              const isRecommended = recommendedPlanId !== null && plan.id === recommendedPlanId;
              const fits = plan.userMax !== null && plan.userMax >= residentCount;

              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => onSelect(plan.id)}
                  className={`flex w-full gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition-all duration-200 sm:gap-4 sm:px-5 sm:py-4 ${
                    isSelected
                      ? "border-cypress bg-cypress/5 shadow-card"
                      : "border-border-primary bg-white hover:border-cypress/40 hover:bg-gray-lightest/30"
                  }`}
                >
                  <div
                    className={`mt-1.5 h-4 w-4 shrink-0 rounded-full border-2 flex items-center justify-center transition-colors ${
                      isSelected ? "border-cypress" : "border-gray-medium"
                    }`}
                  >
                    {isSelected && <div className="h-2 w-2 rounded-full bg-cypress" />}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className={`text-sm font-bold ${isSelected ? "text-cypress" : "text-text-primary"}`}>
                        {plan.name}
                      </span>
                      {isRecommended && (
                        <span className="inline-flex shrink-0 text-[10px] font-bold uppercase tracking-wide bg-cypress text-white px-2 py-0.5 rounded-lg">
                          Recommended
                        </span>
                      )}
                    </div>
                    <div
                      className={`mt-1 flex items-center gap-1.5 text-xs font-normal sm:text-sm ${
                        fits ? (isSelected ? "text-cypress" : "text-text-primary") : "text-text-secondary line-through"
                      }`}
                    >
                      <Users size={13} className="shrink-0 opacity-80" aria-hidden />
                      <span>{plan.users}</span>
                    </div>
                  </div>

                  <div className="shrink-0 self-center text-right">
                    {plan.priceMonthly === null ? (
                      <span className="text-sm font-bold text-text-secondary">—</span>
                    ) : plan.priceMonthly === 0 ? (
                      <span className="text-base font-bold text-text-primary">Free</span>
                    ) : (
                      <span className={`text-base font-bold tabular-nums ${isSelected ? "text-cypress" : "text-text-primary"}`}>
                        {billingCycle === "yearly"
                          ? `${formatPlanPriceShort(plan, "yearly")}/mo`
                          : `${formatPlanPriceShort(plan, "monthly")}/mo`}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-xl bg-gray-lightest border border-border-primary px-4 py-3">
            <p className="text-sm text-text-secondary">
              Have more than 500 residences or multiple communities?{" "}
              <a href="mailto:hello@bonfire.community" className="text-cypress font-semibold hover:underline">
                Contact us
              </a>{" "}
              for large or multi-community pricing.
            </p>
          </div>
        </div>

        <div className="order-2 lg:sticky lg:top-24">
          <details className="group rounded-2xl border border-border-primary bg-white lg:hidden [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-4 py-3 text-sm font-bold text-text-primary">
              <span>What you get</span>
              <ChevronDown
                size={18}
                className="text-text-secondary transition-transform group-open:rotate-180"
                aria-hidden
              />
            </summary>
            <div className="border-t border-border-primary px-2 pb-3 pt-1">{whatYouGet}</div>
          </details>
          <div className="hidden lg:block">{whatYouGet}</div>
        </div>
      </div>

      {selectedIsPaid && (
        <div className="space-y-4 border-t border-border-primary pt-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
            <h3 className="text-lg font-bold text-text-primary">Recurring billing method</h3>
            <p className="text-xs text-text-secondary sm:max-w-[14rem] sm:text-right">
              Preview only — pick card or bank and continue. Fields are optional.
            </p>
          </div>
          <button
            type="button"
            onClick={fillSampleBillingDetails}
            className="text-left text-xs font-semibold text-cypress hover:underline sm:text-sm"
          >
            Fill sample payment details
          </button>
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onPaymentMethodChange("card")}
              className={`rounded-2xl border-2 px-4 py-3.5 text-left transition-all duration-200 ${
                paymentMethod === "card"
                  ? "border-cypress bg-cypress/5 shadow-card"
                  : "border-border-primary bg-white hover:border-cypress/40 hover:bg-gray-lightest/30"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl ${
                    paymentMethod === "card" ? "bg-cypress text-white" : "bg-gray-lightest text-text-secondary"
                  }`}
                >
                  <CreditCard size={20} aria-hidden />
                </div>
                <p className="font-bold text-text-primary">Credit or debit card</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onPaymentMethodChange("ach")}
              className={`rounded-2xl border-2 px-4 py-3.5 text-left transition-all duration-200 ${
                paymentMethod === "ach"
                  ? "border-cypress bg-cypress/5 shadow-card"
                  : "border-border-primary bg-white hover:border-cypress/40 hover:bg-gray-lightest/30"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl ${
                    paymentMethod === "ach" ? "bg-cypress text-white" : "bg-gray-lightest text-text-secondary"
                  }`}
                >
                  <Landmark size={20} aria-hidden />
                </div>
                <p className="font-bold text-text-primary">Bank account (ACH)</p>
              </div>
            </button>
          </div>

          {paymentMethod === "card" && (
            <div className="overflow-hidden rounded-2xl border-2 border-cypress/25 bg-white shadow-[0_12px_40px_-16px_rgba(15,77,60,0.25)]">
              <div className="flex h-12 items-center bg-gradient-to-r from-cypress via-[#0e6b52] to-slate-800 px-4">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/90">Card details</span>
              </div>
              <div className="bg-gradient-to-b from-cypress/[0.07] via-white to-white">
                <div className="space-y-3 px-4 pb-3 pt-4 sm:px-5 sm:pb-4 sm:pt-5">
                <label className="block">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-text-secondary">Name on card</span>
                  <div className="relative mt-1.5">
                    <User
                      size={16}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
                      aria-hidden
                    />
                    <input
                      className="input w-full py-2.5 pl-10 pr-3 text-sm shadow-sm transition-shadow focus:shadow-md"
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      autoComplete="cc-name"
                      placeholder="Jordan Lee"
                    />
                  </div>
                </label>
                <label className="block">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-text-secondary">Card number</span>
                  <div className="relative mt-1.5">
                    <CreditCard
                      size={16}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
                      aria-hidden
                    />
                    <input
                      className="input w-full py-2.5 pl-10 pr-3 text-sm font-mono tracking-wide shadow-sm transition-shadow focus:shadow-md"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      inputMode="numeric"
                      autoComplete="cc-number"
                      placeholder="4242 4242 4242 4242"
                    />
                  </div>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-text-secondary">Expires</span>
                    <input
                      className="input mt-1.5 w-full py-2.5 px-3 text-sm font-mono shadow-sm transition-shadow focus:shadow-md"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      autoComplete="cc-exp"
                      placeholder="MM / YY"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-text-secondary">CVC</span>
                    <input
                      className="input mt-1.5 w-full py-2.5 px-3 text-sm font-mono shadow-sm transition-shadow focus:shadow-md"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      inputMode="numeric"
                      autoComplete="cc-csc"
                      placeholder="123"
                    />
                  </label>
                </div>
                </div>
                {billingDisclaimerFooter}
              </div>
            </div>
          )}

          {paymentMethod === "ach" && (
            <div className="overflow-hidden rounded-2xl border-2 border-cypress/25 bg-white shadow-[0_12px_40px_-16px_rgba(15,77,60,0.25)]">
              <div className="flex h-12 items-center bg-gradient-to-r from-cypress via-[#0e6b52] to-slate-800 px-4">
                <span className="text-[11px] font-bold tracking-[0.18em] text-white/90">BANK ACCOUNT (ACH)</span>
              </div>
              <div className="bg-gradient-to-b from-cypress/[0.07] via-white to-white">
                <div className="space-y-3 px-4 pb-3 pt-4 sm:px-5 sm:pb-4 sm:pt-5">
                <label className="block">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-text-secondary">Name on account</span>
                  <div className="relative mt-1.5">
                    <User
                      size={16}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
                      aria-hidden
                    />
                    <input
                      className="input w-full py-2.5 pl-10 pr-3 text-sm shadow-sm transition-shadow focus:shadow-md"
                      value={achName}
                      onChange={(e) => setAchName(e.target.value)}
                      autoComplete="name"
                      placeholder="Jordan Lee"
                    />
                  </div>
                </label>
                <label className="block">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-text-secondary">Routing number</span>
                  <div className="relative mt-1.5">
                    <Landmark
                      size={16}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
                      aria-hidden
                    />
                    <input
                      className="input w-full py-2.5 pl-10 pr-3 font-mono text-sm tracking-wider shadow-sm transition-shadow focus:shadow-md"
                      value={achRouting}
                      onChange={(e) => setAchRouting(e.target.value)}
                      inputMode="numeric"
                      autoComplete="off"
                      placeholder="110000000"
                    />
                  </div>
                </label>
                <label className="block">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-text-secondary">Account number</span>
                  <input
                    className="input mt-1.5 w-full py-2.5 px-3 font-mono text-sm tracking-wide shadow-sm transition-shadow focus:shadow-md"
                    value={achAccount}
                    onChange={(e) => setAchAccount(e.target.value)}
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="000123456789"
                  />
                </label>
                </div>
                {billingDisclaimerFooter}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="flex justify-between pt-2">
        <button type="button" onClick={onBack} className="btn-secondary">
          Back
        </button>
        <button
          type="button"
          onClick={() => {
            if (!selectedPlan) return;
            if (selectedIsPaid) {
              if (paymentMethod !== "card" && paymentMethod !== "ach") return;
              if (!billingDisclaimerAccepted) return;
            } else {
              onPaymentMethodChange("none");
            }
            onNext();
          }}
          disabled={
            !selectedPlan ||
            (selectedIsPaid &&
              (paymentMethod !== "card" && paymentMethod !== "ach" ? true : !billingDisclaimerAccepted))
          }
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
