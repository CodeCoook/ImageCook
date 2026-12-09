"use client";

import { Check } from "lucide-react";
import type { ReactNode } from "react";

/**
 * Responsive grid of page thumbnails. Thumbnails stream in as they render.
 * `selected` marks pages; `renderOverlay`/`renderActions` let tools add their own controls.
 */
export function PageGrid({
  count,
  thumbs,
  selected,
  onToggle,
  selectTone = "brand",
  rotations,
  renderActions,
  labelFor,
  dimmed,
}: {
  count: number;
  thumbs: string[];
  selected?: Set<number>;
  onToggle?: (index: number) => void;
  selectTone?: "brand" | "danger";
  rotations?: number[];
  renderActions?: (index: number) => ReactNode;
  labelFor?: (index: number) => string;
  dimmed?: Set<number>;
}) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {Array.from({ length: count }, (_, i) => {
        const isSel = selected?.has(i) ?? false;
        const rot = rotations?.[i] ?? 0;
        const ring = isSel ? (selectTone === "danger" ? "ring-2 ring-danger" : "ring-2 ring-brand") : "ring-1 ring-line";
        const body = (
          <>
            <span className="relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-lg bg-slate-50">
              {thumbs[i] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={thumbs[i]}
                  alt={`Page ${i + 1} preview`}
                  className={`max-h-full max-w-full object-contain shadow-sm transition-transform duration-200 ${dimmed?.has(i) ? "opacity-30 grayscale" : ""}`}
                  style={{ transform: `rotate(${rot}deg)` }}
                />
              ) : (
                <span className="h-3/4 w-2/3 animate-pulse rounded bg-slate-200" />
              )}
              {isSel && (
                <span className={`absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full text-white ${selectTone === "danger" ? "bg-danger" : "bg-brand"}`}>
                  <Check className="h-4 w-4" aria-hidden="true" />
                </span>
              )}
            </span>
            <span className="mt-1.5 block text-center text-xs font-semibold text-muted">{labelFor ? labelFor(i) : `Page ${i + 1}`}</span>
          </>
        );
        return (
          <li key={i} className={`rounded-xl bg-white p-2 ${ring}`}>
            {onToggle ? (
              <button type="button" onClick={() => onToggle(i)} aria-pressed={isSel} className="block w-full rounded-lg text-left">
                {body}
              </button>
            ) : (
              body
            )}
            {renderActions && <div className="mt-1.5 flex justify-center gap-1">{renderActions(i)}</div>}
          </li>
        );
      })}
    </ul>
  );
}

export function SelectionBar({
  count,
  total,
  onAll,
  onNone,
  noun = "selected",
}: {
  count: number;
  total: number;
  onAll: () => void;
  onNone: () => void;
  noun?: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
      <span className="text-muted">
        <strong className="text-ink">{count}</strong> of {total} pages {noun}
      </span>
      <span className="flex gap-1">
        <button type="button" onClick={onAll} className="rounded-lg px-2.5 py-1.5 font-semibold text-brand-600 hover:bg-brand-50">
          Select all
        </button>
        <button type="button" onClick={onNone} className="rounded-lg px-2.5 py-1.5 font-semibold text-muted hover:bg-slate-100">
          Clear
        </button>
      </span>
    </div>
  );
}
