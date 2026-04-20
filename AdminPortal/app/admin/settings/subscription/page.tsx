"use client";

import { useState } from "react";
import { Topbar } from "@/components/dashboard/Topbar";
import { PLANS, formatPlanPriceLine, PLAN_YEARLY_DISCOUNT } from "@/lib/mock-data";
import { Check, X } from "lucide-react";
import { ToastBanner } from "@/components/ui/ToastBanner";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

export default function SubscriptionPage() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");
  const [currentId, setCurrentId] = useState("firewood");
  const [changeOpen, setChangeOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [switchTargetId, setSwitchTargetId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ kind: "success" | "error" | "info"; title: string; message?: string } | null>(null);

  const current = PLANS.find((p) => p.id === currentId)!;
  const alternatives = PLANS.filter((p) => p.id !== currentId && p.id !== "enterprise");
  function confirmSwitch() {
    if (!switchTargetId) return;
    setBusy(true);
    window.setTimeout(() => {
      const fail = switchTargetId === "spark";
      setBusy(false);
      if (fail) {
        setToast({
          kind: "error",
          title: "Plan change blocked",
          message: "Downgrading would exceed your seat limit. Remove users or pick a higher tier.",
        });
        return;
      }
      setCurrentId(switchTargetId);
      setChangeOpen(false);
      setSwitchTargetId(null);
      setToast({ kind: "success", title: "Plan updated", message: "Billing is prorated on your next invoice." });
    }, 900);
  }

  return (
    <div>
      <Topbar title="Subscription" />
      <main className="mx-auto max-w-3xl space-y-5 p-6">
        {toast && <ToastBanner kind={toast.kind} title={toast.title} message={toast.message} onDismiss={() => setToast(null)} />}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-text-secondary">
            Yearly billing saves {Math.round(PLAN_YEARLY_DISCOUNT * 100)}% compared to paying monthly.
          </p>
          <div
            className="inline-flex shrink-0 rounded-xl border border-border-primary bg-gray-lightest p-1"
            role="group"
            aria-label="Billing cycle"
          >
            <button
              type="button"
              onClick={() => setBillingCycle("monthly")}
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
              onClick={() => setBillingCycle("yearly")}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                billingCycle === "yearly"
                  ? "bg-white text-text-primary shadow-sm"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              Yearly <span className="font-bold text-cypress">10% off</span>
            </button>
          </div>
        </div>

        <div className="card flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-text-secondary">Current plan</p>
            <h2 className="text-xl font-bold text-text-primary">{current.name}</h2>
            <p className="font-semibold text-cypress">{formatPlanPriceLine(current, billingCycle)}</p>
            <p className="mt-1 text-sm text-text-secondary">{current.users}</p>
          </div>
          <div className="flex flex-col gap-2 sm:items-end">
            <button type="button" className="btn-secondary text-sm" onClick={() => setChangeOpen(true)}>
              Change plan
            </button>
            <button type="button" className="btn-ghost text-sm text-bonfire" onClick={() => setCancelOpen(true)}>
              Cancel subscription
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {alternatives.map((plan) => (
            <div key={plan.id} className="card p-4">
              <p className="text-sm font-bold text-text-primary">{plan.name}</p>
              <p className="mt-1 text-lg font-bold text-text-primary">{formatPlanPriceLine(plan, billingCycle)}</p>
              <p className="text-xs text-text-secondary">{plan.users}</p>
              <ul className="mt-3 space-y-1.5">
                {plan.features.slice(0, 3).map((f) => (
                  <li key={f} className="flex items-start gap-2 text-xs text-text-secondary">
                    <Check size={11} className="mt-0.5 flex-shrink-0 text-cypress" />
                    {f}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className="btn-secondary mt-4 w-full py-2 text-sm"
                onClick={() => {
                  setSwitchTargetId(plan.id);
                  setChangeOpen(true);
                }}
              >
                Switch to {plan.name.split("(")[0].trim()}
              </button>
            </div>
          ))}
        </div>

        <p className="rounded-xl border border-border-primary bg-gray-lightest px-4 py-3 text-sm text-text-secondary">
          More than 500 residences or multiple communities?{" "}
          <a href="mailto:hello@bonfire.community" className="font-semibold text-cypress hover:underline">
            Contact us
          </a>{" "}
          for Enterprise pricing.
        </p>
      </main>

      {changeOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]"
            onClick={() => {
              if (!busy) {
                setChangeOpen(false);
                setSwitchTargetId(null);
              }
            }}
          />
          <div className="fixed left-1/2 top-1/2 z-50 w-[min(92vw,440px)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border-primary bg-white p-5 shadow-modal">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-text-primary">Change plan</h2>
                <p className="mt-1 text-sm text-text-secondary">Choose a plan. Proration applies automatically.</p>
              </div>
              <button
                type="button"
                className="rounded-lg p-1 text-text-secondary hover:bg-gray-lightest"
                onClick={() => {
                  if (!busy) {
                    setChangeOpen(false);
                    setSwitchTargetId(null);
                  }
                }}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            <div className="mt-4 max-h-52 space-y-2 overflow-y-auto scrollbar-thin">
              {alternatives.map((plan) => (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setSwitchTargetId(plan.id)}
                  className={`flex w-full items-center justify-between rounded-xl border px-3 py-3 text-left text-sm transition-colors ${
                    switchTargetId === plan.id ? "border-cypress/40 bg-cypress/5" : "border-border-primary hover:border-cypress/20"
                  }`}
                >
                  <span className="font-semibold text-text-primary">{plan.name}</span>
                  <span className="text-xs font-semibold text-cypress">{formatPlanPriceLine(plan, billingCycle)}</span>
                </button>
              ))}
            </div>
            <p className="mt-3 text-[11px] text-text-secondary">
              Tip: choosing <span className="font-semibold">Spark</span> in this demo simulates a blocked downgrade (seat limit).
            </p>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                className="btn-secondary flex-1 text-sm"
                disabled={busy}
                onClick={() => {
                  setChangeOpen(false);
                  setSwitchTargetId(null);
                }}
              >
                Cancel
              </button>
              <button type="button" className="btn-primary flex-1 text-sm" disabled={!switchTargetId || busy} onClick={confirmSwitch}>
                {busy ? "Updating…" : "Confirm change"}
              </button>
            </div>
          </div>
        </>
      )}

      <ConfirmDialog
        open={cancelOpen}
        title="Cancel Bonfire subscription?"
        description="You’ll keep access until the end of the current billing period. Exports and resident apps stay read-only afterward until you renew."
        confirmLabel="Schedule cancellation"
        cancelLabel="Keep subscription"
        busy={busy}
        onCancel={() => !busy && setCancelOpen(false)}
        onConfirm={() => {
          setBusy(true);
          window.setTimeout(() => {
            setBusy(false);
            setCancelOpen(false);
            setToast({
              kind: "info",
              title: "Cancellation scheduled",
              message: "Ends after your current invoice period. You can undo from this page until then.",
            });
          }, 800);
        }}
      />
    </div>
  );
}
