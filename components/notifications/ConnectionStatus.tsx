"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { Check, Loader2, RefreshCw, WifiOff, X } from "lucide-react";
import { getTool } from "@/data/tools";
import { checkConnection, type ConnectionState } from "@/lib/connection-monitor";
import { getRetryableTask, getRunningTask, subscribeTasks, tasksVersion } from "@/lib/task-manager";

/**
 * Shown while the device is offline. It explains what still works (most tools process files
 * locally, so running tasks continue) and offers a connection check and "retry when online"
 * for anything that genuinely needs the network. It never cancels local work.
 */
export function ConnectionStatus({
  connection,
  retryArmed,
  onArmRetry,
}: {
  connection: ConnectionState;
  retryArmed: boolean;
  onArmRetry: () => void;
}) {
  useSyncExternalStore(subscribeTasks, tasksVersion, () => 0);
  const pathname = usePathname();
  const [dismissed, setDismissed] = useState(false);
  const [stillOffline, setStillOffline] = useState(false);

  // A new outage always shows the banner again.
  useEffect(() => {
    if (!connection.online) setDismissed(false);
  }, [connection.online, connection.changedAt]);

  if (connection.online || dismissed) return null;

  const running = getRunningTask();
  const retryable = getRetryableTask();
  const pageTool = getTool(pathname.replace(/^\//, ""));
  const runningTool = running ? getTool(running.toolSlug) : undefined;

  let context: string;
  if (running && runningTool?.network === "required") {
    context = `${runningTool.name} needs the internet to download its recognition engine, so this step may pause or fail. Your file stays loaded on this page.`;
  } else if (running) {
    context = `Your ${running.toolName} task runs on this device, so it keeps going without a connection. Keep this tab open.`;
  } else if (retryable) {
    context = `${retryable.toolName} couldn't finish because part of it needed the internet. Your file is still loaded — we can retry as soon as you're back online.`;
  } else if (pageTool?.network === "required") {
    context = `${pageTool.name} needs the internet the first time it runs. Your files are safe on this device.`;
  } else {
    context = "Tools that are already open keep working, because your files are processed on this device.";
  }

  const canRetry = Boolean(retryable) || runningTool?.network === "required";

  return (
    <div
      role="alert"
      className="animate-pop fixed inset-x-3 top-[4.5rem] z-[60] mx-auto max-h-[calc(100dvh-6rem)] max-w-xl overflow-y-auto rounded-2xl border border-amber-200 bg-white p-3.5 shadow-lift sm:top-20 sm:p-4"
    >
      <div className="flex items-start gap-3">
        <span className="hidden h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-700 sm:grid">
          <WifiOff className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 font-bold text-ink">
            <WifiOff className="h-4 w-4 text-amber-700 sm:hidden" aria-hidden="true" />
            Internet Connection Lost!
          </p>
          <p className="mt-0.5 text-sm leading-relaxed text-muted">Your internet connection appears to be unavailable. Please check your connection.</p>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{context}</p>
          {stillOffline && !connection.checking && <p className="mt-1.5 text-xs font-semibold text-amber-800">Still offline — we&apos;ll keep watching and let you know when it&apos;s back.</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={async () => setStillOffline(!(await checkConnection()))}
              disabled={connection.checking}
              className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-line bg-white px-3 text-sm font-semibold text-ink transition-colors hover:bg-slate-50 disabled:opacity-60"
            >
              {connection.checking ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <RefreshCw className="h-4 w-4" aria-hidden="true" />}
              Check Connection
            </button>
            {canRetry && (
              <button
                type="button"
                onClick={onArmRetry}
                disabled={retryArmed}
                className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg bg-brand px-3 text-sm font-semibold text-white transition-colors hover:bg-brand-600 disabled:bg-emerald-600 disabled:opacity-100"
              >
                {retryArmed ? <Check className="h-4 w-4" aria-hidden="true" /> : null}
                {retryArmed ? "Will retry when online" : "Retry when Online"}
              </button>
            )}
          </div>
        </div>
        <button type="button" onClick={() => setDismissed(true)} className="-mr-1 -mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-ink" aria-label="Dismiss connection warning">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
