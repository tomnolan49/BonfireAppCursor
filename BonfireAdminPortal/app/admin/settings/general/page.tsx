"use client";

import { Topbar } from "@/components/dashboard/Topbar";
import { MOCK_COMMUNITY } from "@/lib/mock-data";

export default function GeneralSettingsPage() {
  return (
    <div>
      <Topbar title="General Settings" />
      <main className="p-6 max-w-3xl space-y-5">
        <div className="card p-6 space-y-5">
          <h2 className="text-base font-bold text-text-primary">Community Information</h2>
          <div>
            <label className="label">Community name</label>
            <input className="input" defaultValue={MOCK_COMMUNITY.name} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label">City</label>
              <input className="input" defaultValue={MOCK_COMMUNITY.city} />
            </div>
            <div>
              <label className="label">State</label>
              <input className="input" defaultValue={MOCK_COMMUNITY.state} />
            </div>
            <div>
              <label className="label">ZIP</label>
              <input className="input" defaultValue="28277" />
            </div>
          </div>
          <div>
            <label className="label">Community type</label>
            <select className="input" defaultValue="HOA (Homeowners Association)">
              <option>HOA (Homeowners Association)</option>
              <option>Condominium Association</option>
              <option>Apartment Building / Complex</option>
              <option>Townhome Community</option>
            </select>
          </div>
          <div>
            <label className="label">Community description</label>
            <textarea className="input min-h-[100px] resize-none" defaultValue={MOCK_COMMUNITY.description} />
          </div>
          <div className="flex justify-end">
            <button className="btn-primary">Save Changes</button>
          </div>
        </div>
      </main>
    </div>
  );
}
