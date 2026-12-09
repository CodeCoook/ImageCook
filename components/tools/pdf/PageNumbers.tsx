"use client";

import { Hash } from "lucide-react";
import { useState } from "react";
import { bytesToBlob, downloadBlob } from "@/lib/files";
import { loadPdfLib, openPdfLib, pdfFileName } from "@/lib/pdf";
import { recordHistory } from "@/lib/preferences";
import { ActionButton } from "../shared/ActionButton";
import { Field, OptionsCard, RangeField, Segmented, Toggle } from "../shared/Controls";
import { Alert, Progress } from "../shared/Feedback";
import { ResultPanel } from "../shared/ResultPanel";
import { SinglePdfInput } from "../shared/SinglePdfInput";
import { useJob, usePdf } from "../shared/usePdf";
import { hexToRgb01, normRotation, viewToPage, viewedSize } from "./_edit-helpers";

type Pos = "tl" | "tc" | "tr" | "bl" | "bc" | "br";
type Fmt = "n" | "page-n" | "page-n-of" | "n-slash";

const POSITIONS: { value: Pos; label: string }[] = [
  { value: "tl", label: "Top left" },
  { value: "tc", label: "Top centre" },
  { value: "tr", label: "Top right" },
  { value: "bl", label: "Bottom left" },
  { value: "bc", label: "Bottom centre" },
  { value: "br", label: "Bottom right" },
];

const FORMATS: { value: Fmt; label: string }[] = [
  { value: "n", label: "1" },
  { value: "page-n", label: "Page 1" },
  { value: "page-n-of", label: "Page 1 of N" },
  { value: "n-slash", label: "1 / N" },
];

function formatLabel(fmt: Fmt, n: number, last: number): string {
  switch (fmt) {
    case "page-n":
      return `Page ${n}`;
    case "page-n-of":
      return `Page ${n} of ${last}`;
    case "n-slash":
      return `${n} / ${last}`;
    default:
      return String(n);
  }
}

