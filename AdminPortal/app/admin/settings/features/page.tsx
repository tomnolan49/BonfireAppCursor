"use client";

import { useState } from "react";
import { Topbar } from "@/components/dashboard/Topbar";
import { OPTIONAL_FEATURES } from "@/lib/mock-data";

export default function FeaturesSettingsPage() {
  const [enabled, setEnabled] = useState(new Set(["payments", "amenities", "events", "violations"]));

  return (
    <div>
      <Topbar title="App Sections" />
      <main className="p-6 max-w-3xl space-y-5">
        <p className="text-sm text-text-secondary">
          Turn optional sections on or off for your community. Changes take effect in the resident
          app on save.
        </p>

        <div className="card p-6 space-y-4">
          {OPTIONAL_FEATURES.map((f) => {
            const on = enabled.has(f.id);
            return (
              <div key={f.id} className="flex items-center justify-between py-2 border-b border-border-primary last:border-0">
                <div>
                  <p className="text-sm font-semibold text-text-primary">{f.name}</p>
                  <p className="text-xs text-text-secondary">{f.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setEnabled((prev) => { const n = new Set(prev); on ? n.delete(f.id) : n.add(f.id); return n; })}
                  className={`relative w-9 h-5 rounded-full transition-all duration-200 ${on ? "bg-cypress" : "bg-gray-medium"}`}
                >
                  <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-all duration-200 ${on ? "left-4" : "left-0.5"}`} />
                </button>
              </div>
            );
          })}
        </div>
        <div className="flex justify-end">
          <button className="btn-primary">Save Settings</button>
        </div>
      </main>
    </div>
  );
}
