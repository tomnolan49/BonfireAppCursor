"use client";

import { useState } from "react";
import { Topbar } from "@/components/dashboard/Topbar";
import { OPTIONAL_FEATURES } from "@/lib/mock-data";
import { ToastBanner } from "@/components/ui/ToastBanner";
import { BonfireToggle } from "@/components/ui/BonfireToggle";

export default function FeaturesSettingsPage() {
  const [enabled, setEnabled] = useState(new Set(["payments", "amenities", "events", "violations"]));
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ kind: "success"; title: string; message?: string } | null>(null);

  function save() {
    setToast(null);
    setSaving(true);
    window.setTimeout(() => {
      setSaving(false);
      setToast({
        kind: "success",
        title: "App sections updated",
        message: "Residents will see changes after their app syncs (usually within a few minutes).",
      });
    }, 600);
  }

  return (
    <div>
      <Topbar title="App Sections" />
      <main className="mx-auto max-w-3xl space-y-5 p-6">
        {toast && <ToastBanner kind={toast.kind} title={toast.title} message={toast.message} onDismiss={() => setToast(null)} />}

        <p className="text-sm text-text-secondary">
          Turn optional sections on or off for your community. Changes take effect in the resident app on save.
        </p>

        <div className="card space-y-4 p-6">
          {OPTIONAL_FEATURES.map((f) => {
            const on = enabled.has(f.id);
            return (
              <div key={f.id} className="flex items-center justify-between gap-4 border-b border-border-primary py-2 last:border-0">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-text-primary">{f.name}</p>
                  <p className="text-xs text-text-secondary">{f.description}</p>
                </div>
                <BonfireToggle
                  checked={on}
                  onChange={(next) =>
                    setEnabled((prev) => {
                      const n = new Set(prev);
                      if (next) n.add(f.id);
                      else n.delete(f.id);
                      return n;
                    })
                  }
                  label={`Toggle ${f.name}`}
                />
              </div>
            );
          })}
        </div>
        <div className="flex justify-end">
          <button type="button" className="btn-primary" disabled={saving} onClick={save}>
            {saving ? "Saving…" : "Save Settings"}
          </button>
        </div>
      </main>
    </div>
  );
}
