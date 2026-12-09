"use client";

import { ChevronLeft, ChevronRight, Crop } from "lucide-react";
import { useEffect, useState } from "react";
import { bytesToBlob, downloadBlob } from "@/lib/files";
import { openPdfLib, pdfFileName, renderPage } from "@/lib/pdf";
import { recordHistory } from "@/lib/preferences";
import { ActionButton } from "../shared/ActionButton";
import { OptionsCard, RangeField, Segmented } from "../shared/Controls";
import { Alert, Progress } from "../shared/Feedback";
import { ResultPanel } from "../shared/ResultPanel";
import { SinglePdfInput } from "../shared/SinglePdfInput";
import { useJob, usePdf } from "../shared/usePdf";
import { normRotation, viewToPage, viewedSize } from "./_edit-helpers";

type Unit = "pt" | "pct";
type Scope = "all" | "current";
type Side = "top" | "right" | "bottom" | "left";
type Margins = Record<Side, number>;

const ZERO: Margins = { top: 0, right: 0, bottom: 0, left: 0 };
const SIDES: { key: Side; label: string }[] = [
  { key: "top", label: "Top" },
  { key: "bottom", label: "Bottom" },
  { key: "left", label: "Left" },
  { key: "right", label: "Right" },
];

interface Preview {
  page: number;
  url: string;
  /** Viewed page size in points. */
  w: number;
  h: number;
}

/** Margins in points for a viewed page of size w×h. */
function toPoints(m: Margins, unit: Unit, w: number, h: number): Margins {
  if (unit === "pt") return m;
  return { top: (h * m.top) / 100, bottom: (h * m.bottom) / 100, left: (w * m.left) / 100, right: (w * m.right) / 100 };
}

const round1 = (n: number) => Math.round(n * 10) / 10;

