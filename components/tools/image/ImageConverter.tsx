"use client";

import { TOOL_BTN } from "@/components/tools/shared/ActionButton";

import { ArrowLeftRight, Download, Play } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { baseName, downloadBlob, MAX_FILE_BYTES, type AcceptRule } from "@/lib/files";
import { canvasToBlob, drawScaled, loadImage, type ImageFormat } from "@/lib/image";
import { useSettings } from "@/lib/preferences";
import { Dropzone } from "../shared/Dropzone";
import { Alert } from "../shared/Feedback";
import { Field, RangeField, Segmented } from "../shared/Controls";
import { BatchStatus } from "./BatchStatus";
import { ToolContext } from "../shared/ToolContext";
import { ImageBatchList } from "./ImageBatchList";
import { useImageBatch } from "./useImageBatch";

export type SourceFormat = "jpg" | "png" | "webp" | "svg";

const SOURCES: Record<SourceFormat, { label: string; rule: AcceptRule; note: string }> = {
  jpg: { label: "JPG / JPEG", note: "Photos from cameras and phones", rule: { accept: ".jpg,.jpeg,image/jpeg", extensions: ["jpg", "jpeg"], label: "JPG or JPEG images" } },
  png: { label: "PNG", note: "Screenshots, logos, transparency", rule: { accept: ".png,image/png", extensions: ["png"], label: "PNG images" } },
  webp: { label: "WebP", note: "Modern web images", rule: { accept: ".webp,image/webp", extensions: ["webp"], label: "WebP images" } },
  svg: { label: "SVG vector", note: "Scalable icons and illustrations", rule: { accept: ".svg,image/svg+xml", extensions: ["svg"], label: "SVG files" } },
};

const TARGETS: Record<ImageFormat, { label: string; note: string }> = {
  png: { label: "PNG — lossless", note: "Exact pixels, keeps transparency" },
  jpg: { label: "JPG — compact photo", note: "Smallest for photos, no transparency" },
  webp: { label: "WebP — modern web", note: "Small files with transparency" },
};

export const PRESETS: { from: SourceFormat; to: ImageFormat }[] = [
  { from: "jpg", to: "png" },
  { from: "png", to: "jpg" },
  { from: "png", to: "webp" },
  { from: "jpg", to: "webp" },
  { from: "webp", to: "jpg" },
  { from: "svg", to: "png" },
];

const fmtName = (f: string) => (f === "jpg" ? "JPG" : f.toUpperCase() === "WEBP" ? "WebP" : f.toUpperCase());

