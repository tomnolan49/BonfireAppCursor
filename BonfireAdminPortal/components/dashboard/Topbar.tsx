"use client";

import { useState } from "react";
import { Bell, Sparkles } from "lucide-react";
import { MOCK_COMMUNITY } from "@/lib/mock-data";
import { BonfireIcon } from "@/components/ui/BonfireIcon";
import { SearchAIOverlay } from "./SearchAIOverlay";

interface TopbarProps {
  title?: string;
}

export function Topbar({ title }: TopbarProps) {
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border-primary bg-white/90 backdrop-blur-sm px-6 gap-4">
        {/* Left: title */}
        <h1 className="text-base font-bold text-text-primary truncate min-w-0">{title || MOCK_COMMUNITY.name}</h1>

        {/* Right: AI search + notifications */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {/* AI Search trigger */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="hidden md:flex items-center gap-2.5 rounded-xl border border-border-primary bg-bg-base pl-3 pr-4 py-2 text-sm text-text-secondary hover:border-cypress/40 hover:bg-white hover:text-text-primary transition-all group w-56"
          >
            <div className="w-5 h-5 rounded-lg bg-cypress/10 flex items-center justify-center flex-shrink-0 group-hover:bg-cypress/15 transition-colors">
              <BonfireIcon id="ask-ai" size={12} className="text-cypress" />
            </div>
            <span className="flex-1 text-left text-xs">Search community…</span>
            <kbd className="hidden group-hover:flex items-center gap-0.5 text-[9px] font-mono text-text-secondary bg-white border border-gray-light rounded px-1 py-0.5">
              <Sparkles size={8} /> AI
            </kbd>
          </button>

          {/* Notifications */}
          <button className="relative w-9 h-9 rounded-xl border border-border-primary bg-white flex items-center justify-center text-text-secondary hover:bg-gray-lightest hover:text-text-primary transition-all">
            <Bell size={16} />
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-bonfire text-white text-[9px] font-bold flex items-center justify-center">
              3
            </span>
          </button>
        </div>
      </header>

      {/* AI Search overlay — rendered outside the header so it can cover full screen */}
      {searchOpen && <SearchAIOverlay onClose={() => setSearchOpen(false)} />}
    </>
  );
}
