"use client";

import { AlertTriangle, Check, Download, Loader2, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useState } from "react";
import { formatBytes, percentSaved } from "@/lib/files";

export interface BatchItem {
  id: string;
  file: File;
  status: "queued" | "working" | "done" | "error";
  result?: Blob;
  outName?: string;
  error?: string;
  width?: number;
  height?: number;
  note?: string;
}

function Thumb({ file }: { file: Blob }) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);
  return (
    <span className="checker grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-lg ring-1 ring-line sm:h-14 sm:w-14">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {url && <img src={url} alt="" className="max-h-full max-w-full object-contain" />}
    </span>
  );
}

export function ImageBatchList({
  items,
  onRemove,
  onDownload,
  showSavings = false,
  onEdit,
}: {
  items: BatchItem[];
  onRemove: (id: string) => void;
  onDownload: (item: BatchItem) => void;
  showSavings?: boolean;
  /** Optional: open this image in the full editor. */
  onEdit?: (item: BatchItem) => void;
}) {
  return (
    <ul className="grid min-w-0 grid-cols-1 gap-2" aria-label="Selected images">
      {items.map((it) => {
        const saved = it.result ? percentSaved(it.file.size, it.result.size) : 0;
        return (
          <li key={it.id} className="flex min-w-0 items-center gap-2.5 rounded-xl border border-line bg-white p-2 pr-2.5 sm:gap-3 sm:p-2.5 sm:pr-3">
            <Thumb file={it.result ?? it.file} />
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-sm font-semibold leading-snug text-ink [overflow-wrap:anywhere] sm:line-clamp-1" title={it.file.name}>
                {it.outName ?? it.file.name}
              </p>
              <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted">
                <span>{formatBytes(it.file.size)}</span>
                {it.result && (
                  <>
                    <span aria-hidden="true">→</span>
                    <span className="font-semibold text-ink">{formatBytes(it.result.size)}</span>
                    {showSavings && (
                      <span className={saved > 0 ? "font-semibold text-success" : "text-amber-700"}>
                        {saved > 0 ? `−${saved}%` : "no saving"}
                      </span>
                    )}
                  </>
                )}
                {it.width && it.height && <span>· {it.width}×{it.height}px</span>}
              </p>
              {it.note && <p className="mt-0.5 text-xs text-amber-700">{it.note}</p>}
              {it.error && (
                <p className="mt-0.5 flex items-center gap-1 text-xs text-danger">
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" /> {it.error}
                </p>
              )}
            </div>
            {it.status === "working" && <Loader2 className="h-5 w-5 animate-spin text-brand" aria-label="Processing" />}
            {it.status === "done" && it.result && (
              <button
                type="button"
                onClick={() => onDownload(it)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-50 px-3 text-sm font-semibold text-brand-700 hover:bg-brand-100"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Download</span>
                <span className="sr-only sm:hidden">Download {it.outName}</span>
              </button>
            )}
            {onEdit && it.status !== "working" && (
              <button
                type="button"
                onClick={() => onEdit(it)}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 text-sm font-semibold text-ink hover:bg-slate-50"
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Edit</span>
                <span className="sr-only sm:hidden">Edit {it.file.name}</span>
              </button>
            )}
            {it.status === "done" && !it.result && <Check className="h-5 w-5 text-success" aria-hidden="true" />}
            {it.status !== "working" && (
              <button type="button" onClick={() => onRemove(it.id)} className="rounded-lg p-2 text-muted hover:bg-slate-100 hover:text-ink" aria-label={`Remove ${it.file.name}`}>
                <X className="h-4 w-4" />
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
