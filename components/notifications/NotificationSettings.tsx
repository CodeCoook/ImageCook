"use client";

import { useEffect, useState, type ReactNode } from "react";
import { BellRing, Lock } from "lucide-react";
import { useSettings } from "@/lib/preferences";
import {
  getPermission,
  notificationsSupported,
  playChime,
  registerServiceWorker,
  requestNotificationPermission,
  type PermissionState,
} from "@/lib/notifications";

function Switch({ id, label, hint, checked, disabled, onChange }: { id: string; label: ReactNode; hint?: ReactNode; checked: boolean; disabled?: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className={`flex items-start justify-between gap-4 rounded-xl border border-line bg-white px-3.5 py-3 ${disabled ? "opacity-60" : ""}`}>
      <div className="min-w-0">
        <label htmlFor={id} className="block text-sm font-semibold text-ink">
          {label}
        </label>
        {hint && <p className="mt-0.5 text-xs leading-relaxed text-muted">{hint}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:cursor-not-allowed ${checked ? "bg-brand" : "bg-slate-300"}`}
      >
        <span className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-5" : "translate-x-0.5"}`} />
      </button>
    </div>
  );
}

const PERMISSION_LABEL: Record<PermissionState, { text: string; cls: string }> = {
  granted: { text: "Allowed in browser", cls: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  denied: { text: "Blocked in browser", cls: "bg-red-50 text-red-700 ring-red-200" },
  default: { text: "Not asked yet", cls: "bg-slate-50 text-slate-600 ring-line" },
  unsupported: { text: "Not supported here", cls: "bg-slate-50 text-slate-600 ring-line" },
};

/** Notification preferences. Respects the real browser permission at all times. */
export function NotificationSettings() {
  const [s, update] = useSettings();
  const [permission, setPermission] = useState<PermissionState>("default");
  const [testSent, setTestSent] = useState<string | null>(null);

  useEffect(() => {
    setPermission(getPermission());
    // Keep in sync if the user changes the permission in browser settings.
    let status: PermissionStatus | null = null;
    const onChange = () => setPermission(getPermission());
    navigator.permissions
      ?.query({ name: "notifications" as PermissionName })
      .then((st) => {
        status = st;
        st.addEventListener("change", onChange);
      })
      .catch(() => {});
    window.addEventListener("focus", onChange);
    return () => {
      status?.removeEventListener("change", onChange);
      window.removeEventListener("focus", onChange);
    };
  }, []);

  const browserOn = s.notifyBrowser && permission === "granted";

  const toggleBrowser = async (on: boolean) => {
    if (!on) return update({ notifyBrowser: false });
    if (permission === "granted") return update({ notifyBrowser: true });
    if (permission === "default") setPermission(await requestNotificationPermission());
  };

  const sendTest = async () => {
    try {
      const reg = await registerServiceWorker();
      const opts = { body: "Notifications are working. You'll get one like this when a task finishes in another tab.", icon: "/android-chrome-192x192.png", tag: "ic-test", data: { url: location.pathname } };
      if (reg?.active) await reg.showNotification("Image Cook notifications are on", opts);
      else new Notification("Image Cook notifications are on", opts);
      setTestSent("Test notification sent.");
    } catch {
      setTestSent("Your browser did not allow the test notification.");
    }
  };

  const badge = PERMISSION_LABEL[permission];

  return (
    <section aria-labelledby="notif-heading" className="grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id="notif-heading" className="flex items-center gap-2 font-bold text-ink">
          <BellRing className="h-4 w-4 text-brand" aria-hidden="true" /> Notifications
        </h3>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${badge.cls}`}>{badge.text}</span>
      </div>
      <p className="text-xs leading-relaxed text-muted">
        Get told when a conversion finishes while you are working in another tab. Notifications are only about tasks you start — never marketing — and
        need no account or personal details.
      </p>

      <Switch
        id="set-notify-browser"
        label="Browser notifications"
        checked={browserOn}
        disabled={permission === "unsupported" || permission === "denied"}
        onChange={toggleBrowser}
        hint={permission === "default" ? "Your browser will ask for permission when you turn this on." : "System notifications when this tab is in the background."}
      />

      {permission === "denied" && (
        <div className="flex gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs leading-relaxed text-amber-900">
          <Lock className="mt-0.5 h-4 w-4" aria-hidden="true" />
          <p>
            Notifications are blocked for this site, so Image Cook won&apos;t ask again. To allow them, click the lock or site-settings icon next to the
            address bar, set <strong>Notifications</strong> to <strong>Allow</strong>, then reload the page.
          </p>
        </div>
      )}
      {permission === "unsupported" && (
        <p className="rounded-xl border border-line bg-canvas px-3.5 py-3 text-xs leading-relaxed text-muted">
          This browser doesn&apos;t support web notifications (on iPhone and iPad they require adding the site to your Home Screen). In-app alerts still work.
        </p>
      )}

      <Switch id="set-notify-tasks" label="Task completion alerts" checked={s.notifyTasks} onChange={(v) => update({ notifyTasks: v })} hint="An in-app message (and a browser notification, if enabled) when a task finishes." />
      <Switch
        id="set-notify-sound"
        label="Sound"
        checked={s.notifySound}
        onChange={(v) => {
          update({ notifySound: v });
          if (v) playChime();
        }}
        hint="A short, quiet chime when a task finishes."
      />
      <Switch id="set-notify-conn" label="Internet connection alerts" checked={s.notifyConnection} onChange={(v) => update({ notifyConnection: v })} hint="Tell me when the connection drops or comes back." />

      {browserOn && (
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={sendTest} className="inline-flex h-9 items-center rounded-lg border border-line bg-white px-3.5 text-sm font-semibold text-ink transition-colors hover:bg-slate-50">
            Send a test notification
          </button>
          {testSent && <span className="text-xs text-muted" role="status">{testSent}</span>}
        </div>
      )}
      <p className="text-xs leading-relaxed text-muted">
        Files are processed inside this tab, so notifications arrive while the tab is open — even in the background. If you close the tab, processing
        stops and no notification can be sent.
      </p>
    </section>
  );
}
