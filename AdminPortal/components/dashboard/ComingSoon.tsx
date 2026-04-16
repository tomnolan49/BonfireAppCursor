"use client";

import { Sparkles } from "lucide-react";

export function ComingSoon({ title, description }: { title: string; description?: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-64 text-center px-6">
      <div className="w-12 h-12 rounded-2xl bg-cypress/10 flex items-center justify-center mb-4">
        <Sparkles size={22} className="text-cypress" />
      </div>
      <h3 className="text-base font-bold text-text-primary">{title}</h3>
      <p className="text-sm text-text-secondary mt-2 max-w-xs">
        {description || "This section is coming soon. Check back after launch."}
      </p>
    </div>
  );
}
