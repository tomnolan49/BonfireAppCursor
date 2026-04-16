"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Static export cannot use `redirect()` from next/navigation. Client navigation
 * preserves basePath for GitHub Pages.
 */
export default function Home() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/start/");
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-base">
      <p className="text-sm text-text-secondary">Loading…</p>
    </div>
  );
}
