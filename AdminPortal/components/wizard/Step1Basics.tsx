"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, MapPin, Building2, Camera } from "lucide-react";

const COMMUNITY_TYPES = [
  "HOA (Homeowners Association)",
  "Condominium Association",
  "Apartment Building / Complex",
  "Townhome Community",
  "Co-op Building",
  "Other",
];

interface Step1Data {
  name: string;
  city: string;
  state: string;
  zip: string;
  type: string;
  photo: string | null;
}

interface Step1Props {
  data: Step1Data;
  onChange: (data: Partial<Step1Data>) => void;
  onNext: () => void;
}

export function Step1Basics({ data, onChange, onNext }: Step1Props) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(data.photo);

  const onDrop = useCallback(
    (accepted: File[]) => {
      const file = accepted[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      onChange({ photo: url });
    },
    [onChange]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    maxFiles: 1,
  });

  const isValid = data.name.trim() && data.city.trim() && data.state.trim() && data.type;

  return (
    <div className="animate-fade-up space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-text-primary">Tell us about your community</h2>
        <p className="mt-1.5 text-text-secondary">
          We&apos;ll use this to personalize your Bonfire experience.
        </p>
      </div>

      {/* Photo upload + live preview */}
      <div className="flex flex-col sm:flex-row gap-6">

        {/* Upload control */}
        <div className="flex items-start gap-4 flex-shrink-0">
          <div
            {...getRootProps()}
            className={`relative flex-shrink-0 w-28 h-28 rounded-2xl border-2 border-dashed cursor-pointer transition-all duration-200 overflow-hidden flex items-center justify-center ${
              isDragActive
                ? "border-cypress bg-cypress/10"
                : "border-cypress/50 bg-cypress/5 hover:border-cypress hover:bg-cypress/10"
            }`}
          >
            <input {...getInputProps()} />
            {previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={previewUrl} alt="Community" className="w-full h-full object-cover" />
            ) : (
              <div className="flex flex-col items-center gap-1.5 text-cypress">
                <Camera size={26} />
                <span className="text-xs font-bold text-center leading-tight px-2">
                  Upload photo
                </span>
              </div>
            )}
          </div>
          <div className="pt-1">
            <p className="text-sm font-semibold text-text-primary">Community photo</p>
            <p className="text-xs text-text-secondary mt-0.5 max-w-[160px] leading-relaxed">
              This banner photo appears at the top of your community&apos;s app page.
            </p>
            <p className="text-[10px] text-text-secondary mt-1">PNG, JPG up to 10 MB</p>
            <p className="text-[10px] text-text-secondary mt-0.5">Recommended: 1500 × 600 px (landscape)</p>
            {previewUrl && (
              <button
                type="button"
                {...getRootProps()}
                className="mt-2 text-xs font-semibold text-cypress hover:underline"
              >
                Change photo
              </button>
            )}
          </div>
        </div>

        {/* App preview card — only shown after photo is uploaded */}
        {previewUrl && (
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide mb-2">
            App preview
          </p>
          <div className="relative w-full rounded-2xl overflow-hidden aspect-[16/7] shadow-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt="Community banner"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-4">
              <p className="text-white font-bold text-base leading-tight drop-shadow-sm">
                {data.name || ""}
              </p>
              {(data.city || data.state) && (
                <p className="text-white/80 text-xs mt-0.5 font-medium">
                  {[data.city, data.state].filter(Boolean).join(", ")}
                </p>
              )}
            </div>
          </div>
        </div>
        )}

      </div>

      {/* Community name */}
      <div>
        <label className="label">
          Community name <span className="text-bonfire">*</span>
        </label>
        <input
          className="input"
          placeholder="e.g. Mills Farm HOA"
          value={data.name}
          onChange={(e) => onChange({ name: e.target.value })}
        />
      </div>

      {/* Location */}
      <div>
        <label className="label flex items-center gap-1.5">
          <MapPin size={14} className="text-text-secondary" />
          Location <span className="text-bonfire">*</span>
        </label>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="col-span-2 sm:col-span-1">
            <label className="label">City <span className="text-bonfire">*</span></label>
            <input
              className="input"
              placeholder="City"
              value={data.city}
              onChange={(e) => onChange({ city: e.target.value })}
            />
          </div>
          <div>
            <label className="label">State <span className="text-bonfire">*</span></label>
            <input
              className="input"
              placeholder="e.g. NC"
              maxLength={2}
              value={data.state}
              onChange={(e) => onChange({ state: e.target.value.toUpperCase() })}
            />
          </div>
          <div>
            <label className="label">ZIP Code</label>
            <input
              className="input"
              placeholder="e.g. 28277"
              maxLength={10}
              value={data.zip}
              onChange={(e) => onChange({ zip: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* Community type */}
      <div>
        <label className="label flex items-center gap-1.5">
          <Building2 size={14} className="text-text-secondary" />
          Community type <span className="text-bonfire">*</span>
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {COMMUNITY_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => onChange({ type })}
              className={`rounded-xl border-2 px-3 py-2.5 text-sm font-medium text-left transition-all duration-150 ${
                data.type === type
                  ? "border-cypress bg-cypress/5 text-cypress font-semibold"
                  : "border-border-primary text-text-secondary hover:border-cypress/40 hover:bg-gray-lightest"
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Upload icon hint */}
      <div className="rounded-xl bg-cypress/5 border border-cypress/20 p-4 flex items-start gap-3">
        <div className="mt-0.5 w-8 h-8 rounded-lg bg-cypress/15 flex items-center justify-center flex-shrink-0">
          <Upload size={15} className="text-cypress" />
        </div>
        <div>
          <p className="text-sm font-semibold text-text-primary">AI-powered setup coming next</p>
          <p className="text-xs text-text-secondary mt-0.5">
            In the next step, upload your community documents and let Bonfire AI automatically
            configure your entire community in seconds.
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end pt-2">
        <button
          type="button"
          onClick={onNext}
          disabled={!isValid}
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
