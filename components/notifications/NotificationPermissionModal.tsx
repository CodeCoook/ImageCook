"use client";

import { useEffect, useState } from "react";
import { BellRing, Check, X } from "lucide-react";
import { getSettings, updateSettings } from "@/lib/preferences";
import { getPermission, requestNotificationPermission } from "@/lib/notifications";
import { pushToast } from "@/lib/toasts";

const LATER_DAYS = 30;
const SHOW_AFTER_MS = 5000;

function shouldShow(): boolean {
  const permission = getPermission();
  if (permission !== "default") return false; // unsupported, already granted, or blocked
  const s = getSettings();
  if (s.notifyBrowser) return false;
  const intro = s.notifyIntro;
  if (!intro) return true;
  if (intro.answer !== "later") return false;
  return Date.now() - intro.at > LATER_DAYS * 864e5;
}

/**
 * A small, non-blocking introduction to notifications. It does NOT call the browser's
 * permission prompt by itself — that only happens when the user clicks "Enable notifications".
 * "Maybe later" hides it for 30 days; a denied permission is never asked again.
 */
export function NotificationPermissionModal() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!shouldShow()) return;
    const t = window.setTimeout(() => shouldShow() && setOpen(true), SHOW_AFTER_MS);
    return () => window.clearTimeout(t);
  }, []);

  if (!open) return null;

  const later = () => {
    updateSettings({ notifyIntro: { at: Date.now(), answer: "later" } });
    setOpen(false);
  };

  const enable = async () => {
    setBusy(true);
    const result = await requestNotificationPermission();
    setBusy(false);
    setOpen(false);
    if (result === "granted") {
      pushToast({ tone: "success", title: "Notifications enabled", body: "We'll let you know when a task finishes while you're in another tab. Change this any time in Settings." });
    } else if (result === "denied") {
      pushToast({ tone: "info", title: "Notifications stay off", body: "Your browser blocked them. You can allow notifications later from the site settings next to the address bar." });
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="notify-intro-title"
      aria-describedby="notify-intro-body"
      className="animate-pop fixed inset-x-3 bottom-3 z-[65] mx-auto max-w-md rounded-2xl border border-brand-100 bg-white p-4 shadow-lift sm:inset-x-auto sm:bottom-5 sm:left-5 sm:p-5"
    >
      <button type="button" onClick={later} className="absolute right-2.5 top-2.5 grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-ink" aria-label="Close">
        <X className="h-4 w-4" />
      </button>
      <div className="flex items-start gap-3 pr-6">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand to-brand-700 text-white">
          <BellRing className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p id="notify-intro-title" className="font-bold leading-snug text-ink">
            Stay Updated with Your File Conversions!
          </p>
          <p id="notify-intro-body" className="mt-1 text-sm leading-relaxed text-muted">
            Enable notifications to receive updates when your image or PDF processing is completed, even when you are on another browser tab.
          </p>
        </div>
      </div>
      <ul className="mt-3 hidden gap-1.5 text-xs text-slate-600 sm:grid">
        {["Only about tasks you start — never marketing", "No account or personal details needed", "Turn them off any time in Settings"].map((t) => (
          <li key={t} className="flex items-center gap-2">
            <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" /> {t}
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-col-reverse gap-2 min-[400px]:grid min-[400px]:grid-cols-2">
        <button type="button" onClick={later} className="inline-flex h-10 items-center justify-center rounded-xl border border-line bg-white px-3 text-sm font-semibold text-ink transition-colors hover:bg-slate-50">
          Maybe Later
        </button>
        <button type="button" onClick={enable} disabled={busy} className="inline-flex h-10 items-center justify-center rounded-xl bg-brand px-3 text-sm font-semibold text-white transition-colors hover:bg-brand-600 disabled:opacity-60">
          Enable Notifications
        </button>
      </div>
    </div>
  );
}
