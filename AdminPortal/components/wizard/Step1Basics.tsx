"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, Building2, Camera, ImageIcon } from "lucide-react";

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

      {/* Community banner — single card: header + banner slot */}
      <div className="rounded-2xl border border-border-primary bg-white shadow-card overflow-hidden">
        <div className="px-5 pt-5 pb-4 border-b border-border-primary bg-bg-base/40">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-cypress/10 text-cypress">
              <ImageIcon size={18} strokeWidth={2} />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-base font-bold text-text-primary">Community banner</h3>
              <p className="mt-1 text-sm text-text-secondary leading-relaxed">
                This image appears at the top of your community&apos;s app home. Use a wide
                landscape photo (about <span className="font-medium text-text-primary">1500 × 600</span>{" "}
                px works well). PNG or JPG, up to 10 MB.
              </p>
            </div>
          </div>
        </div>

        <div className="p-5">
          <div
            {...getRootProps({
              className: `group relative w-full cursor-pointer overflow-hidden rounded-xl border-2 border-dashed text-left transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-cypress focus-visible:ring-offset-2 ${
                isDragActive
                  ? "border-cypress bg-cypress/10"
                  : "border-border-primary bg-gray-lightest/80 hover:border-cypress/50 hover:bg-cypress/[0.04]"
              }`,
            })}
          >
            <input {...getInputProps()} />
            <div
              className={`relative w-full aspect-[2.4/1] min-h-[132px] max-h-[200px] ${
                previewUrl ? "" : "flex flex-col items-center justify-center gap-2 px-6 py-8"
              }`}
            >
              {previewUrl ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5">
                    <p className="text-lg font-bold text-white drop-shadow-sm">
                      {data.name?.trim() || "Community name"}
                    </p>
                    {(data.city || data.state) && (
                      <p className="mt-0.5 text-sm font-medium text-white/85">
                        {[data.city, data.state].filter(Boolean).join(", ")}
                      </p>
                    )}
                  </div>
                  <div className="absolute right-3 top-3 flex gap-2">
                    <span className="rounded-lg bg-black/45 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
                      Click to replace
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-cypress/15 text-cypress transition-transform duration-200 group-hover:scale-105">
                    <Camera size={22} />
                  </div>
                  <p className="text-sm font-semibold text-text-primary">Add a banner photo</p>
                  <p className="max-w-md text-center text-xs text-text-secondary leading-relaxed">
                    Drag and drop an image here, or click to choose a file from your device.
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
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

      {/* City & state */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="label">
            City <span className="text-bonfire">*</span>
          </label>
          <input
            className="input"
            placeholder="City"
            value={data.city}
            onChange={(e) => onChange({ city: e.target.value })}
          />
        </div>
        <div>
          <label className="label">
            State <span className="text-bonfire">*</span>
          </label>
          <input
            className="input"
            placeholder="e.g. NC"
            maxLength={2}
            value={data.state}
            onChange={(e) => onChange({ state: e.target.value.toUpperCase() })}
          />
        </div>
      </div>

      {/* Community type */}
      <div>
        <label className="label flex items-center gap-1.5">
          <Building2 size={14} className="text-text-secondary" />
          Community type <span className="text-bonfire">*</span>
        </label>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {COMMUNITY_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => onChange({ type })}
              className={`rounded-xl border-2 px-3 py-2.5 text-left text-sm font-medium transition-all duration-150 ${
                data.type === type
                  ? "border-cypress bg-cypress/5 font-semibold text-cypress"
                  : "border-border-primary text-text-secondary hover:border-cypress/40 hover:bg-gray-lightest"
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-cypress/20 bg-cypress/5 p-4 flex items-start gap-3">
        <div className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-cypress/15">
          <Upload size={15} className="text-cypress" />
        </div>
        <div>
          <p className="text-sm font-semibold text-text-primary">AI-powered setup coming next</p>
          <p className="mt-0.5 text-xs text-text-secondary leading-relaxed">
            In the next step, upload your community documents and let Bonfire AI automatically configure
            your entire community in seconds.
          </p>
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="button"
          onClick={onNext}
          disabled={!isValid}
          className="btn-primary px-8 py-3 text-base"
        >
          Continue
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path
              d="M6 3l5 5-5 5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
