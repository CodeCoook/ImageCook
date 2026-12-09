"use client";

import { RangeField, Toggle } from "@/components/tools/shared/Controls";
import { useSettings } from "@/lib/preferences";
import { Modal } from "./Modal";
import { NotificationSettings } from "@/components/notifications/NotificationSettings";

export function SettingsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [s, update, reset] = useSettings();
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Settings"
      description="Notifications and image defaults. Saved only in this browser — no account needed."
      footer={
        <div className="flex justify-between gap-2">
          <button type="button" onClick={reset} className="h-10 rounded-lg px-3 text-sm font-semibold text-muted hover:bg-slate-100">
            Reset defaults
          </button>
          <button type="button" onClick={onClose} className="h-10 rounded-lg bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-600">
            Done
          </button>
        </div>
      }
    >
      <div className="grid gap-6">
        <NotificationSettings />
        <div className="grid gap-5 border-t border-line pt-6">
        <h3 className="font-bold text-ink">Image defaults</h3>
        <RangeField id="set-jpg" label="Default JPG quality" value={s.jpgQuality} min={40} max={100} suffix="%" onChange={(v) => update({ jpgQuality: v })} hint="Used by the format converters when creating JPG files." />
        <RangeField id="set-webp" label="Default WebP quality" value={s.webpQuality} min={40} max={100} suffix="%" onChange={(v) => update({ webpQuality: v })} hint="Used by the format converters when creating WebP files." />
        <Toggle id="set-auto" label="Download automatically" checked={s.autoDownload} onChange={(v) => update({ autoDownload: v })} hint="Start the download as soon as a batch of images finishes converting." />
        <Toggle id="set-hist" label="Keep recent activity" checked={s.keepHistory} onChange={(v) => update({ keepHistory: v })} hint="Stores file names and sizes (never the files) in this browser so you can see what you processed." />
        </div>
      </div>
    </Modal>
  );
}
