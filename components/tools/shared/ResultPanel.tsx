"use client";

import { Check, Download, FileCheck2, RotateCcw } from "lucide-react";
import type { ReactNode } from "react";
import { extension, formatBytes } from "@/lib/files";
import { useToolSlug } from "./ToolContext";
import { TOOL_BTN } from "./ActionButton";

/**
 * Success state with download + reset. Kept visually self-contained; ads are never placed
 * inside or directly beside this panel. `data-task-result` lets notifications bring the user
 * straight back here.
 */
export function ResultPanel({
  title = "Your file is ready",
  fileName,
  size,
  note,
  onDownload,
  onReset,
  downloadLabel = "Download",
  resetLabel,
  children,
}: {
  title?: string;
  fileName?: string;
  size?: number;
  note?: ReactNode;
  onDownload?: () => void;
  onReset: () => void;
  downloadLabel?: string;
  resetLabel?: string;
  children?: ReactNode;
}) {
  const slug = useToolSlug();
  const isConverter = Boolean(slug && /-to-/.test(slug));
  const format = fileName ? extension(fileName).toUpperCase() : "";
  return (
    <section
      id="task-result"
      data-task-result
      tabIndex={-1}
      aria-label={title}
      className="animate-pop rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 outline-none sm:p-6"
    >
      <div className="flex items-start gap-3 sm:gap-4">
        <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full bg-success text-white sm:h-11 sm:w-11">
          <Check className="h-5 w-5" strokeWidth={3} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-lg font-bold leading-snug text-ink sm:text-xl">{title}</p>
          {fileName && (
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
              <FileCheck2 className="h-4 w-4 text-success" aria-hidden="true" />
              <span className="min-w-0 font-medium text-ink [overflow-wrap:anywhere]">{fileName}</span>
              {format && <span className="rounded-md bg-white px-1.5 py-0.5 text-xs font-semibold text-slate-600 ring-1 ring-line">{format}</span>}
              {size !== undefined && <span className="tabular-nums">{formatBytes(size)}</span>}
            </p>
          )}
          {note && <div className="mt-2 text-sm leading-relaxed text-slate-600">{note}</div>}
        </div>
      </div>
      {children && <div className="mt-4">{children}</div>}
      <div className="mt-5 grid gap-2 sm:flex sm:flex-wrap sm:items-center">
        {onDownload && (
          <button
            type="button"
            data-primary-action
            onClick={onDownload}
            className={TOOL_BTN.primary}
          >
            <Download className="hidden h-5 w-5 min-[360px]:block" aria-hidden="true" /> {downloadLabel}
          </button>
        )}
        <button
          type="button"
          onClick={onReset}
          className={TOOL_BTN.secondary}
        >
          <RotateCcw className="hidden h-4 w-4 min-[360px]:block" aria-hidden="true" /> {resetLabel ?? (isConverter ? "Convert another file" : "Process another file")}
        </button>
      </div>
    </section>
  );
}