export function ImageConverter({
  initialFrom = "jpg",
  initialTo = "png",
  showPresets = false,
  onPairChange,
}: {
  initialFrom?: SourceFormat;
  initialTo?: ImageFormat;
  showPresets?: boolean;
  onPairChange?: (from: SourceFormat, to: ImageFormat) => void;
}) {
  const [settings] = useSettings();
  const [from, setFrom] = useState<SourceFormat>(initialFrom);
  const [to, setTo] = useState<ImageFormat>(initialTo);
  const [quality, setQuality] = useState(92);
  const [background, setBackground] = useState("#ffffff");
  const [svgScale, setSvgScale] = useState(2);
  const batch = useImageBatch(`${fmtName(from)} to ${fmtName(to)}`, `${from}-to-${to}`);

  // Pick up the user's saved default quality once settings hydrate.
  useEffect(() => {
    setQuality(to === "webp" ? settings.webpQuality : settings.jpgQuality);
  }, [to, settings.jpgQuality, settings.webpQuality]);

  useEffect(() => onPairChange?.(from, to), [from, to, onPairChange]);

  const source = SOURCES[from];
  const sameFormat = from === to;
  const lossy = to !== "png";

  const setPair = (f: SourceFormat, t: ImageFormat) => {
    if (f !== from && batch.items.length) batch.reset();
    setFrom(f);
    setTo(t);
    batch.invalidate();
  };

  const swap = () => {
    if (from === "svg") return; // can't encode SVG
    setPair(to, from as ImageFormat);
  };

  const convert = () =>
    batch.run(async (file) => {
      const img = await loadImage(file, from === "svg" ? svgScale : 1);
      try {
        const fill = to === "jpg" ? background : undefined;
        const canvas = drawScaled(img, img.width, img.height, fill);
        const blob = await canvasToBlob(canvas, to, quality / 100);
        return { blob, name: `${baseName(file.name)}.${to}`, width: canvas.width, height: canvas.height };
      } finally {
        img.close();
      }
    });

  const pending = batch.items.some((i) => i.status === "queued" || i.status === "error");
  const targetOptions = useMemo(() => (Object.keys(TARGETS) as ImageFormat[]).filter((t) => t !== from), [from]);

  return (
    // Progress/notifications follow the pair currently selected (it can differ from the page).
    <ToolContext.Provider value={{ slug: `${from}-to-${to}` }}>
    <div className="grid gap-5">
      {showPresets && (
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <p className="label-caps whitespace-nowrap">Quick presets</p>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => {
              const active = p.from === from && p.to === to;
              return (
                <button
                  key={`${p.from}-${p.to}`}
                  type="button"
                  onClick={() => setPair(p.from, p.to)}
                  aria-pressed={active}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active ? "bg-brand text-white shadow-brand" : "border border-line-strong bg-white text-muted hover:border-brand-200 hover:text-brand-700"
                  }`}
                >
                  {fmtName(p.from)} → {fmtName(p.to)}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid items-stretch gap-3 md:grid-cols-[1fr_auto_1fr]">
        <div className="rounded-2xl border border-line bg-canvas/60 p-4">
          <label htmlFor="ic-from" className="mb-2 flex items-center justify-between label-caps">
            Source format <span className="normal-case tracking-normal text-brand-600">{source.rule.extensions.map((e) => `.${e}`).join(", ")}</span>
          </label>
          <select id="ic-from" className="field font-semibold" value={from} onChange={(e) => {
            const f = e.target.value as SourceFormat;
            setPair(f, f === to ? (f === "png" ? "jpg" : "png") : to);
          }}>
            {(Object.keys(SOURCES) as SourceFormat[]).map((k) => (
              <option key={k} value={k}>{SOURCES[k].label}</option>
            ))}
          </select>
          <p className="mt-1.5 text-xs text-muted">{source.note}</p>
        </div>
        <button
          type="button"
          onClick={swap}
          disabled={from === "svg"}
          className="mx-auto grid h-10 w-10 place-items-center self-center rounded-full border border-line bg-white text-muted shadow-sm hover:text-brand disabled:opacity-40"
          aria-label="Swap source and target formats"
          title={from === "svg" ? "SVG can only be a source format" : "Swap formats"}
        >
          <ArrowLeftRight className="h-4 w-4 rotate-90 md:rotate-0" />
        </button>
        <div className="rounded-2xl border border-line bg-canvas/60 p-4">
          <label htmlFor="ic-to" className="mb-2 block label-caps">
            Convert to
          </label>
          <select id="ic-to" className="field font-semibold" value={to} onChange={(e) => setPair(from, e.target.value as ImageFormat)}>
            {targetOptions.map((k) => (
              <option key={k} value={k}>{TARGETS[k].label}</option>
            ))}
          </select>
          <p className="mt-1.5 text-xs text-muted">{TARGETS[to].note}</p>
        </div>
      </div>

      <Dropzone
        rule={source.rule}
        multiple
        allowPaste
        maxBytes={MAX_FILE_BYTES}
        onFiles={batch.add}
        onReject={batch.setError}
        title={`Drop ${fmtName(from)} files to convert to ${fmtName(to)}`}
        hint="Drag & drop several files, browse your device, or paste an image with Ctrl+V"
        buttonLabel={`Choose ${fmtName(from)} files`}
        compact={batch.items.length > 0}
      />

      {batch.error && <Alert onClose={() => batch.setError(null)}>{batch.error}</Alert>}

      {batch.items.length > 0 && (
        <>
          {(lossy || from === "svg") && (
            <div className="grid gap-4 rounded-2xl border border-line bg-canvas/60 p-4 sm:grid-cols-2">
              {lossy && (
                <RangeField id="ic-q" label={`${fmtName(to)} quality`} value={quality} onChange={(v) => { setQuality(v); batch.invalidate(); }} min={40} max={100} suffix="%" hint="85–92% is visually lossless for most photos." />
              )}
              {to === "jpg" && (
                <Field label="Background for transparent areas" htmlFor="ic-bg" hint="JPG has no transparency, so see-through pixels are filled.">
                  <div className="flex items-center gap-2">
                    <input id="ic-bg" type="color" value={background} onChange={(e) => { setBackground(e.target.value); batch.invalidate(); }} className="h-10 w-14 cursor-pointer rounded-lg border border-line bg-white p-1" />
                    <span className="font-mono text-sm text-muted">{background.toUpperCase()}</span>
                  </div>
                </Field>
              )}
              {from === "svg" && (
                <div className="sm:col-span-2">
                  <p className="label">Output scale</p>
                  <Segmented label="SVG output scale" value={svgScale} onChange={(v) => { setSvgScale(v); batch.invalidate(); }} options={[1, 2, 3, 4].map((n) => ({ value: n, label: `${n}x` }))} />
                  <p className="mt-1 text-xs text-muted">Multiplies the SVG&apos;s own width and height. 2x suits high-density screens.</p>
                </div>
              )}
            </div>
          )}

          <ImageBatchList items={batch.items} onRemove={batch.remove} onDownload={(it) => it.result && downloadBlob(it.result, it.outName!)} />

          {sameFormat && <Alert tone="warning">Source and target formats are the same.</Alert>}

          <BatchStatus busy={batch.busy} progress={batch.progress} items={batch.items} verb="Converting" onCancel={batch.cancel} />
          <div className="flex flex-col gap-2 sm:flex-row" {...(batch.doneCount > 0 && !batch.busy ? { "data-task-result": "", id: "task-result" } : {})}>
            <button
              type="button"
              onClick={convert}
              disabled={batch.busy || !pending || sameFormat}
              className={`${pending ? TOOL_BTN.primary : TOOL_BTN.secondary} flex-1 ${!pending && batch.doneCount > 0 && !batch.busy ? "hidden" : ""}`}
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              {batch.busy ? "Converting…" : `Convert ${batch.items.length} file${batch.items.length > 1 ? "s" : ""} to ${fmtName(to)}`}
            </button>
            {batch.doneCount > 0 && (
              <button type="button" data-primary-action onClick={batch.downloadAll} className={`${TOOL_BTN.primary} flex-1`}>
                <Download className="h-4 w-4" aria-hidden="true" />
                {batch.doneCount > 1 ? `Download all (${batch.doneCount}) as ZIP` : "Download"}
              </button>
            )}
            <button type="button" onClick={batch.reset} disabled={batch.busy} className={TOOL_BTN.secondary}>
              Clear
            </button>
          </div>
        </>
      )}
    </div>
    </ToolContext.Provider>
  );
}
