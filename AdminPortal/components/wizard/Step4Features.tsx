"use client";

import { Check, Lock } from "lucide-react";
import { CORE_FEATURES, OPTIONAL_FEATURES } from "@/lib/mock-data";

interface Step4Props {
  enabledFeatures: Set<string>;
  onToggle: (id: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export function Step4Features({ enabledFeatures, onToggle, onNext, onBack }: Step4Props) {
  return (
    <div className="animate-fade-up space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-text-primary">Choose your features</h2>
        <p className="mt-1.5 text-text-secondary">
          Core features are always included. Toggle optional features on or off — you can change these anytime.
        </p>
      </div>

      {/* Core features */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Lock size={13} className="text-cypress" />
          <h3 className="text-sm font-bold text-text-primary uppercase tracking-wider">
            Always Included
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {CORE_FEATURES.map((f) => (
            <div
              key={f.id}
              className="flex items-start gap-3 rounded-xl border border-cypress/30 bg-cypress/5 px-4 py-3"
            >
              <div className="mt-0.5 w-5 h-5 rounded-full bg-cypress flex items-center justify-center flex-shrink-0">
                <Check size={11} className="text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-text-primary">{f.name}</p>
                <p className="text-xs text-text-secondary mt-0.5">{f.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Optional features */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <h3 className="text-sm font-bold text-text-primary uppercase tracking-wider">
            Optional Add-ons
          </h3>
          <span className="badge bg-gray-lightest text-text-secondary border border-border-primary">
            Toggle to enable
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {OPTIONAL_FEATURES.map((f) => {
            const enabled = enabledFeatures.has(f.id);
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => onToggle(f.id)}
                className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-left transition-all duration-200 ${
                  enabled
                    ? "border-cypress/40 bg-cypress/5"
                    : "border-border-primary bg-white hover:bg-gray-lightest/50 hover:border-cypress/30"
                }`}
              >
                {/* Toggle */}
                <div
                  className={`relative mt-0.5 w-9 h-5 rounded-full transition-all duration-200 flex-shrink-0 ${
                    enabled ? "bg-cypress" : "bg-gray-medium"
                  }`}
                >
                  <div
                    className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-all duration-200 ${
                      enabled ? "left-4" : "left-0.5"
                    }`}
                  />
                </div>
                <div>
                  <p className={`text-sm font-semibold ${enabled ? "text-text-primary" : "text-text-secondary"}`}>
                    {f.name}
                  </p>
                  <p className="text-xs text-text-secondary mt-0.5">{f.description}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <p className="text-xs text-text-secondary">
        You can enable or disable any feature at any time from your admin settings.
      </p>

      <div className="flex justify-between pt-2">
        <button type="button" onClick={onBack} className="btn-secondary">
          Back
        </button>
        <button type="button" onClick={onNext} className="btn-primary px-8 py-3 text-base">
          Review &amp; Launch
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}
