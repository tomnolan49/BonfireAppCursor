"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

function BonfireLogoMark() {
  return (
    <svg
      width="107"
      height="107"
      viewBox="0 0 107 107"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-auto max-h-[107px] w-full max-w-[107px] shrink-0"
      aria-hidden
    >
      <rect width="107" height="107" rx="16" fill="#027471" />
      <path
        d="M21.8433 86.8616C21.3897 86.8616 20.998 86.5424 20.9092 86.0976C16.9968 66.4895 17.9202 46.5379 31.9253 30.8169C36.1713 26.1488 41.7981 22.5759 47.9285 20.9291C56.4465 18.5682 66.6086 21.4642 70.6287 29.911C72.1927 33.0902 72.4959 36.5955 72.2816 40.0567C71.5347 51.4594 64.8467 62.2943 54.8687 67.9198C49.3286 71.2132 40.6778 72.0727 37.2804 65.2605C34.2326 58.6062 39.6438 51.9679 44.8532 48.3738C54.2409 41.851 70.8494 38.1293 80.846 45.0354C85.3512 48.0392 88.1609 53.4793 88.0881 58.8818C87.9277 72.7445 74.8882 81.4354 62.9054 84.3089C54.7348 86.4217 46.7128 86.8027 38.4703 86.8573C38.0101 86.8604 37.6139 86.5341 37.5273 86.0822L36.4506 80.4634C36.3377 79.874 36.7894 79.3276 37.3895 79.3248C49.5109 79.2684 61.5234 78.2624 71.382 72.4275C76.1002 69.5601 80.2945 64.5275 80.2958 58.9068C80.3148 54.665 77.653 51.4017 73.629 50.0456C65.4068 47.2612 51.8925 51.1072 46.1692 57.5834C46.0312 57.7403 45.7643 58.0737 45.6392 58.2414L45.362 58.5998C44.7707 59.3117 44.1753 60.7355 44.2606 61.3944C44.3033 62.3469 45.183 62.5137 46.0489 62.5448C47.2834 62.5776 49.0013 62.0687 50.2332 61.4383C59.0932 56.834 65.1887 46.2574 64.1736 36.1931C63.2827 29.4548 55.9941 27.1725 50.0513 28.8959C48.9526 29.2154 47.7819 29.6264 46.7457 30.1025C36.274 34.8095 30.4558 45.4729 28.5334 56.3892C26.7752 66.3555 27.3357 75.8743 29.5437 85.6824C29.6793 86.2848 29.2241 86.8616 28.6066 86.8616H21.8433Z"
        fill="white"
      />
    </svg>
  );
}

const STORAGE_KEY = "bonfire.admin.onboarding.welcome.dismissed";

export function OnboardingWelcomeOverlay() {
  const [open, setOpen] = useState(false);
  const getStartedRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    try {
      if (typeof window === "undefined") return;
      const dismissed = window.localStorage.getItem(STORAGE_KEY);
      if (!dismissed) setOpen(true);
    } catch {
      setOpen(true);
    }
  }, []);

  const dismiss = useCallback(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* ignore */
    }
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => getStartedRef.current?.focus(), 50);
    return () => {
      document.body.style.overflow = prev;
      window.clearTimeout(t);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, dismiss]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      <button
        type="button"
        aria-label="Close welcome"
        className="absolute inset-0 bg-black/45 backdrop-blur-[2px] motion-safe:animate-fade-in motion-reduce:animate-none"
        onClick={dismiss}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-welcome-title"
        aria-describedby="onboarding-welcome-desc"
        className="relative z-[101] w-full max-w-md motion-safe:animate-fade-up motion-reduce:animate-none overflow-hidden rounded-3xl border border-border-primary bg-white shadow-modal"
      >
        {/* Marketing-style hero band: cypress wash + soft bonfire warmth, decorative shapes */}
        <div className="relative overflow-hidden bg-gradient-to-br from-cypress/18 via-cypress/[0.07] to-bonfire-light/50 px-6 pb-8 pt-12 sm:px-8 sm:pb-10 sm:pt-14">
          <div
            className="pointer-events-none absolute -right-8 -top-10 h-40 w-40 rounded-full bg-cypress/10 blur-2xl"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute -bottom-6 -left-10 h-36 w-36 rounded-full bg-bonfire/15 blur-2xl"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute left-1/2 top-6 h-24 w-64 -translate-x-1/2 rounded-full bg-white/35 blur-xl"
            aria-hidden
          />

          <button
            type="button"
            onClick={dismiss}
            className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/80 text-text-secondary shadow-sm backdrop-blur-sm transition-colors hover:bg-white hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cypress focus-visible:ring-offset-2 sm:right-4 sm:top-4"
            aria-label="Close"
          >
            <X size={20} />
          </button>

          <div className="relative flex flex-col items-center text-center">
            <div className="flex justify-center" role="img" aria-label="Bonfire">
              <BonfireLogoMark />
            </div>

            <h2
              id="onboarding-welcome-title"
              className="mt-6 max-w-[18ch] text-balance text-2xl font-bold leading-tight tracking-tight text-text-primary sm:text-[1.65rem]"
            >
              Create Your Community
            </h2>
          </div>
        </div>

        <div className="bg-white px-6 pb-6 pt-5 sm:px-8 sm:pb-7 sm:pt-6">
          <p
            id="onboarding-welcome-desc"
            className="mx-auto max-w-[15.5rem] text-center text-sm leading-relaxed text-text-secondary sm:max-w-[17rem]"
          >
            Let&apos;s go, your community will be up and
            <br />
            running within a few minutes.
          </p>
          <button
            ref={getStartedRef}
            type="button"
            onClick={dismiss}
            className="btn-primary mt-5 w-full py-3 text-base"
          >
            Get started
          </button>
        </div>
      </div>
    </div>
  );
}
