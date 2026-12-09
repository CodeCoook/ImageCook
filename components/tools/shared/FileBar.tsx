"use client";

import { FileText, RotateCcw } from "lucide-react";
import { formatBytes } from "@/lib/files";

/** Shows the currently loaded file with a "start over" action. */
export function FileBar({ name, size, detail, onReset }: { name: string; size: number; detail?: string; onReset: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-white px-4 py-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600">
        <FileText className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-sm font-semibold leading-snug text-ink [overflow-wrap:anywhere] sm:line-clamp-1" title={name}>{name}</p>
        <p className="text-xs text-muted">
          {formatBytes(size)}
          {detail ? ` · ${detail}` : ""}
        </p>
      </div>
      <button type="button" onClick={onReset} className="inline-flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-sm font-semibold text-muted hover:bg-slate-100 hover:text-ink">
        <RotateCcw className="h-4 w-4" aria-hidden="true" /> Start over
      </button>
    </div>
  );
}
