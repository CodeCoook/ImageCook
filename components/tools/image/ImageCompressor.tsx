"use client";

import { TOOL_BTN } from "@/components/tools/shared/ActionButton";

import { Download, Play } from "lucide-react";
import { useState } from "react";
import { baseName, downloadBlob, formatBytes, MAX_FILE_BYTES, percentSaved } from "@/lib/files";
import { canvasToBlob, detectFormat, drawScaled, loadImage, type ImageFormat } from "@/lib/image";
import { Dropzone } from "../shared/Dropzone";
import { Alert } from "../shared/Feedback";
import { Field, RangeField, Segmented } from "../shared/Controls";
import { BatchStatus } from "./BatchStatus";
import { ImageBatchList } from "./ImageBatchList";
import { useImageBatch } from "./useImageBatch";

const RULE = { accept: ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp", extensions: ["jpg", "jpeg", "png", "webp"], label: "JPG, PNG or WebP images" };

type OutMode = "same" | "jpg" | "webp";

export function ImageCompressor() {
  const [quality, setQuality] = useState(75);
  const [mode, setMode] = useState<OutMode>("same");
  const [maxSide, setMaxSide] = useState<string>("");
  const batch = useImageBatch("Image Compressor", "image-compressor");

  const run = () =>
    batch.run(async (file) => {
      const src = detectFormat(file);
      if (!src || src === "svg") throw new Error("Unsupported image type.");
      const out: ImageFormat = mode === "same" ? src : mode;
      const img = await loadImage(file);
      try {
        const limit = parseInt(maxSide, 10);
        let w = img.width;
        let h = img.height;
        if (limit > 0 && Math.max(w, h) > limit) {
          const k = limit / Math.max(w, h);
          w = Math.round(w * k);
          h = Math.round(h * k);
        }
        const canvas = drawScaled(img, w, h, out === "jpg" ? "#ffffff" : undefined);
        let blob = await canvasToBlob(canvas, out, quality / 100);
        let note: string | undefined;
        const resized = w !== img.width || h !== img.height;
        if (blob.size >= file.size && out === src && !resized) {
          // Re-encoding made it bigger — keep the original file untouched.
          blob = file;
          note = "Already well optimised — the original was kept because re-compressing made it larger.";
        } else if (out === "png" && !resized) {
          note = "PNG is lossless in browsers; for bigger savings choose WebP output or set a maximum size.";
        }
        return { blob, name: `${baseName(file.name)}-compressed.${out}`, width: w, height: h, note };
      } finally {
        img.close();
      }
    });

  const totals = batch.items.reduce(
    (acc, i) => (i.result ? { before: acc.before + i.file.size, after: acc.after + i.result.size } : acc),
    { before: 0, after: 0 },
  );
  const pending = batch.items.some((i) => i.status === "queued" || i.status === "error");

  return (
    <div className="grid gap-5">
      <Dropzone
        rule={RULE}
        multiple
        allowPaste
        maxBytes={MAX_FILE_BYTES}
        onFiles={batch.add}
        onReject={batch.setError}
        title="Drop images here to compress"
        hint="JPG, PNG and WebP — add as many as you like, or paste with Ctrl+V"
        buttonLabel="Choose images"
        compact={batch.items.length > 0}
      />
      {batch.error && <Alert onClose={() => batch.setError(null)}>{batch.error}</Alert>}

      {batch.items.length > 0 && (
        <>
          <div className="grid gap-4 rounded-2xl border border-line bg-canvas/60 p-4 sm:grid-cols-2">
            <RangeField
              id="cmp-q"
              label="Quality"
              value={quality}
              min={10}
              max={100}
              suffix="%"
              onChange={(v) => {
                setQuality(v);
                batch.invalidate();
              }}
              hint="70–85% usually gives big savings with no visible change."
            />
            <div>
              <p className="label">Output format</p>
              <Segmented
                label="Output format"
                value={mode}
                onChange={(v) => {
                  setMode(v);
                  batch.invalidate();
                }}
                options={[
                  { value: "same", label: "Keep original" },
                  { value: "jpg", label: "JPG" },
                  { value: "webp", label: "WebP" },
                ]}
              />
            </div>
            <Field label="Limit longest side (optional)" htmlFor="cmp-max" hint="e.g. 1920 — larger images are scaled down proportionally.">
              <input
                id="cmp-max"
                inputMode="numeric"
                className="field"
                placeholder="No limit"
                value={maxSide}
                onChange={(e) => {
                  setMaxSide(e.target.value.replace(/\D/g, "").slice(0, 4));
                  batch.invalidate();
                }}
              />
            </Field>
            {totals.before > 0 && (
              <div className="flex flex-col justify-center rounded-xl bg-white p-4 ring-1 ring-line">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">Total saved</p>
                <p className="mt-1 text-2xl font-extrabold text-ink">
                  {Math.max(0, percentSaved(totals.before, totals.after))}%
                </p>
                <p className="text-xs text-muted">
                  {formatBytes(totals.before)} → {formatBytes(totals.after)}
                </p>
              </div>
            )}
          </div>

          <ImageBatchList items={batch.items} showSavings onRemove={batch.remove} onDownload={(it) => it.result && downloadBlob(it.result, it.outName!)} />

          <BatchStatus busy={batch.busy} progress={batch.progress} items={batch.items} verb="Compressing" onCancel={batch.cancel} />
          <div className="flex flex-col gap-2 sm:flex-row" {...(batch.doneCount > 0 && !batch.busy ? { "data-task-result": "", id: "task-result" } : {})}>
            <button type="button" onClick={run} disabled={batch.busy || !pending} className={`${pending ? TOOL_BTN.primary : TOOL_BTN.secondary} flex-1 ${!pending && batch.doneCount > 0 && !batch.busy ? "hidden" : ""}`}>
              <Play className="h-4 w-4" aria-hidden="true" /> {batch.busy ? "Compressing…" : `Compress ${batch.items.length} image${batch.items.length > 1 ? "s" : ""}`}
            </button>
            {batch.doneCount > 0 && (
              <button type="button" data-primary-action onClick={batch.downloadAll} className={`${TOOL_BTN.primary} flex-1`}>
                <Download className="h-4 w-4" aria-hidden="true" /> {batch.doneCount > 1 ? `Download all (${batch.doneCount}) as ZIP` : "Download"}
              </button>
            )}
            <button type="button" onClick={batch.reset} disabled={batch.busy} className={TOOL_BTN.secondary}>
              Clear
            </button>
          </div>
        </>
      )}
    </div>
  );
}
