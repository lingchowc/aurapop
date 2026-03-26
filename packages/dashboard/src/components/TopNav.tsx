"use client";

import { cn } from "@/lib/utils";

type Tab = "live" | "insights" | "posts" | "focus-group";

interface TopNavProps {
  brand: string;
  setBrand: (b: string) => void;
  activeTab: Tab;
  setActiveTab: (t: Tab) => void;
  onScrape: () => void;
  onGenerateReport: () => void;
  isLoading: boolean;
}

const tabs: { id: Tab; label: string }[] = [
  { id: "live", label: "Live Data" },
  { id: "insights", label: "Insights" },
  { id: "posts", label: "Posts" },
  { id: "focus-group", label: "Focus Group" },
];

export default function TopNav({
  brand,
  setBrand,
  activeTab,
  setActiveTab,
  onScrape,
  onGenerateReport,
  isLoading,
}: TopNavProps) {
  return (
    <header className="relative flex items-center justify-between border-b border-surface-600 bg-surface-900 px-6 py-3">
      {/* Left: Logo */}
      <div className="flex w-[120px] shrink-0 items-center gap-2 z-10">
        <span className="inline-block h-3 w-3 rounded-full bg-accent" />
        <span className="text-sm font-semibold">AuraPop</span>
      </div>

      {/* Middle: Brand input + action buttons — centered absolutely but capped to avoid overlap */}
      <div className="absolute left-1/2 top-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 items-center gap-3">
        <input
          type="text"
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          className="w-52 rounded-md border border-surface-600 bg-surface-800 px-3 py-1.5 text-sm font-medium text-gray-200 outline-none focus:border-accent placeholder:text-gray-500"
          placeholder="Search brand..."
        />
        <button
          onClick={onScrape}
          disabled={isLoading || !brand?.trim()}
          className={cn(
            "rounded-md px-4 py-1.5 text-xs font-medium transition",
            isLoading || !brand?.trim()
              ? "cursor-not-allowed bg-surface-600 text-gray-500"
              : "bg-accent text-white hover:bg-accent-dark"
          )}
        >
          {isLoading ? "Working..." : "Scrape"}
        </button>
        <button
          onClick={onGenerateReport}
          disabled={isLoading || !brand?.trim()}
          className={cn(
            "rounded-md border border-surface-500 px-4 py-1.5 text-xs font-medium transition",
            isLoading || !brand?.trim()
              ? "cursor-not-allowed text-gray-500 opacity-50"
              : "text-gray-300 hover:border-accent hover:text-accent"
          )}
        >
          Report
        </button>
      </div>

      {/* Right: Tabs — z-20 so they always receive clicks */}
      <nav className="relative z-20 flex justify-end gap-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-medium transition",
              activeTab === tab.id
                ? "bg-surface-600 text-white underline underline-offset-4 decoration-accent decoration-2"
                : "text-gray-500 hover:text-gray-300"
            )}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </header>
  );
}

