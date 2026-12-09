"use client";

import { TOOL_BTN } from "@/components/tools/shared/ActionButton";

import { ArrowLeft, Download, Link2, Link2Off, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { baseName, downloadBlob, MAX_FILE_BYTES } from "@/lib/files";
import { canvasToBlob, detectFormat, drawScaled, loadImage, MAX_CANVAS_SIDE, type ImageFormat } from "@/lib/image";
import { Dropzone } from "../shared/Dropzone";
import { Alert } from "../shared/Feedback";
import { Field, RangeField, Segmented } from "../shared/Controls";
import { BatchStatus } from "./BatchStatus";
import { ImageBatchList } from "./ImageBatchList";
import { useImageBatch } from "./useImageBatch";

export const RESIZE_RULE = {
  accept: ".jpg,.jpeg,.png,.webp,.gif,.bmp,.avif,image/jpeg,image/png,image/webp,image/gif,image/bmp,image/avif",
  extensions: ["jpg", "jpeg", "png", "webp", "gif", "bmp", "avif"],
  label: "JPG, PNG or WebP images",
};

const PRESETS = [
  { label: "Instagram square", w: 1080, h: 1080 },
  { label: "Instagram portrait", w: 1080, h: 1350 },
  { label: "Story / Reel", w: 1080, h: 1920 },
  { label: "YouTube thumbnail", w: 1280, h: 720 },
  { label: "Link preview (OG)", w: 1200, h: 630 },
  { label: "Full HD", w: 1920, h: 1080 },
];

type Mode = "pixels" | "percent";
type Out = "same" | ImageFormat;

/**
 * Resize many images with the same settings (the original Image Resizer). Opened when several
 * files are added; any single image can be sent to the full editor.
 */
export function BatchResizer({ initialFiles, onEdit, onExit }: { initialFiles: File[]; onEdit: (file: File) => void; onExit: () => void }) {
  const [mode, setMode] = useState<Mode>("pixels");
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [percent, setPercent] = useState(50);
  const [lock, setLock] = useState(true);
  const [out, setOut] = useState<Out>("same");
  const [ratio, setRatio] = useState<number | null>(null);
  const [firstSize, setFirstSize] = useState<{ w: number; h: number } | null>(null);
  const batch = useImageBatch("Image Resizer", "image-resizer");
  const seeded = useRef(false);
  useEffect(() => {
    if (seeded.current) return;
    seeded.current = true;
    if (initialFiles.length) batch.add(initialFiles);
  }, [initialFiles, batch]);

  // Read the first image's dimensions to pre-fill the size fields and drive the ratio lock.
  const first = batch.items[0]?.file;
  useEffect(() => {
    let cancelled = false;
    if (!first) {
      setFirstSize(null);
      setRatio(null);
      return;
    }
    loadImage(first)
      .then((img) => {
        if (cancelled) return img.close();
        setFirstSize({ w: img.width, h: img.height });
        setRatio(img.width / img.height);
        setWidth((w) => w || String(img.width));
        setHeight((h) => h || String(img.height));
        img.close();
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [first]);

  const onWidth = (v: string) => {
    const clean = v.replace(/\D/g, "").slice(0, 4);
    setWidth(clean);
    if (lock && ratio && clean) setHeight(String(Math.max(1, Math.round(parseInt(clean, 10) / ratio))));
    batch.invalidate();
  };
  const onHeight = (v: string) => {
    const clean = v.replace(/\D/g, "").slice(0, 4);
    setHeight(clean);
    if (lock && ratio && clean) setWidth(String(Math.max(1, Math.round(parseInt(clean, 10) * ratio))));
    batch.invalidate();
  };

  const run = () => {
    const tw = parseInt(width, 10);
    const th = parseInt(height, 10);
    if (mode === "pixels") {
      if (!tw && !th) return batch.setError("Enter a width or a height.");
      if (tw > MAX_CANVAS_SIDE || th > MAX_CANVAS_SIDE) return batch.setError(`The maximum size is ${MAX_CANVAS_SIDE} px per side.`);
    }
    return batch.run(async (file) => {
      const src = detectFormat(file);
      if (src === "svg") throw new Error("Unsupported image type.");
      // GIF, BMP and AVIF have no matching output here, so "Same" saves them as PNG.
      const fmt: ImageFormat = out === "same" ? (src ?? "png") : out;
      const img = await loadImage(file);
      try {
        let w: number;
        let h: number;
        if (mode === "percent") {
          w = (img.width * percent) / 100;
          h = (img.height * percent) / 100;
        } else if (lock) {
          // Keep each image's own aspect ratio and fit inside the requested box.
          const r = img.width / img.height;
          if (tw && th) {
            const k = Math.min(tw / img.width, th / img.height);
            w = img.width * k;
            h = img.height * k;
          } else if (tw) {
            w = tw;
            h = tw / r;
          } else {
            h = th;
            w = th * r;
          }
        } else {
          w = tw || img.width;
          h = th || img.height;
        }
        const canvas = drawScaled(img, w, h, fmt === "jpg" ? "#ffffff" : undefined);
        const blob = await canvasToBlob(canvas, fmt, 0.92);
        return { blob, name: `${baseName(file.name)}-${canvas.width}x${canvas.height}.${fmt}`, width: canvas.width, height: canvas.height };
      } finally {
        img.close();
      }
    });
  };

  const pending = batch.items.some((i) => i.status === "queued" || i.status === "error");

  return (
    <div className="grid gap-5">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <button type="button" onClick={onExit} disabled={batch.busy} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-xs font-semibold text-ink hover:bg-slate-50 disabled:opacity-50">
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <p className="min-w-0 flex-1 text-sm text-muted">
          <span className="font-semibold text-ink">Batch resize</span> — the same size for every image. Use <span className="font-semibold text-ink">Edit</span> to crop, rotate or add effects to one image.
        </p>
      </div>
      <Dropzone
        rule={RESIZE_RULE}
        multiple
        allowPaste
        maxBytes={MAX_FILE_BYTES}
        onFiles={batch.add}
        onReject={batch.setError}
        title="Drop images here to resize"
        hint="JPG, PNG and WebP — resize one photo or a whole batch"
        buttonLabel="Choose images"
        compact={batch.items.length > 0}
      />
      {batch.error && <Alert onClose={() => batch.setError(null)}>{batch.error}</Alert>}

      {batch.items.length > 0 && (
        <>
          <div className="grid gap-4 rounded-2xl border border-line bg-canvas/60 p-4">
            <Segmented label="Resize mode" value={mode} onChange={(v) => { setMode(v); batch.invalidate(); }} options={[{ value: "pixels", label: "By pixels" }, { value: "percent", label: "By percentage" }]} />
            {mode === "pixels" ? (
              <>
                <div className="grid gap-1.5 min-[360px]:grid-cols-2 sm:flex sm:flex-wrap">
                  {PRESETS.map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => {
                        setWidth(String(p.w));
                        setHeight(String(p.h));
                        setLock(false);
                        batch.invalidate();
                      }}
                      className="flex min-h-9 flex-wrap items-center gap-x-1.5 rounded-lg min-[360px]:flex-col min-[360px]:items-start min-[360px]:justify-center min-[360px]:gap-0 border border-line bg-white px-3 py-1.5 text-left text-xs font-semibold text-slate-700 hover:border-brand-200 hover:text-ink sm:flex-row sm:items-center sm:gap-1.5 sm:whitespace-nowrap sm:rounded-full"
                    >
                      {p.label} <span className="font-medium tabular-nums text-slate-400">{p.w}×{p.h}</span>
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
                  <Field label="Width (px)" htmlFor="rs-w">
                    <input id="rs-w" inputMode="numeric" className="field" value={width} onChange={(e) => onWidth(e.target.value)} placeholder="Auto" />
                  </Field>
                  <button
                    type="button"
                    onClick={() => setLock((l) => !l)}
                    aria-pressed={lock}
                    className={`mb-0.5 grid h-10 w-10 place-items-center rounded-lg border ${lock ? "border-brand-200 bg-brand-50 text-brand-600" : "border-line bg-white text-muted"}`}
                    aria-label={lock ? "Aspect ratio locked" : "Aspect ratio unlocked"}
                    title={lock ? "Aspect ratio locked" : "Aspect ratio unlocked"}
                  >
                    {lock ? <Link2 className="h-4 w-4" /> : <Link2Off className="h-4 w-4" />}
                  </button>
                  <Field label="Height (px)" htmlFor="rs-h">
                    <input id="rs-h" inputMode="numeric" className="field" value={height} onChange={(e) => onHeight(e.target.value)} placeholder="Auto" />
                  </Field>
                </div>
                <p className="text-xs text-muted">
                  {lock
                    ? "Aspect ratio locked: each image is scaled to fit inside this size without distortion."
                    : "Aspect ratio unlocked: images are stretched to exactly this size. Crop first if the shapes differ."}
                  {firstSize && ` First image is ${firstSize.w}×${firstSize.h}px.`}
                </p>
              </>
            ) : (
              <RangeField id="rs-p" label="Scale" value={percent} onChange={(v) => { setPercent(v); batch.invalidate(); }} min={5} max={400} step={5} suffix="%" />
            )}
            <div>
              <p className="label">Output format</p>
              <Segmented
                label="Output format"
                value={out}
                onChange={(v) => { setOut(v); batch.invalidate(); }}
                options={[{ value: "same", label: "Same" }, { value: "jpg", label: "JPG" }, { value: "png", label: "PNG" }, { value: "webp", label: "WebP" }]}
              />
            </div>
          </div>

          <ImageBatchList items={batch.items} onRemove={batch.remove} onDownload={(it) => it.result && downloadBlob(it.result, it.outName!)} onEdit={batch.busy ? undefined : (it) => onEdit(it.file)} />

          <BatchStatus busy={batch.busy} progress={batch.progress} items={batch.items} verb="Resizing" onCancel={batch.cancel} />
          <div className="flex flex-col gap-2 sm:flex-row" {...(batch.doneCount > 0 && !batch.busy ? { "data-task-result": "", id: "task-result" } : {})}>
            <button type="button" onClick={run} disabled={batch.busy || !pending} className={`${pending ? TOOL_BTN.primary : TOOL_BTN.secondary} flex-1 ${!pending && batch.doneCount > 0 && !batch.busy ? "hidden" : ""}`}>
              <Play className="h-4 w-4" aria-hidden="true" /> {batch.busy ? "Resizing…" : `Resize ${batch.items.length} image${batch.items.length > 1 ? "s" : ""}`}
            </button>
            {batch.doneCount > 0 && (
              <button type="button" data-primary-action onClick={batch.downloadAll} className={`${TOOL_BTN.primary} flex-1`}>
                <Download className="h-4 w-4" aria-hidden="true" /> {batch.doneCount > 1 ? `Download all (${batch.doneCount}) as ZIP` : "Download"}
              </button>
            )}
            <button type="button" onClick={() => { batch.reset(); setWidth(""); setHeight(""); onExit(); }} disabled={batch.busy} className={TOOL_BTN.secondary}>
              Clear
            </button>
          </div>
        </>
      )}
    </div>
  );
}