function PositionPicker({ value, onChange }: { value: Pos; onChange: (p: Pos) => void }) {
  const cell = (p: (typeof POSITIONS)[number]) => {
    const active = p.value === value;
    return (
      <button
        key={p.value}
        type="button"
        role="radio"
        aria-checked={active}
        aria-label={p.label}
        title={p.label}
        onClick={() => onChange(p.value)}
        className={`grid h-9 place-items-center rounded-md transition-colors ${active ? "bg-brand text-white" : "text-muted hover:bg-brand-50 hover:text-brand-700"}`}
      >
        <span className={`block h-1.5 rounded-full ${active ? "w-6 bg-white" : "w-5 bg-slate-300"}`} aria-hidden="true" />
      </button>
    );
  };
  return (
    <div role="radiogroup" aria-label="Number position" className="flex w-40 flex-col justify-between rounded-xl border border-line bg-white p-1.5 shadow-sm" style={{ aspectRatio: "3 / 4" }}>
      <div className="grid grid-cols-3 gap-1">{POSITIONS.slice(0, 3).map(cell)}</div>
      <div className="mx-3 grid flex-1 content-center gap-1.5 py-2" aria-hidden="true">
        {[90, 75, 85, 60].map((w, i) => (
          <span key={i} className="block h-1 rounded-full bg-slate-100" style={{ width: `${w}%` }} />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-1">{POSITIONS.slice(3).map(cell)}</div>
    </div>
  );
}

export default function PageNumbers() {
  const pdf = usePdf();
  const job = useJob<{ blob: Blob; name: string }>();
  const [pos, setPos] = useState<Pos>("bc");
  const [fmt, setFmt] = useState<Fmt>("page-n-of");
  const [start, setStart] = useState(1);
  const [size, setSize] = useState(11);
  const [margin, setMargin] = useState(28);
  const [color, setColor] = useState("#334155");
  const [skipFirst, setSkipFirst] = useState(false);
  const [countCover, setCountCover] = useState(false);
  const doc = pdf.doc;

  const total = doc?.numPages ?? 0;
  const skip = skipFirst ? 1 : 0;
  const numberFor = (i: number) => (skipFirst && !countCover ? start + i - 1 : start + i);
  const lastNumber = total ? numberFor(total - 1) : start;
  const startValid = Number.isInteger(start) && start >= 0 && start <= 99999;
  const sample = doc && total > skip ? formatLabel(fmt, numberFor(skip), lastNumber) : formatLabel(fmt, start, start);

  const run = () =>
    job.run(async (report) => {
      if (!doc) throw new Error("Choose a PDF first.");
      if (!startValid) throw new Error("The starting number must be a whole number between 0 and 99999.");
      const { rgb, degrees, StandardFonts } = await loadPdfLib();
      const d = await openPdfLib(doc.bytes);
      const pages = d.getPages();
      if (pages.length <= skip) throw new Error("This PDF has only one page, so there is nothing to number after the cover.");
      const font = await d.embedFont(StandardFonts.Helvetica);
      const c = hexToRgb01(color);
      const last = numberFor(pages.length - 1);
      for (let i = skip; i < pages.length; i++) {
        const p = pages[i];
        const label = formatLabel(fmt, numberFor(i), last);
        const box = p.getCropBox();
        const rot = normRotation(p.getRotation().angle);
        const { width: vw, height: vh } = viewedSize(box, rot);
        const tw = font.widthOfTextAtSize(label, size);
        const capH = font.heightAtSize(size, { descender: false });
        const m = Math.min(margin, Math.max(0, vh / 2 - capH), Math.max(0, vw / 2 - tw / 2));
        const col = pos[1];
        const vx = col === "l" ? m : col === "c" ? (vw - tw) / 2 : vw - m - tw;
        const vy = pos[0] === "b" ? m : vh - m - capH;
        const pt = viewToPage(vx, vy, box, rot);
        p.drawText(label, { x: pt.x, y: pt.y, size, font, color: rgb(c.r, c.g, c.b), rotate: degrees(rot) });
        report(((i + 1) / pages.length) * 90, `Numbering page ${i + 1} of ${pages.length}…`);
      }
      report(95, "Saving PDF…");
      const blob = bytesToBlob(await d.save(), "application/pdf");
      recordHistory({ tool: "Add Page Numbers", toolSlug: "page-numbers", fileName: doc.file.name, inputSize: doc.file.size, outputSize: blob.size });
      return { blob, name: pdfFileName(doc.file.name, "numbered") };
    });

  if (job.result) {
    return (
      <ResultPanel
        fileName={job.result.name}
        size={job.result.blob.size}
        onDownload={() => downloadBlob(job.result!.blob, job.result!.name)}
        onReset={() => {
          job.reset();
          pdf.reset();
        }}
      />
    );
  }

  return (
    <div className="grid gap-5">
      <SinglePdfInput pdf={pdf} title="Drop a PDF to number its pages" />
      {doc && (
        <>
          <OptionsCard title="Page number options">
            <div className="grid gap-5 sm:grid-cols-[auto_1fr]">
              <div>
                <p className="label">Position</p>
                <PositionPicker value={pos} onChange={setPos} />
                <p className="mt-1.5 text-xs text-muted">{POSITIONS.find((p) => p.value === pos)?.label}</p>
              </div>
              <div className="grid content-start gap-4">
                <div>
                  <p className="label">Format</p>
                  <Segmented label="Number format" value={fmt} onChange={setFmt} options={FORMATS} size="sm" />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Start numbering at" htmlFor="pn-start">
                    <input
                      id="pn-start"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      max={99999}
                      className="field"
                      value={Number.isNaN(start) ? "" : start}
                      onChange={(e) => setStart(e.target.value === "" ? NaN : Math.floor(Number(e.target.value)))}
                    />
                  </Field>
                  <Field label="Colour" htmlFor="pn-color">
                    <div className="flex items-center gap-2">
                      <input id="pn-color" type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-11 w-14 cursor-pointer rounded-lg border border-line bg-white p-1" />
                      <span className="font-mono text-xs text-muted">{color.toUpperCase()}</span>
                    </div>
                  </Field>
                </div>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <RangeField id="pn-size" label="Font size" value={size} onChange={setSize} min={8} max={24} suffix=" pt" />
              <RangeField id="pn-margin" label="Distance from edge" value={margin} onChange={setMargin} min={8} max={96} suffix=" pt" hint="72 pt = 1 inch" />
            </div>
            <Toggle
              id="pn-skip"
              label="Don't number the first page (cover)"
              checked={skipFirst}
              onChange={setSkipFirst}
              hint="The first page is left blank. Choose below whether it still counts."
            />
            {skipFirst && (
              <div>
                <p className="label">The cover page…</p>
                <Segmented
                  label="Whether the cover counts"
                  value={countCover ? "count" : "skip"}
                  onChange={(v) => setCountCover(v === "count")}
                  options={[
                    { value: "skip", label: `isn't counted (page 2 shows ${startValid ? start : "…"})` },
                    { value: "count", label: `is counted (page 2 shows ${startValid ? start + 1 : "…"})` },
                  ]}
                  size="sm"
                />
              </div>
            )}
            <p className="text-sm text-muted">
              Preview of the first number: <span className="rounded-md bg-white px-2 py-0.5 font-mono text-ink ring-1 ring-line">{sample}</span>
              {(fmt === "page-n-of" || fmt === "n-slash") && <span className="ml-1 text-xs">(N is the number on the last page)</span>}
            </p>
          </OptionsCard>
          {!startValid && <Alert tone="warning">Enter a whole starting number between 0 and 99999.</Alert>}
          {skipFirst && total === 1 && <Alert tone="warning">This PDF has only one page, so skipping the cover leaves nothing to number.</Alert>}
          {job.error && <Alert>{job.error}</Alert>}
          {job.busy && <Progress value={job.progress} label={job.status} />}
          <ActionButton onClick={run} busy={job.busy} disabled={!startValid || total <= skip} icon={<Hash className="h-5 w-5" />}>
            Add page numbers
          </ActionButton>
        </>
      )}
    </div>
  );
}
