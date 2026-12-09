"use client";

import { useState } from "react";
import { GuideCard } from "@/components/ui/GuideCard";
import type { Guide } from "@/data/types";

export function GuideBrowser({ guides, categories }: { guides: Guide[]; categories: readonly string[] }) {
  const [cat, setCat] = useState<string>("All");
  const list = cat === "All" ? guides : guides.filter((g) => g.category === cat);
  return (
    <>
      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter guides by category">
        {["All", ...categories].map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={cat === c}
            onClick={() => setCat(c)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors ${cat === c ? "bg-brand text-white shadow-brand" : "border border-line-strong bg-white text-muted hover:border-brand-200 hover:text-brand-700"}`}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {list.map((g) => <GuideCard key={g.slug} guide={g} headingLevel="h2" />)}
      </div>
    </>
  );
}
