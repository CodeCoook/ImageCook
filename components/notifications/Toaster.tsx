"use client";

import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, CheckCircle2, Info, WifiOff, X } from "lucide-react";
import { dismissToast, getServerToasts, getToasts, subscribeToasts, type Toast } from "@/lib/toasts";

const TONE: Record<Toast["tone"], { box: string; icon: string; Icon: typeof Info }> = {
  success: { box: "border-emerald-200", icon: "bg-emerald-50 text-success", Icon: CheckCircle2 },
  info: { box: "border-brand-100", icon: "bg-brand-50 text-brand", Icon: Info },
  warning: { box: "border-amber-200", icon: "bg-amber-50 text-amber-700", Icon: WifiOff },
  error: { box: "border-red-200", icon: "bg-red-50 text-danger", Icon: AlertTriangle },
};

/**
 * In-app notifications (task completion, connection changes). Bottom-right on desktop,
 * full-width above the bottom edge on phones. Never used for advertising.
 */
export function Toaster() {
  const toasts = useSyncExternalStore(subscribeToasts, getToasts, getServerToasts);
  if (typeof document === "undefined" || toasts.length === 0) return null;
  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[70] flex flex-col items-center gap-2 p-3 sm:inset-x-auto sm:right-0 sm:items-end sm:p-5" aria-live="polite" aria-relevant="additions">
      {toasts.map((t) => {
        const tone = TONE[t.tone];
        return (
          <div
            key={t.id}
            role={t.tone === "error" || t.tone === "warning" ? "alert" : "status"}
            className={`animate-pop pointer-events-auto w-full max-w-sm rounded-2xl border bg-white p-3.5 shadow-lift sm:p-4 ${tone.box}`}
          >
            <div className="flex items-start gap-3">
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl sm:h-9 sm:w-9 ${tone.icon}`}>
                <tone.Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-bold leading-snug text-ink [overflow-wrap:anywhere]">{t.title}</p>
                {t.body && <p className="mt-0.5 line-clamp-3 text-sm leading-relaxed text-muted [overflow-wrap:anywhere]">{t.body}</p>}
                {t.actions && t.actions.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {t.actions.map((a) => (
                      <button
                        key={a.label}
                        type="button"
                        onClick={() => {
                          a.onClick();
                          dismissToast(t.id);
                        }}
                        className={
                          a.primary
                            ? "inline-flex h-9 items-center whitespace-nowrap rounded-lg bg-brand px-3.5 text-sm font-semibold text-white transition-colors hover:bg-brand-600"
                            : "inline-flex h-9 items-center whitespace-nowrap rounded-lg border border-line bg-white px-3.5 text-sm font-semibold text-ink transition-colors hover:bg-slate-50"
                        }
                      >
                        {a.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button type="button" onClick={() => dismissToast(t.id)} className="-mr-1 -mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-ink" aria-label="Dismiss notification">
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        );
      })}
    </div>,
    document.body,
  );
}
