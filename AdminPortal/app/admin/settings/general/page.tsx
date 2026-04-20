"use client";

import { useState } from "react";
import { Topbar } from "@/components/dashboard/Topbar";
import { MOCK_COMMUNITY } from "@/lib/mock-data";
import { ToastBanner } from "@/components/ui/ToastBanner";

export default function GeneralSettingsPage() {
  const [name, setName] = useState(MOCK_COMMUNITY.name);
  const [city, setCity] = useState(MOCK_COMMUNITY.city);
  const [state, setState] = useState(MOCK_COMMUNITY.state);
  const [zip, setZip] = useState("28277");
  const [type, setType] = useState("HOA (Homeowners Association)");
  const [description, setDescription] = useState(MOCK_COMMUNITY.description);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ kind: "success"; title: string; message?: string } | null>(null);

  function save() {
    setError(null);
    setToast(null);
    if (!name.trim()) {
      setError("Community name is required.");
      return;
    }
    if (!/^\d{5}(-\d{4})?$/.test(zip.trim())) {
      setError("Enter a valid ZIP code.");
      return;
    }
    setSaving(true);
    window.setTimeout(() => {
      setSaving(false);
      setToast({ kind: "success", title: "Settings saved", message: "Residents will see updates on the next app refresh." });
    }, 700);
  }

  return (
    <div>
      <Topbar title="General Settings" />
      <main className="mx-auto max-w-3xl space-y-5 p-6">
        {toast && <ToastBanner kind={toast.kind} title={toast.title} message={toast.message} onDismiss={() => setToast(null)} />}

        <div className="card space-y-5 p-6">
          <h2 className="text-base font-bold text-text-primary">Community Information</h2>
          {error && (
            <div className="rounded-xl border border-bonfire/30 bg-bonfire/5 px-4 py-3 text-sm text-text-primary" role="alert">
              {error}
            </div>
          )}
          <div>
            <label className="label" htmlFor="comm-name">
              Community name
            </label>
            <input id="comm-name" className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label" htmlFor="comm-city">
                City
              </label>
              <input id="comm-city" className="input" value={city} onChange={(e) => setCity(e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="comm-state">
                State
              </label>
              <input id="comm-state" className="input" value={state} onChange={(e) => setState(e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="comm-zip">
                ZIP
              </label>
              <input id="comm-zip" className="input" value={zip} onChange={(e) => setZip(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="comm-type">
              Community type
            </label>
            <select id="comm-type" className="input" value={type} onChange={(e) => setType(e.target.value)}>
              <option>HOA (Homeowners Association)</option>
              <option>Condominium Association</option>
              <option>Apartment Building / Complex</option>
              <option>Townhome Community</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="comm-desc">
              Community description
            </label>
            <textarea id="comm-desc" className="input min-h-[100px] resize-none" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="flex justify-end">
            <button type="button" className="btn-primary" disabled={saving} onClick={save}>
              {saving ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
