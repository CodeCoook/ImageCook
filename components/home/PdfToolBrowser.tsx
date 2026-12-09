"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { ToolCard } from "@/components/ui/ToolCard";
import { PDF_GROUP_ORDER, PDF_TOOLS, TOOL_GROUPS } from "@/data/tools";
import type { ToolGroup } from "@/data/types";

export function PdfToolBrowser() {
  const [q, setQ] = useState("");
  const [group, setGroup] = useState<ToolGroup | "all">("all");
  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return PDF_TOOLS.filter(
      (t) =>
        (group === "all" || t.group === group) &&
        (!term || t.name.toLowerCase().includes(term) || t.cardDescription.toLowerCase().includes(term)),
    );
  }, [q, group]);

  const chip = (active: boolean) =>
    `inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
      active ? "bg-brand text-white shadow-brand" : "border border-line-strong bg-white text-muted transition-colors hover:border-brand-200 hover:text-brand-700"
    }`;

  return (
    <div>
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-lg font-bold text-ink">PDF & document tools</h2>
          <p className="text-sm text-muted">Every tool runs in your browser — nothing is uploaded.</p>
        </div>
        <label className="relative block md:w-72">
          <span className="sr-only">Search PDF tools</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search: merge, sign, compress…" className="field pl-9" />
        </label>
      </div>
      <div className="mt-4 flex flex-wrap gap-1.5" role="group" aria-label="Filter by category">
        <button type="button" className={chip(group === "all")} aria-pressed={group === "all"} onClick={() => setGroup("all")}>
          All <span className="opacity-60">{PDF_TOOLS.length}</span>
        </button>
        {PDF_GROUP_ORDER.map((g) => (
          <button key={g} type="button" className={chip(group === g)} aria-pressed={group === g} onClick={() => setGroup(g)}>
            {TOOL_GROUPS[g].label} <span className="opacity-60">{PDF_TOOLS.filter((t) => t.group === g).length}</span>
          </button>
        ))}
      </div>
      <p className="mt-4 border-t border-line pt-4 text-sm text-muted" aria-live="polite">
        Showing <strong className="text-ink">{list.length}</strong> of {PDF_TOOLS.length} tools
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((t) => (
          <ToolCard key={t.slug} tool={t} />
        ))}
      </div>
      {list.length === 0 && <p className="py-10 text-center text-sm text-muted">No tools match “{q}”. Try another word, such as “image” or “password”.</p>}
    </div>
  );
}
