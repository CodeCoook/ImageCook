"use client";

import Link from "next/link";
import { Clock } from "lucide-react";
import { formatBytes } from "@/lib/files";
import { useHistory } from "@/lib/preferences";
import { Modal } from "./Modal";

function timeAgo(t: number): string {
  const s = Math.round((Date.now() - t) / 1000);
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  return new Date(t).toLocaleDateString();
}

export function HistoryDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [items, clear] = useHistory();
  return (
    <Modal
      open={open}
      onClose={onClose}
      side
      title="Recent activity"
      description="Only names and sizes are kept, in this browser. Files themselves are never stored."
      footer={
        items.length > 0 ? (
          <button type="button" onClick={clear} className="h-10 w-full rounded-lg border border-line text-sm font-semibold text-danger hover:bg-red-50">
            Clear history
          </button>
        ) : undefined
      }
    >
      {items.length === 0 ? (
        <div className="py-10 text-center">
          <Clock className="mx-auto h-8 w-8 text-slate-300" aria-hidden="true" />
          <p className="mt-3 font-semibold text-ink">Nothing here yet</p>
          <p className="mt-1 text-sm text-muted">Files you convert will be listed here so you can find the right tool again.</p>
        </div>
      ) : (
        <ul className="grid gap-2">
          {items.map((h) => (
            <li key={h.id} className="rounded-xl border border-line p-3">
              <div className="flex items-center justify-between gap-2">
                <Link href={`/${h.toolSlug}`} onClick={onClose} className="text-sm font-semibold text-brand-600 hover:underline">
                  {h.tool}
                </Link>
                <span className="text-xs text-muted">{timeAgo(h.at)}</span>
              </div>
              <p className="mt-0.5 truncate text-sm text-ink" title={h.fileName}>{h.fileName}</p>
              {(h.inputSize || h.outputSize) && (
                <p className="text-xs text-muted">
                  {h.inputSize ? formatBytes(h.inputSize) : ""}
                  {h.inputSize && h.outputSize ? " → " : ""}
                  {h.outputSize ? formatBytes(h.outputSize) : ""}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
