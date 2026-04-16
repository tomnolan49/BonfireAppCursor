"use client";

import { Topbar } from "@/components/dashboard/Topbar";
import { PLANS } from "@/lib/mock-data";
import { Check } from "lucide-react";

export default function SubscriptionPage() {
  const current = PLANS.find((p) => p.id === "community")!;
  return (
    <div>
      <Topbar title="Subscription" />
      <main className="p-6 max-w-3xl space-y-5">
        <div className="card p-6 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1">Current Plan</p>
            <h2 className="text-xl font-bold text-text-primary">{current.name}</h2>
            <p className="text-cypress font-semibold">{current.priceLabel}</p>
            <p className="text-sm text-text-secondary mt-1">{current.users}</p>
          </div>
          <div className="flex flex-col gap-2">
            <button className="btn-secondary text-sm">Change plan</button>
            <button className="btn-ghost text-sm text-bonfire">Cancel subscription</button>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {PLANS.filter(p => p.id !== "community").map((plan) => (
            <div key={plan.id} className="card p-4">
              <p className="text-sm font-bold text-text-primary">{plan.name}</p>
              <p className="text-lg font-bold text-text-primary mt-1">{plan.priceLabel}</p>
              <p className="text-xs text-text-secondary">{plan.users}</p>
              <ul className="mt-3 space-y-1.5">
                {plan.features.slice(0, 3).map(f => (
                  <li key={f} className="flex items-start gap-2 text-xs text-text-secondary">
                    <Check size={11} className="mt-0.5 text-cypress flex-shrink-0" />{f}
                  </li>
                ))}
              </ul>
              <button className="btn-secondary w-full mt-4 text-sm py-2">Switch to {plan.name}</button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
