"use client";

import { AlertTriangle, CheckCircle2, Info, Loader2, X } from "lucide-react";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { formatBytes } from "@/lib/files";
import { cancelTask, canCancel, getLatestTask, subscribeTasks } from "@/lib/task-manager";
import { useToolSlug } from "./ToolContext";

export function Alert({
  tone = "error",
  children,
  onClose,
}: {
  tone?: "error" | "info" | "success" | "warning";
  children: ReactNode;
  onClose?: () => void;
}) {
  const styles = {
    error: "border-red-200 bg-red-50 text-red-800",
    warning: "border-amber-200 bg-amber-50 text-amber-900",
    info: "border-brand-100 bg-brand-50 text-brand-700",
    success: "border-emerald-200 bg-emerald-50 text-emerald-800",
  }[tone];
  const Icon = tone === "success" ? CheckCircle2 : tone === "info" ? Info : AlertTriangle;
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${styles}`}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1 leading-relaxed [overflow-wrap:anywhere]">{children}</div>
      {onClose && (
        <button type="button" onClick={onClose} className="rounded p-0.5 opacity-70 hover:opacity-100" aria-label="Dismiss message">
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

/**
 * Processing status. Shows a real percentage only when the tool can measure it; otherwise an
 * indeterminate bar. When rendered inside a tool it also shows the file being processed,
 * elapsed time, an estimate (only once progress is measurable and steady) and a Cancel button
 * when the running job supports it.
 */
export function Progress({ value, label, onCancel }: { value: number | null; label?: string; onCancel?: () => void }) {
  const slug = useToolSlug();
  const task = useSyncExternalStore(
    subscribeTasks,
    () => (slug ? getLatestTask(slug) : undefined),
    () => undefined,
  );
  const running = task?.state === "processing" ? task : undefined;
  const now = useNow(Boolean(running));
  const pct = value === null ? null : Math.max(0, Math.min(100, Math.round(value)));
  const elapsed = running ? Math.max(0, now - running.startedAt) : 0;
  const eta = running && pct !== null && pct >= 10 && pct < 100 && elapsed > 3000 ? (elapsed * (100 - pct)) / pct : null;
  const cancel = onCancel ?? (running && canCancel(running.id) ? () => cancelTask(running.id) : undefined);

  return (
    <div className="rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5" role="status" aria-live="polite">
      <div className="flex items-start gap-3">
        <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
            <p className="min-w-0 font-semibold text-ink">{label ?? "Processing…"}</p>
            {pct !== null && <span className="text-sm font-semibold tabular-nums text-brand-700">{pct}%</span>}
          </div>
          {running?.fileName && (
            <p className="mt-0.5 text-sm text-muted [overflow-wrap:anywhere]">
              {running.fileName}
              {running.fileSize ? ` · ${formatBytes(running.fileSize)}` : ""}
            </p>
          )}
        </div>
      </div>
      <div
        className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"
        role="progressbar"
        aria-label={label ?? "Processing"}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct ?? undefined}
      >
        {pct === null ? (
          <div className="progress-indeterminate h-full w-1/3 rounded-full bg-brand" />
        ) : (
          <div className="h-full rounded-full bg-brand transition-[width] duration-300" style={{ width: `${pct}%` }} />
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs text-muted">
        <p className="min-w-0">
          Please keep this tab open until processing is complete.
          {running && elapsed >= 1000 && <span className="tabular-nums"> · {formatDuration(elapsed)} elapsed</span>}
          {eta !== null && <span className="tabular-nums"> · about {formatDuration(eta)} left</span>}
        </p>
        {cancel && (
          <button type="button" onClick={cancel} className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-line bg-white px-3 text-xs font-semibold text-ink transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700">
            <X className="h-3.5 w-3.5" aria-hidden="true" /> Cancel
          </button>
        )}
      </div>
    </div>
  );
}

function useNow(active: boolean): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    setNow(Date.now());
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [active]);
  return now;
}

function formatDuration(ms: number): string {
  const s = Math.max(1, Math.round(ms / 1000));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  return `${m}m ${String(s % 60).padStart(2, "0")}s`;
}