export default function CropPdf() {
  const pdf = usePdf();
  const job = useJob<{ blob: Blob; name: string; count: number }>();
  const [unit, setUnit] = useState<Unit>("pt");
  const [m, setM] = useState<Margins>(ZERO);
  const [scope, setScope] = useState<Scope>("all");
  const [current, setCurrent] = useState(1);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const doc = pdf.doc;

  useEffect(() => {
    setCurrent(1);
    setM(ZERO);
  }, [doc]);

  useEffect(() => {
    if (!doc) {
      setPreview(null);
      return;
    }
    let cancelled = false;
    setPreviewError(null);
    (async () => {
      try {
        const page = await doc.pdf.getPage(current);
        const vp = page.getViewport({ scale: 1 });
        const s = Math.min(2, 640 / vp.width, 820 / vp.height);
        const r = await renderPage(doc.pdf, current, s);
        if (!cancelled) setPreview({ page: current, url: r.canvas.toDataURL("image/jpeg", 0.8), w: vp.width, h: vp.height });
      } catch {
        if (!cancelled) setPreviewError("This page could not be previewed, but cropping can still be applied.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [doc, current]);

  const w = preview?.w ?? 612;
  const h = preview?.h ?? 792;
  const pts = toPoints(m, unit, w, h);
  const remainW = w - pts.left - pts.right;
  const remainH = h - pts.top - pts.bottom;
  const valid = remainW >= 1 && remainH >= 1;
  const any = m.top + m.right + m.bottom + m.left > 0;

  const maxFor = (side: Side) => (unit === "pct" ? 95 : Math.floor(side === "top" || side === "bottom" ? h : w));

  const switchUnit = (u: Unit) => {
    if (u === unit) return;
    const conv = (v: number, dim: number) => (u === "pct" ? round1((v / dim) * 100) : Math.round((v * dim) / 100));
    setM({ top: conv(m.top, h), bottom: conv(m.bottom, h), left: conv(m.left, w), right: conv(m.right, w) });
    setUnit(u);
  };

  const run = () =>
    job.run(async (report) => {
      if (!doc) throw new Error("Choose a PDF first.");
      if (!any) throw new Error("Set at least one margin to trim.");
      const d = await openPdfLib(doc.bytes);
      const pages = d.getPages();
      const targets = scope === "all" ? pages.map((_, i) => i) : [current - 1];
      targets.forEach((i, n) => {
        const p = pages[i];
        const box = p.getCropBox();
        const rot = normRotation(p.getRotation().angle);
        const v = viewedSize(box, rot);
        const mm = toPoints(m, unit, v.width, v.height);
        if (v.width - mm.left - mm.right < 1 || v.height - mm.top - mm.bottom < 1) {
          throw new Error(`On page ${i + 1} (${Math.round(v.width)}×${Math.round(v.height)} pt) these margins leave no visible area. Use smaller margins or percentages.`);
        }
        const a = viewToPage(mm.left, mm.bottom, box, rot);
        const b = viewToPage(v.width - mm.right, v.height - mm.top, box, rot);
        p.setCropBox(Math.min(a.x, b.x), Math.min(a.y, b.y), Math.abs(b.x - a.x), Math.abs(b.y - a.y));
        report(((n + 1) / targets.length) * 90, `Cropping page ${i + 1}…`);
      });
      report(95, "Saving PDF…");
      const blob = bytesToBlob(await d.save(), "application/pdf");
      recordHistory({ tool: "Crop PDF", toolSlug: "crop-pdf", fileName: doc.file.name, inputSize: doc.file.size, outputSize: blob.size });
      return { blob, name: pdfFileName(doc.file.name, "cropped"), count: targets.length };
    });

  if (job.result) {
    return (
      <ResultPanel
        fileName={job.result.name}
        size={job.result.blob.size}
        note={`Cropped ${job.result.count} page${job.result.count === 1 ? "" : "s"}. Trimmed content is hidden, not deleted.`}
        onDownload={() => downloadBlob(job.result!.blob, job.result!.name)}
        onReset={() => {
          job.reset();
          pdf.reset();
        }}
      />
    );
  }

  const pct = (v: number, dim: number) => `${Math.max(0, Math.min(100, (v / dim) * 100))}%`;

  return (
    <div className="grid gap-5">
      <SinglePdfInput pdf={pdf} title="Drop a PDF to crop" />
      {doc && (
        <>
          <div className="grid gap-5 lg:grid-cols-[1fr_minmax(0,22rem)]">
            <div className="order-2 min-w-0 lg:order-1">
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="label !mb-0">Preview</p>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setCurrent((c) => Math.max(1, c - 1))}
                    disabled={current <= 1}
                    className="rounded-lg p-2 text-muted hover:bg-slate-100 hover:text-ink disabled:opacity-40"
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="min-w-24 text-center text-sm font-semibold text-ink" aria-live="polite">
                    Page {current} of {doc.numPages}
                  </span>
                  <button
                    type="button"
                    onClick={() => setCurrent((c) => Math.min(doc.numPages, c + 1))}
                    disabled={current >= doc.numPages}
                    className="rounded-lg p-2 text-muted hover:bg-slate-100 hover:text-ink disabled:opacity-40"
                    aria-label="Next page"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="rounded-2xl border border-line bg-canvas/60 p-3">
                {preview ? (
                  <div className="relative mx-auto w-full overflow-hidden shadow-card ring-1 ring-line" style={{ maxWidth: 640, aspectRatio: `${preview.w} / ${preview.h}` }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={preview.url} alt={`Page ${preview.page} of your PDF`} className="absolute inset-0 h-full w-full" />
                    {valid && (
                      <div aria-hidden="true">
                        <div className="absolute inset-x-0 top-0 bg-ink/55" style={{ height: pct(pts.top, h) }} />
                        <div className="absolute inset-x-0 bottom-0 bg-ink/55" style={{ height: pct(pts.bottom, h) }} />
                        <div className="absolute left-0 bg-ink/55" style={{ top: pct(pts.top, h), bottom: pct(pts.bottom, h), width: pct(pts.left, w) }} />
                        <div className="absolute right-0 bg-ink/55" style={{ top: pct(pts.top, h), bottom: pct(pts.bottom, h), width: pct(pts.right, w) }} />
                        <div
                          className="absolute border-2 border-dashed border-brand"
                          style={{ top: pct(pts.top, h), bottom: pct(pts.bottom, h), left: pct(pts.left, w), right: pct(pts.right, w) }}
                        />
                      </div>
                    )}
                  </div>
                ) : previewError ? (
                  <Alert tone="warning">{previewError}</Alert>
                ) : (
                  <Progress value={null} label="Rendering page…" />
                )}
                <p className="mt-2 text-center text-xs text-muted">
                  Kept area: {Math.max(0, Math.round(remainW))} × {Math.max(0, Math.round(remainH))} pt of {Math.round(w)} × {Math.round(h)} pt
                </p>
              </div>
            </div>

            <div className="order-1 lg:order-2">
              <OptionsCard title="Margins to trim">
                <Segmented
                  label="Margin unit"
                  value={unit}
                  onChange={switchUnit}
                  options={[
                    { value: "pt", label: "Points" },
                    { value: "pct", label: "Percent" },
                  ]}
                  size="sm"
                />
                {SIDES.map((s) => (
                  <RangeField
                    key={s.key}
                    id={`crop-${s.key}`}
                    label={s.label}
                    value={Math.min(m[s.key], maxFor(s.key))}
                    onChange={(v) => setM((prev) => ({ ...prev, [s.key]: v }))}
                    min={0}
                    max={maxFor(s.key)}
                    step={unit === "pct" ? 0.5 : 1}
                    suffix={unit === "pct" ? "%" : " pt"}
                  />
                ))}
                <p className="text-xs text-muted">{unit === "pt" ? "72 pt = 1 inch ≈ 25.4 mm." : "Percent of the page's width (left/right) or height (top/bottom), so it adapts to each page size."}</p>
                <button type="button" onClick={() => setM(ZERO)} disabled={!any} className="justify-self-start rounded-lg px-3 py-2 text-sm font-semibold text-muted hover:bg-slate-100 hover:text-ink disabled:opacity-40">
                  Reset margins
                </button>
                <div>
                  <p className="label">Apply to</p>
                  <Segmented
                    label="Pages to crop"
                    value={scope}
                    onChange={setScope}
                    options={[
                      { value: "all", label: "All pages" },
                      { value: "current", label: `This page only (${current})` },
                    ]}
                    size="sm"
                  />
                </div>
              </OptionsCard>
            </div>
          </div>
          {!valid && <Alert tone="warning">These margins overlap — the kept area must be larger than zero. Reduce the opposite margins.</Alert>}
          <Alert tone="info">
            Cropping sets the page&apos;s visible area (CropBox). Content outside it is hidden, not deleted — it may still be recoverable with a PDF editor, so don&apos;t use cropping to remove sensitive information (use Redact PDF instead).
          </Alert>
          {job.error && <Alert>{job.error}</Alert>}
          {job.busy && <Progress value={job.progress} label={job.status} />}
          <ActionButton onClick={run} busy={job.busy} disabled={!any || !valid} icon={<Crop className="h-5 w-5" />}>
            {!any ? "Set a margin to trim" : scope === "all" ? `Crop all ${doc.numPages} page${doc.numPages === 1 ? "" : "s"}` : `Crop page ${current}`}
          </ActionButton>
        </>
      )}
    </div>
  );
}
